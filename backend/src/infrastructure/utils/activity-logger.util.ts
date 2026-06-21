import { ActivityAction, EntityType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

export interface LogActivityParams {
  action: ActivityAction;
  entityType: EntityType;
  entityId: string;
  userId?: string;
  details?: string;
}

export async function logActivity(
  prisma: PrismaService,
  params: LogActivityParams,
): Promise<void> {
  await prisma.activityLog.create({
    data: {
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      userId: params.userId,
      details: params.details,
    },
  });
}
