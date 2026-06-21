import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true } },
          case: { select: { id: true, referenceCode: true } },
        },
      }),
      this.prisma.task.count(),
    ]);

    return {
      data: data.map((t) => ({
        ...t,
        dueDateJalali: t.dueDate ? toJalali(t.dueDate) : null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true } },
        case: true,
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return { ...task, dueDateJalali: task.dueDate ? toJalali(task.dueDate) : null };
  }

  async create(dto: CreateTaskDto, userId: string) {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        caseId: dto.caseId,
        assigneeId: dto.assigneeId,
        creatorId: userId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'TASK',
      entityId: task.id,
      userId,
    });

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, userId: string) {
    await this.findOne(id);
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });

    await logActivity(this.prisma, {
      action: 'UPDATE',
      entityType: 'TASK',
      entityId: id,
      userId,
    });

    return task;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'TASK',
      entityId: id,
      userId,
    });

    return { message: 'Task deleted successfully' };
  }
}
