import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDiscussionDto, UpdateDiscussionDto } from '../dto/discussion.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class DiscussionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.discussion.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, firstName: true, lastName: true } },
          case: { select: { id: true, referenceCode: true } },
        },
      }),
      this.prisma.discussion.count(),
    ]);

    return {
      data: data.map((d) => ({
        ...d,
        createdAtJalali: toJalali(d.createdAt),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const discussion = await this.prisma.discussion.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, firstName: true, lastName: true } },
        case: { select: { id: true, referenceCode: true } },
      },
    });
    if (!discussion) throw new NotFoundException('Discussion not found');
    return {
      ...discussion,
      createdAtJalali: toJalali(discussion.createdAt),
    };
  }

  async create(dto: CreateDiscussionDto, userId: string) {
    const discussion = await this.prisma.discussion.create({
      data: {
        title: dto.title,
        content: dto.content,
        caseId: dto.caseId,
        authorId: userId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'DISCUSSION',
      entityId: discussion.id,
      userId,
    });

    return discussion;
  }

  async update(id: string, dto: UpdateDiscussionDto, userId: string) {
    await this.findOne(id);
    const discussion = await this.prisma.discussion.update({
      where: { id },
      data: dto,
    });

    await logActivity(this.prisma, {
      action: 'UPDATE',
      entityType: 'DISCUSSION',
      entityId: id,
      userId,
    });

    return discussion;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.discussion.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'DISCUSSION',
      entityId: id,
      userId,
    });

    return { message: 'Discussion deleted successfully' };
  }
}
