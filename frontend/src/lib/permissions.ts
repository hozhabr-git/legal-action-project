export const PermissionCode = {
  DASHBOARD_READ: 'dashboard:read',

  CASES_READ: 'cases:read',
  CASES_CREATE: 'cases:create',
  CASES_UPDATE: 'cases:update',
  CASES_DELETE: 'cases:delete',
  CASES_REASSIGN: 'cases:reassign',

  CONTRACTS_READ: 'contracts:read',
  CONTRACTS_CREATE: 'contracts:create',
  CONTRACTS_UPDATE: 'contracts:update',
  CONTRACTS_DELETE: 'contracts:delete',
  CONTRACTS_REASSIGN: 'contracts:reassign',

  NOTICES_READ: 'notices:read',
  NOTICES_CREATE: 'notices:create',
  NOTICES_UPDATE: 'notices:update',
  NOTICES_DELETE: 'notices:delete',

  DEADLINES_READ: 'deadlines:read',
  DEADLINES_CREATE: 'deadlines:create',
  DEADLINES_UPDATE: 'deadlines:update',
  DEADLINES_DELETE: 'deadlines:delete',

  TASKS_READ: 'tasks:read',
  TASKS_CREATE: 'tasks:create',
  TASKS_UPDATE: 'tasks:update',
  TASKS_DELETE: 'tasks:delete',

  DOCUMENTS_READ: 'documents:read',
  DOCUMENTS_CREATE: 'documents:create',
  DOCUMENTS_UPDATE: 'documents:update',
  DOCUMENTS_DELETE: 'documents:delete',

  DISCUSSIONS_READ: 'discussions:read',
  DISCUSSIONS_CREATE: 'discussions:create',
  DISCUSSIONS_UPDATE: 'discussions:update',
  DISCUSSIONS_DELETE: 'discussions:delete',

  FINANCIAL_RECORDS_READ: 'financial_records:read',
  FINANCIAL_RECORDS_CREATE: 'financial_records:create',
  FINANCIAL_RECORDS_UPDATE: 'financial_records:update',
  FINANCIAL_RECORDS_DELETE: 'financial_records:delete',

  ACTIVITY_LOGS_READ: 'activity_logs:read',

  ACCESS_CONTROL_READ: 'access_control:read',
  ACCESS_CONTROL_MANAGE: 'access_control:manage',

  OFFBOARDING_REASSIGN: 'offboarding:reassign',
  OFFBOARDING_BULK: 'offboarding:bulk',

  AI_USE: 'ai:use',
} as const;

export type PermissionCodeType = (typeof PermissionCode)[keyof typeof PermissionCode];

export interface RoutePermissionConfig {
  path: string;
  label: string;
  icon: string;
  /** User needs at least one of these permissions to access the route. */
  permissions: string[];
}

export const ROUTE_PERMISSIONS: RoutePermissionConfig[] = [
  { path: '/', label: 'داشبورد', icon: '📊', permissions: [PermissionCode.DASHBOARD_READ] },
  { path: '/cases', label: 'پرونده‌ها', icon: '📁', permissions: [PermissionCode.CASES_READ] },
  { path: '/contracts', label: 'قراردادها', icon: '📄', permissions: [PermissionCode.CONTRACTS_READ] },
  { path: '/notices', label: 'ابلاغیه‌ها', icon: '📢', permissions: [PermissionCode.NOTICES_READ] },
  { path: '/deadlines', label: 'مهلت‌ها', icon: '⏰', permissions: [PermissionCode.DEADLINES_READ] },
  { path: '/tasks', label: 'وظایف', icon: '✅', permissions: [PermissionCode.TASKS_READ] },
  { path: '/documents', label: 'اسناد', icon: '📎', permissions: [PermissionCode.DOCUMENTS_READ] },
  { path: '/discussions', label: 'گفتگوها', icon: '💬', permissions: [PermissionCode.DISCUSSIONS_READ] },
  { path: '/financial-records', label: 'سوابق مالی', icon: '💰', permissions: [PermissionCode.FINANCIAL_RECORDS_READ] },
  { path: '/activity-logs', label: 'گزارش فعالیت', icon: '📋', permissions: [PermissionCode.ACTIVITY_LOGS_READ] },
  { path: '/access-control', label: 'کنترل دسترسی', icon: '🔐', permissions: [PermissionCode.ACCESS_CONTROL_READ] },
];

export function hasAnyPermission(userPermissions: string[], required: string[]): boolean {
  return required.some((p) => userPermissions.includes(p));
}

export function canAccessRoute(userPermissions: string[], path: string): boolean {
  const route = ROUTE_PERMISSIONS.find((r) => r.path === path);
  if (!route) return true;
  return hasAnyPermission(userPermissions, route.permissions);
}
