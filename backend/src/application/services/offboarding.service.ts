import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { BulkOffboardDto, ReassignItemDto } from '../dto/offboarding.dto';
import { logActivity } from '../../infrastructure/utils/activity-logger.util';

@Injectable()
export class OffboardingService {
  constructor(private readonly prisma: PrismaService) {}

  async reassignItem(dto: ReassignItemDto, actorId: string) {
    const { entityType, entityId, newOwnerId } = dto;

    const newOwner = await this.prisma.user.findUnique({ where: { id: newOwnerId } });
    if (!newOwner || !newOwner.isActive) {
      throw new NotFoundException('Target user not found or inactive');
    }

    switch (entityType) {
      case 'CASE':
        await this.prisma.case.update({ where: { id: entityId }, data: { ownerId: newOwnerId } });
        break;
      case 'CONTRACT':
        await this.prisma.contract.update({ where: { id: entityId }, data: { ownerId: newOwnerId } });
        break;
      case 'TASK':
        await this.prisma.task.update({ where: { id: entityId }, data: { assigneeId: newOwnerId } });
        break;
      case 'DEADLINE':
        await this.prisma.deadline.update({ where: { id: entityId }, data: { assigneeId: newOwnerId } });
        break;
      default:
        throw new BadRequestException('Invalid entity type');
    }

    await logActivity(this.prisma, {
      action: 'REASSIGN',
      entityType: entityType as never,
      entityId,
      userId: actorId,
      details: `${entityType} reassigned to ${newOwner.email}`,
    });

    return { message: `${entityType} reassigned successfully` };
  }

  async bulkOffboard(dto: BulkOffboardDto, actorId: string) {
    const { fromUserId, toUserId, entityTypes } = dto;

    const [fromUser, toUser] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: fromUserId } }),
      this.prisma.user.findUnique({ where: { id: toUserId } }),
    ]);

    if (!fromUser) throw new NotFoundException('Source user not found');
    if (!toUser || !toUser.isActive) throw new NotFoundException('Target user not found or inactive');

    const types = entityTypes ?? ['CASE', 'CONTRACT', 'TASK', 'DEADLINE'];
    const results: Record<string, number> = {};

    if (types.includes('CASE')) {
      const r = await this.prisma.case.updateMany({
        where: { ownerId: fromUserId },
        data: { ownerId: toUserId },
      });
      results.cases = r.count;
    }

    if (types.includes('CONTRACT')) {
      const r = await this.prisma.contract.updateMany({
        where: { ownerId: fromUserId },
        data: { ownerId: toUserId },
      });
      results.contracts = r.count;
    }

    if (types.includes('TASK')) {
      const r = await this.prisma.task.updateMany({
        where: { assigneeId: fromUserId },
        data: { assigneeId: toUserId },
      });
      results.tasks = r.count;
    }

    if (types.includes('DEADLINE')) {
      const r = await this.prisma.deadline.updateMany({
        where: { assigneeId: fromUserId },
        data: { assigneeId: toUserId },
      });
      results.deadlines = r.count;
    }

    await this.prisma.user.update({
      where: { id: fromUserId },
      data: { isActive: false },
    });

    await logActivity(this.prisma, {
      action: 'OFFBOARD',
      entityType: 'USER',
      entityId: fromUserId,
      userId: actorId,
      details: `Bulk offboard: transferred work to ${toUser.email}. Counts: ${JSON.stringify(results)}`,
    });

    return {
      message: 'Offboarding completed',
      transferred: results,
      fromUser: { id: fromUser.id, email: fromUser.email },
      toUser: { id: toUser.id, email: toUser.email },
    };
  }
}
