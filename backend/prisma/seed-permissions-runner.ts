import { PrismaClient, Role } from '@prisma/client';
import { PERMISSION_DEFINITIONS } from '../src/domain/permissions';
import { ROLE_PERMISSION_MAP } from './seed-permissions';

export async function seedPermissions(prisma: PrismaClient) {
  const permissionIds = new Map<string, string>();

  for (const def of PERMISSION_DEFINITIONS) {
    const record = await prisma.permission.upsert({
      where: { code: def.code },
      create: {
        code: def.code,
        module: def.module,
        action: def.action,
        description: def.description,
      },
      update: {
        module: def.module,
        action: def.action,
        description: def.description,
      },
    });
    permissionIds.set(def.code, record.id);
  }

  await prisma.rolePermission.deleteMany({});

  for (const role of Object.values(Role)) {
    const codes = ROLE_PERMISSION_MAP[role];
    for (const code of codes) {
      const permissionId = permissionIds.get(code);
      if (!permissionId) {
        throw new Error(`Unknown permission code in seed: ${code}`);
      }

      await prisma.rolePermission.create({
        data: { role, permissionId },
      });
    }
  }

  console.log(`Seeded ${permissionIds.size} permissions across ${Object.values(Role).length} roles`);
}
