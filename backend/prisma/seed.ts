import { PrismaClient } from '@prisma/client';
import {
  activityLogs,
  cases,
  contracts,
  deadlines,
  documents,
  notices,
  SEED_VERSION,
  tasks,
  users,
} from './seed-data';
import {
  hashPassword,
  SeedUserKey,
  upsertBySeedKey,
  upsertCase,
  upsertUser,
} from './seed-helpers';
import { seedPermissions } from './seed-permissions-runner';

const prisma = new PrismaClient();

async function main() {
  console.log(`Seeding database (${SEED_VERSION})...`);

  await seedPermissions(prisma);

  const userIds = new Map<SeedUserKey, string>();

  for (const user of users) {
    const passwordHash = await hashPassword(user.email);
    const record = await upsertUser(prisma, user, passwordHash);
    userIds.set(user.key, record.id);
  }

  const caseIds = new Map<string, string>();
  for (const seedCase of cases) {
    const ownerId = userIds.get(seedCase.ownerKey);
    if (!ownerId) {
      throw new Error(`Unknown owner key: ${seedCase.ownerKey}`);
    }
    const record = await upsertCase(prisma, seedCase, ownerId);
    caseIds.set(seedCase.referenceCode, record.id);
  }

  const contractIds = new Map<string, string>();
  for (const seedContract of contracts) {
    const ownerId = userIds.get(seedContract.ownerKey);
    if (!ownerId) {
      throw new Error(`Unknown owner key: ${seedContract.ownerKey}`);
    }

    const caseId = seedContract.caseReferenceCode
      ? caseIds.get(seedContract.caseReferenceCode)
      : undefined;

    const record = await upsertBySeedKey(
      () =>
        prisma.contract.findFirst({
          where: {
            title: seedContract.title,
            counterparty: seedContract.counterparty,
            ownerId,
          },
        }),
      () =>
        prisma.contract.create({
          data: {
            title: seedContract.title,
            type: seedContract.type,
            counterparty: seedContract.counterparty,
            status: seedContract.status,
            keyTerms: seedContract.keyTerms,
            effectiveDate: seedContract.effectiveDate,
            expirationDate: seedContract.expirationDate,
            renewalDate: seedContract.renewalDate,
            ownerId,
            caseId,
          },
        }),
      (existing) =>
        prisma.contract.update({
          where: { id: existing.id },
          data: {
            type: seedContract.type,
            status: seedContract.status,
            keyTerms: seedContract.keyTerms,
            effectiveDate: seedContract.effectiveDate,
            expirationDate: seedContract.expirationDate,
            renewalDate: seedContract.renewalDate,
            caseId,
          },
        }),
    );

    contractIds.set(seedContract.seedKey, record.id);
  }

  const noticeIds = new Map<string, string>();
  for (const seedNotice of notices) {
    const caseId = seedNotice.caseReferenceCode
      ? caseIds.get(seedNotice.caseReferenceCode)
      : undefined;
    const contractId = seedNotice.contractSeedKey
      ? contractIds.get(seedNotice.contractSeedKey)
      : undefined;

    const record = await upsertBySeedKey(
      () =>
        prisma.notice.findFirst({
          where: {
            title: seedNotice.title,
            sender: seedNotice.sender,
          },
        }),
      () =>
        prisma.notice.create({
          data: {
            title: seedNotice.title,
            content: seedNotice.content,
            type: seedNotice.type,
            status: seedNotice.status,
            sender: seedNotice.sender,
            receivedDate: seedNotice.receivedDate,
            responseDeadline: seedNotice.responseDeadline,
            caseId,
            contractId,
          },
        }),
      (existing) =>
        prisma.notice.update({
          where: { id: existing.id },
          data: {
            content: seedNotice.content,
            type: seedNotice.type,
            status: seedNotice.status,
            receivedDate: seedNotice.receivedDate,
            responseDeadline: seedNotice.responseDeadline,
            caseId,
            contractId,
          },
        }),
    );

    noticeIds.set(seedNotice.seedKey, record.id);
  }

  for (const seedDeadline of deadlines) {
    const caseId = seedDeadline.caseReferenceCode
      ? caseIds.get(seedDeadline.caseReferenceCode)
      : undefined;
    const contractId = seedDeadline.contractSeedKey
      ? contractIds.get(seedDeadline.contractSeedKey)
      : undefined;
    const noticeId = seedDeadline.noticeSeedKey
      ? noticeIds.get(seedDeadline.noticeSeedKey)
      : undefined;
    const assigneeId = seedDeadline.assigneeKey
      ? userIds.get(seedDeadline.assigneeKey)
      : undefined;

    await upsertBySeedKey(
      () =>
        prisma.deadline.findFirst({
          where: {
            title: seedDeadline.title,
            entityType: seedDeadline.entityType,
            caseId: caseId ?? null,
            contractId: contractId ?? null,
            noticeId: noticeId ?? null,
          },
        }),
      () =>
        prisma.deadline.create({
          data: {
            title: seedDeadline.title,
            description: seedDeadline.description,
            dueDate: seedDeadline.dueDate,
            isCompleted: seedDeadline.isCompleted ?? false,
            entityType: seedDeadline.entityType,
            caseId,
            contractId,
            noticeId,
            assigneeId,
          },
        }),
      (existing) =>
        prisma.deadline.update({
          where: { id: existing.id },
          data: {
            description: seedDeadline.description,
            dueDate: seedDeadline.dueDate,
            isCompleted: seedDeadline.isCompleted ?? false,
            assigneeId,
          },
        }),
    );
  }

  const taskIds = new Map<string, string>();
  for (const seedTask of tasks) {
    const caseId = seedTask.caseReferenceCode
      ? caseIds.get(seedTask.caseReferenceCode)
      : undefined;
    const assigneeId = seedTask.assigneeKey
      ? userIds.get(seedTask.assigneeKey)
      : undefined;
    const creatorId = userIds.get(seedTask.creatorKey);
    if (!creatorId) {
      throw new Error(`Unknown creator key: ${seedTask.creatorKey}`);
    }

    const record = await upsertBySeedKey(
      () =>
        prisma.task.findFirst({
          where: {
            title: seedTask.title,
            creatorId,
            caseId: caseId ?? null,
          },
        }),
      () =>
        prisma.task.create({
          data: {
            title: seedTask.title,
            description: seedTask.description,
            status: seedTask.status,
            priority: seedTask.priority,
            dueDate: seedTask.dueDate,
            caseId,
            assigneeId,
            creatorId,
          },
        }),
      (existing) =>
        prisma.task.update({
          where: { id: existing.id },
          data: {
            description: seedTask.description,
            status: seedTask.status,
            priority: seedTask.priority,
            dueDate: seedTask.dueDate,
            assigneeId,
          },
        }),
    );

    taskIds.set(seedTask.seedKey, record.id);
  }

  for (const seedDocument of documents) {
    const caseId = seedDocument.caseReferenceCode
      ? caseIds.get(seedDocument.caseReferenceCode)
      : undefined;
    const contractId = seedDocument.contractSeedKey
      ? contractIds.get(seedDocument.contractSeedKey)
      : undefined;
    const uploadedById = userIds.get(seedDocument.uploadedByKey);
    if (!uploadedById) {
      throw new Error(`Unknown uploader key: ${seedDocument.uploadedByKey}`);
    }

    await upsertBySeedKey(
      () =>
        prisma.document.findFirst({
          where: { fileName: seedDocument.fileName },
        }),
      () =>
        prisma.document.create({
          data: {
            title: seedDocument.title,
            description: seedDocument.description,
            fileName: seedDocument.fileName,
            filePath: seedDocument.filePath,
            mimeType: seedDocument.mimeType,
            size: seedDocument.size,
            type: seedDocument.type,
            caseId,
            contractId,
            uploadedById,
          },
        }),
      (existing) =>
        prisma.document.update({
          where: { id: existing.id },
          data: {
            title: seedDocument.title,
            description: seedDocument.description,
            filePath: seedDocument.filePath,
            mimeType: seedDocument.mimeType,
            size: seedDocument.size,
            type: seedDocument.type,
            caseId,
            contractId,
            uploadedById,
          },
        }),
    );
  }

  for (const seedActivity of activityLogs) {
    const userId = seedActivity.userKey
      ? userIds.get(seedActivity.userKey)
      : undefined;

    let entityId: string | undefined;
    if (seedActivity.entityType === 'CASE') {
      entityId = caseIds.get(seedActivity.entityRef);
    } else if (seedActivity.entityType === 'USER') {
      entityId = userIds.get(seedActivity.entityRef as SeedUserKey);
    } else if (seedActivity.entityType === 'DOCUMENT') {
      const doc = await prisma.document.findFirst({
        where: { fileName: documents.find((d) => d.seedKey === seedActivity.entityRef)?.fileName },
      });
      entityId = doc?.id;
    } else if (seedActivity.entityType === 'TASK') {
      entityId = taskIds.get(seedActivity.entityRef);
    }

    if (!entityId) {
      console.warn(`Skipping activity log ${seedActivity.seedKey}: entity not found`);
      continue;
    }

    await upsertBySeedKey(
      () =>
        prisma.activityLog.findFirst({
          where: {
            action: seedActivity.action,
            entityType: seedActivity.entityType,
            entityId,
            details: seedActivity.details,
          },
        }),
      () =>
        prisma.activityLog.create({
          data: {
            action: seedActivity.action,
            entityType: seedActivity.entityType,
            entityId,
            details: seedActivity.details,
            userId,
          },
        }),
      (existing) =>
        prisma.activityLog.update({
          where: { id: existing.id },
          data: { userId },
        }),
    );
  }

  const adminId = userIds.get('admin');
  const counselId = userIds.get('counsel');
  const firstCaseId = caseIds.values().next().value;

  if (adminId && firstCaseId) {
    await prisma.discussion.upsert({
      where: { id: 'seed-discussion-1' },
      create: {
        id: 'seed-discussion-1',
        title: 'بررسی بند فسخ قرارداد پیمانکاری',
        content: 'لطفاً نظر حقوقی درباره شرایط فسخ را تا پایان هفته اعلام کنید.',
        authorId: counselId ?? adminId,
        caseId: firstCaseId,
      },
      update: {},
    }).catch(() =>
      prisma.discussion.create({
        data: {
          title: 'بررسی بند فسخ قرارداد پیمانکاری',
          content: 'لطفاً نظر حقوقی درباره شرایط فسخ را تا پایان هفته اعلام کنید.',
          authorId: counselId ?? adminId,
          caseId: firstCaseId,
        },
      }),
    );
  }

  if (adminId) {
    const firstContractId = contractIds.values().next().value;
    await prisma.financialRecord.create({
      data: {
        title: 'حق‌الزحمه مشاوره پرونده تجاری',
        amount: 45000000,
        type: 'EXPENSE',
        description: 'پرداخت فاز اول مشاوره',
        caseId: firstCaseId,
        contractId: firstContractId,
        createdById: adminId,
      },
    }).catch(() => undefined);
  }

  console.log('Seed completed.');
  console.log('Demo users (password matches email):');
  for (const user of users) {
    console.log(`  ${user.email.padEnd(22)} — ${user.role}`);
  }
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
