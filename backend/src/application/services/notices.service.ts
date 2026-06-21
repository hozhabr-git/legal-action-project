import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateNoticeDto, UpdateNoticeDto } from '../dto/notice.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class NoticesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.notice.findMany({
        skip,
        take: limit,
        orderBy: { receivedDate: 'desc' },
        include: {
          case: { select: { id: true, referenceCode: true } },
          contract: { select: { id: true, title: true } },
        },
      }),
      this.prisma.notice.count(),
    ]);

    return {
      data: data.map((n) => ({
        ...n,
        receivedDateJalali: toJalali(n.receivedDate),
        responseDeadlineJalali: n.responseDeadline ? toJalali(n.responseDeadline) : null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const notice = await this.prisma.notice.findUnique({
      where: { id },
      include: { case: true, contract: true },
    });
    if (!notice) throw new NotFoundException('Notice not found');
    return {
      ...notice,
      receivedDateJalali: toJalali(notice.receivedDate),
      responseDeadlineJalali: notice.responseDeadline ? toJalali(notice.responseDeadline) : null,
    };
  }

  async create(dto: CreateNoticeDto, userId: string) {
    const notice = await this.prisma.notice.create({
      data: {
        title: dto.title,
        content: dto.content,
        sender: dto.sender,
        receivedDate: new Date(dto.receivedDate),
        responseDeadline: dto.responseDeadline ? new Date(dto.responseDeadline) : undefined,
        type: dto.type,
        status: dto.status,
        caseId: dto.caseId,
        contractId: dto.contractId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'NOTICE',
      entityId: notice.id,
      userId,
    });

    return notice;
  }

  async update(id: string, dto: UpdateNoticeDto, userId: string) {
    const existing = await this.findOne(id);
    const notice = await this.prisma.notice.update({
      where: { id },
      data: {
        ...dto,
        receivedDate: dto.receivedDate ? new Date(dto.receivedDate) : undefined,
        responseDeadline: dto.responseDeadline ? new Date(dto.responseDeadline) : undefined,
      },
    });

    const action = dto.status && dto.status !== existing.status ? 'STATUS_CHANGED' : 'UPDATE';
    await logActivity(this.prisma, {
      action,
      entityType: 'NOTICE',
      entityId: id,
      userId,
    });

    return notice;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.notice.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'NOTICE',
      entityId: id,
      userId,
    });

    return { message: 'Notice deleted successfully' };
  }
}
