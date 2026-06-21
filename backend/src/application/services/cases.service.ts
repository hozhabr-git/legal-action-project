import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateCaseDto, UpdateCaseDto, PaginationDto, ReassignCaseDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class CasesService {
  constructor(private readonly prisma: PrismaService) {}

  private mapCase(c: Record<string, unknown>) {
    return {
      ...c,
      openedAtJalali: toJalali(c.openedAt as Date),
      closedAtJalali: c.closedAt ? toJalali(c.closedAt as Date) : null,
    };
  }

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: 'insensitive' as const } },
            { referenceCode: { contains: query.search, mode: 'insensitive' as const } },
            { involvedParties: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.case.count({ where }),
    ]);

    return {
      data: data.map((c) => this.mapCase(c)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const legalCase = await this.prisma.case.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, firstName: true, lastName: true } },
        tasks: true,
        deadlines: true,
        documents: true,
      },
    });
    if (!legalCase) throw new NotFoundException('Case not found');

    const timeline = await this.prisma.activityLog.findMany({
      where: { entityType: 'CASE', entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { firstName: true, lastName: true } } },
    });

    return {
      ...this.mapCase(legalCase),
      timeline: timeline.map((log) => ({
        ...log,
        createdAtJalali: toJalali(log.createdAt),
      })),
    };
  }

  async create(dto: CreateCaseDto, userId: string) {
    const legalCase = await this.prisma.case.create({
      data: {
        referenceCode: dto.referenceCode,
        title: dto.title,
        type: dto.type,
        status: dto.status,
        priority: dto.priority,
        description: dto.description,
        involvedParties: dto.involvedParties,
        courtName: dto.courtName,
        ownerId: dto.ownerId ?? userId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'CASE',
      entityId: legalCase.id,
      userId,
      details: `Case ${legalCase.referenceCode} created`,
    });

    return legalCase;
  }

  async update(id: string, dto: UpdateCaseDto, userId: string) {
    const existing = await this.prisma.case.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Case not found');
    const legalCase = await this.prisma.case.update({
      where: { id },
      data: {
        ...dto,
        closedAt: dto.status === 'CLOSED' ? new Date() : undefined,
      },
    });

    const action = dto.status && dto.status !== existing.status ? 'STATUS_CHANGED' : 'UPDATE';
    await logActivity(this.prisma, {
      action,
      entityType: 'CASE',
      entityId: id,
      userId,
      details: `Case ${legalCase.referenceCode} updated`,
    });

    return legalCase;
  }

  async reassign(id: string, dto: ReassignCaseDto, userId: string) {
    await this.findOne(id);
    const legalCase = await this.prisma.case.update({
      where: { id },
      data: { ownerId: dto.newOwnerId },
    });

    await logActivity(this.prisma, {
      action: 'REASSIGN',
      entityType: 'CASE',
      entityId: id,
      userId,
      details: `Case ${legalCase.referenceCode} reassigned to user ${dto.newOwnerId}`,
    });

    return legalCase;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.case.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'CASE',
      entityId: id,
      userId,
    });

    return { message: 'Case deleted successfully' };
  }
}
