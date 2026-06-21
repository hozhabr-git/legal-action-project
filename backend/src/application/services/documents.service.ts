import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDocumentDto, UpdateDocumentDto } from '../dto/document.dto';
import { PaginationDto } from '../dto/case.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploadedBy: { select: { id: true, firstName: true, lastName: true } },
          case: { select: { id: true, referenceCode: true } },
        },
      }),
      this.prisma.document.count(),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        uploadedBy: { select: { id: true, firstName: true, lastName: true } },
        case: true,
        contract: true,
      },
    });
    if (!document) throw new NotFoundException('Document not found');
    return document;
  }

  async create(dto: CreateDocumentDto, userId: string) {
    const document = await this.prisma.document.create({
      data: {
        title: dto.title,
        fileName: dto.fileName,
        filePath: dto.filePath,
        mimeType: dto.mimeType,
        size: dto.size ?? 0,
        type: dto.type,
        caseId: dto.caseId,
        contractId: dto.contractId,
        uploadedById: userId,
      },
    });

    await logActivity(this.prisma, {
      action: 'UPLOAD',
      entityType: 'DOCUMENT',
      entityId: document.id,
      userId,
      details: `Document ${document.title} uploaded`,
    });

    return document;
  }

  async update(id: string, dto: UpdateDocumentDto, userId: string) {
    await this.findOne(id);
    const document = await this.prisma.document.update({ where: { id }, data: dto });

    await logActivity(this.prisma, {
      action: 'UPDATE',
      entityType: 'DOCUMENT',
      entityId: id,
      userId,
    });

    return document;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id);
    await this.prisma.document.delete({ where: { id } });

    await logActivity(this.prisma, {
      action: 'DELETE',
      entityType: 'DOCUMENT',
      entityId: id,
      userId,
    });

    return { message: 'Document deleted successfully' };
  }
}
