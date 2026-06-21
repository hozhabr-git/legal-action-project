import {
  ActivityAction,
  CasePriority,
  CaseStatus,
  CaseType,
  ContractStatus,
  ContractType,
  DocumentType,
  EntityType,
  NoticeStatus,
  NoticeType,
  PrismaClient,
  Role,
  TaskPriority,
  TaskStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

export function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export function daysAgo(days: number): Date {
  return daysFromNow(-days);
}

export function startOfToday(): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  return date;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export type SeedUserKey = 'admin' | 'manager' | 'counsel' | 'viewer';

export interface SeedUser {
  key: SeedUserKey;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface SeedCase {
  referenceCode: string;
  title: string;
  type: CaseType;
  status: CaseStatus;
  priority: CasePriority;
  description?: string;
  involvedParties?: string;
  courtName?: string;
  ownerKey: SeedUserKey;
  closedAt?: Date;
}

export interface SeedContract {
  seedKey: string;
  title: string;
  type: ContractType;
  counterparty: string;
  status: ContractStatus;
  keyTerms?: string;
  effectiveDate?: Date;
  expirationDate?: Date;
  renewalDate?: Date;
  ownerKey: SeedUserKey;
  caseReferenceCode?: string;
}

export interface SeedNotice {
  seedKey: string;
  title: string;
  content: string;
  type: NoticeType;
  status: NoticeStatus;
  sender: string;
  receivedDate: Date;
  responseDeadline?: Date;
  caseReferenceCode?: string;
  contractSeedKey?: string;
}

export interface SeedDeadline {
  seedKey: string;
  title: string;
  description?: string;
  dueDate: Date;
  isCompleted?: boolean;
  entityType: 'CASE' | 'CONTRACT' | 'NOTICE';
  caseReferenceCode?: string;
  contractSeedKey?: string;
  noticeSeedKey?: string;
  assigneeKey?: SeedUserKey;
}

export interface SeedTask {
  seedKey: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  caseReferenceCode?: string;
  assigneeKey?: SeedUserKey;
  creatorKey: SeedUserKey;
}

export interface SeedDocument {
  seedKey: string;
  title: string;
  description?: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
  type: DocumentType;
  caseReferenceCode?: string;
  contractSeedKey?: string;
  uploadedByKey: SeedUserKey;
}

export interface SeedActivityLog {
  seedKey: string;
  action: ActivityAction;
  entityType: EntityType;
  entityRef: string;
  details?: string;
  userKey?: SeedUserKey;
}

export async function upsertUser(
  prisma: PrismaClient,
  user: SeedUser,
  passwordHash: string,
) {
  return prisma.user.upsert({
    where: { email: user.email },
    update: {
      passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: true,
    },
    create: {
      email: user.email,
      passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
  });
}

export async function upsertCase(
  prisma: PrismaClient,
  seedCase: SeedCase,
  ownerId: string,
) {
  return prisma.case.upsert({
    where: { referenceCode: seedCase.referenceCode },
    update: {
      title: seedCase.title,
      type: seedCase.type,
      status: seedCase.status,
      priority: seedCase.priority,
      description: seedCase.description,
      involvedParties: seedCase.involvedParties,
      courtName: seedCase.courtName,
      closedAt: seedCase.closedAt,
      ownerId,
    },
    create: {
      referenceCode: seedCase.referenceCode,
      title: seedCase.title,
      type: seedCase.type,
      status: seedCase.status,
      priority: seedCase.priority,
      description: seedCase.description,
      involvedParties: seedCase.involvedParties,
      courtName: seedCase.courtName,
      closedAt: seedCase.closedAt,
      ownerId,
    },
  });
}

export async function upsertBySeedKey<T extends { id: string }>(
  find: () => Promise<T | null>,
  create: () => Promise<T>,
  update: (existing: T) => Promise<T>,
): Promise<T> {
  const existing = await find();
  if (existing) {
    return update(existing);
  }
  return create();
}
