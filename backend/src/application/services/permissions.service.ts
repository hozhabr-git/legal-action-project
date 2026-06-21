import { Injectable, OnModuleInit } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../../infrastructure/database/prisma.service';

@Injectable()
export class PermissionsService implements OnModuleInit {
  private rolePermissionsCache = new Map<Role, Set<string>>();

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.refreshCache();
  }

  async refreshCache() {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      include: { permission: true },
    });

    this.rolePermissionsCache.clear();
    for (const role of Object.values(Role)) {
      this.rolePermissionsCache.set(role, new Set());
    }

    for (const rp of rolePermissions) {
      const set = this.rolePermissionsCache.get(rp.role);
      if (set) {
        set.add(rp.permission.code);
      }
    }
  }

  async getAllPermissions() {
    const permissions = await this.prisma.permission.findMany({
      include: {
        rolePermissions: {
          select: { role: true },
        },
      },
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });

    return permissions.map((p: (typeof permissions)[number]) => ({
      id: p.id,
      code: p.code,
      module: p.module,
      action: p.action,
      description: p.description,
      roles: p.rolePermissions.map((rp: { role: Role }) => rp.role),
    }));
  }

  getPermissionsForRole(role: Role): string[] {
    const cached = this.rolePermissionsCache.get(role);
    return cached ? Array.from(cached) : [];
  }

  async getUserPermissions(role: Role): Promise<string[]> {
    if (this.rolePermissionsCache.size === 0) {
      await this.refreshCache();
    }
    return this.getPermissionsForRole(role);
  }

  hasPermission(role: Role, permission: string): boolean {
    const cached = this.rolePermissionsCache.get(role);
    return cached?.has(permission) ?? false;
  }

  hasAnyPermission(role: Role, permissions: string[]): boolean {
    return permissions.some((p) => this.hasPermission(role, p));
  }
}
