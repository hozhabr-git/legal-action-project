import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDeadlineDto, UpdateDeadlineDto } from '../dto/deadline.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali, dayjs } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class DeadlinesService {
  constructor(private readonly prisma: PrismaService) {}

  private mapDeadline(d: Record<string, unknown>) {
    return {
      ...d,
      dueDateJalali: toJalali(d.dueDate as Date),
    };
  }

  private baseInclude = {
    case: { select: { id: true, referenceCode: true, title: true } },
    contract: { select: { id: true, title: true } },
    notice: { select: { id: true, title: true } },
    assignee: { select: { id: true, firstName: true, lastName: true } },
  };

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.deadline.findMany({
        skip,
        take: limit,
        orderBy: { dueDate: 'asc' },
        include: this.baseInclude,
      }),
      this.prisma.deadline.count(),
    ]);

    return {
      data: data.map((d) => this.mapDeadline(d)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findUpcoming(limit = 5) {
    const data = await this.prisma.deadline.findMany({
      where: { isCompleted: false, dueDate: { gte: new Date() } },
      take: limit,
      orderBy: { dueDate: 'asc' },
      include: this.baseInclude,
    });
    return data.map((d) => this.mapDeadline(d));
  }

  async findOverdue() {
    const data = await this.prisma.deadline.findMany({
      where: { isCompleted: false, dueDate: { lt: new Date() } },
      orderBy: { dueDate: 'asc' },
      include: this.baseInclude,
    });
    return data.map((d) => this.mapDeadline(d));
  }

  async findToday() {
    const start = dayjs().startOf('day').toDate();
    const end = dayjs().endOf('day').toDate();
    const data = await this.prisma.deadline.findMany({
      where: { isCompleted: false, dueDate: { gte: start, lte: end } },
      orderBy: { dueDate: 'asc' },
      include: this.baseInclude,
    });
    return data.map((d) => this.mapDeadline(d));
  }

  async findAssignedToMe(userId: string) {
    const data = await this.prisma.deadline.findMany({
      where: { assigneeId: userId, isCompleted: false },
      orderBy: { dueDate: 'asc' },
      include: this.baseInclude,
    });
    return data.map((d) => this.mapDeadline(d));
  }

  async findOne(id: string) {
    const deadline = await this.prisma.deadline.findUnique({
      where: { id },
      include: this.baseInclude,
    });
    if (!deadline) throw new NotFoundException('Deadline not found');
    return this.mapDeadline(deadline);
  }

  async create(dto: CreateDeadlineDto, userId: string) {
    const deadline = await this.prisma.deadline.create({
      data: {
        title: dto.title,
        description: dto.description,
        dueDate: new Date(dto.dueDate),
        entityType: dto.entityType,
        caseId: dto.caseId,
        contractId: dto.contractId,
        noticeId: dto.noticeId,
        assigneeId: dto.assigneeId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'DEADLINE',
      entityId: deadline.id,
      userId,
    });

    return deadline;
  }

  async update(id: string, dto: UpdateDeadlineDto, userId: string) {
    await this.findOne(id);
    const deadline = await this.prisma.deadline.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });

    await logActivity(this.prisma, {
      action: 'UPDATE',
      entityType: 'DEADLINE',
      entityId: id,
      userId,
    });

    return deadline;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.deadline.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'DEADLINE',
      entityId: id,
      userId,
    });

    return { message: 'Deadline deleted successfully' };
  }
}
