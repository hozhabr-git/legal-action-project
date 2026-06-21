import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateFinancialRecordDto, UpdateFinancialRecordDto } from '../dto/financial-record.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class FinancialRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.financialRecord.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true } },
          case: { select: { id: true, referenceCode: true } },
          contract: { select: { id: true, title: true } },
        },
      }),
      this.prisma.financialRecord.count(),
    ]);

    return {
      data: data.map((r) => ({
        ...r,
        createdAtJalali: toJalali(r.createdAt),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const record = await this.prisma.financialRecord.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        case: { select: { id: true, referenceCode: true } },
        contract: { select: { id: true, title: true } },
      },
    });
    if (!record) throw new NotFoundException('Financial record not found');
    return {
      ...record,
      createdAtJalali: toJalali(record.createdAt),
    };
  }

  async create(dto: CreateFinancialRecordDto, userId: string) {
    const record = await this.prisma.financialRecord.create({
      data: {
        title: dto.title,
        amount: dto.amount,
        type: dto.type,
        description: dto.description,
        caseId: dto.caseId,
        contractId: dto.contractId,
        createdById: userId,
      },
    });

    await logActivity(this.prisma, {
      action: 'CREATE',
      entityType: 'FINANCIAL_RECORD',
      entityId: record.id,
      userId,
    });

    return record;
  }

  async update(id: string, dto: UpdateFinancialRecordDto, userId: string) {
    await this.findOne(id);
    const record = await this.prisma.financialRecord.update({
      where: { id },
      data: dto,
    });

    await logActivity(this.prisma, {
      action: 'UPDATE',
      entityType: 'FINANCIAL_RECORD',
      entityId: id,
      userId,
    });

    return record;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.financialRecord.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'FINANCIAL_RECORD',
      entityId: id,
      userId,
    });

    return { message: 'Financial record deleted successfully' };
  }
}
