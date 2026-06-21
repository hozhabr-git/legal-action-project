import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateContractDto, UpdateContractDto, ReassignContractDto } from '../dto/contract.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.contract.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { id: true, firstName: true, lastName: true } },
          case: { select: { id: true, referenceCode: true, title: true } },
        },
      }),
      this.prisma.contract.count(),
    ]);

    return {
      data: data.map((c) => ({
        ...c,
        effectiveDateJalali: c.effectiveDate ? toJalali(c.effectiveDate) : null,
        expirationDateJalali: c.expirationDate ? toJalali(c.expirationDate) : null,
        renewalDateJalali: c.renewalDate ? toJalali(c.renewalDate) : null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: { owner: true, case: true, documents: true },
    });
    if (!contract) throw new NotFoundException('Contract not found');
    return contract;
  }

  async create(dto: CreateContractDto, userId: string) {
    const contract = await this.prisma.contract.create({
      data: {
        title: dto.title,
        type: dto.type,
        counterparty: dto.counterparty,
        status: dto.status,
        keyTerms: dto.keyTerms,
        effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : undefined,
        expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
        renewalDate: dto.renewalDate ? new Date(dto.renewalDate) : undefined,
        ownerId: dto.ownerId ?? userId,
        caseId: dto.caseId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'CONTRACT',
      entityId: contract.id,
      userId,
    });

    return contract;
  }

  async update(id: string, dto: UpdateContractDto, userId: string) {
    const existing = await this.findOne(id);
    const contract = await this.prisma.contract.update({
      where: { id },
      data: {
        ...dto,
        effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : undefined,
        expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
        renewalDate: dto.renewalDate ? new Date(dto.renewalDate) : undefined,
      },
    });

    const action = dto.status && dto.status !== existing.status ? 'STATUS_CHANGED' : 'UPDATE';
    await logActivity(this.prisma, {
      action,
      entityType: 'CONTRACT',
      entityId: id,
      userId,
    });

    return contract;
  }

  async reassign(id: string, dto: ReassignContractDto, userId: string) {
    await this.findOne(id);
    const contract = await this.prisma.contract.update({
      where: { id },
      data: { ownerId: dto.newOwnerId },
    });

    await logActivity(this.prisma, {
      action: 'REASSIGN',
      entityType: 'CONTRACT',
      entityId: id,
      userId,
      details: `Contract reassigned to user ${dto.newOwnerId}`,
    });

    return contract;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.contract.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'CONTRACT',
      entityId: id,
      userId,
    });

    return { message: 'Contract deleted successfully' };
  }
}
