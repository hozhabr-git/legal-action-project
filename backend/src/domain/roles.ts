export enum Role {
  LEGAL_ADMIN = 'LEGAL_ADMIN',
  LEGAL_MANAGER = 'LEGAL_MANAGER',
  LEGAL_COUNSEL = 'LEGAL_COUNSEL',
  VIEWER = 'VIEWER',
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  [Role.LEGAL_ADMIN]: 100,
  [Role.LEGAL_MANAGER]: 80,
  [Role.LEGAL_COUNSEL]: 60,
  [Role.VIEWER]: 20,
};

export function hasMinimumRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function canWrite(userRole: Role): boolean {
  return hasMinimumRole(userRole, Role.LEGAL_COUNSEL);
}

export function canManage(userRole: Role): boolean {
  return hasMinimumRole(userRole, Role.LEGAL_MANAGER);
}

export function canAdmin(userRole: Role): boolean {
  return hasMinimumRole(userRole, Role.LEGAL_ADMIN);
}
