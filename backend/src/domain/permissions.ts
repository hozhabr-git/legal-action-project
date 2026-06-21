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

export const ALL_PERMISSION_CODES = Object.values(PermissionCode);

export interface PermissionDefinition {
  code: PermissionCodeType;
  module: string;
  action: string;
  description: string;
}

export const PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  { code: PermissionCode.DASHBOARD_READ, module: 'dashboard', action: 'read', description: 'View dashboard statistics' },

  { code: PermissionCode.CASES_READ, module: 'cases', action: 'read', description: 'View legal cases' },
  { code: PermissionCode.CASES_CREATE, module: 'cases', action: 'create', description: 'Create legal cases' },
  { code: PermissionCode.CASES_UPDATE, module: 'cases', action: 'update', description: 'Update legal cases' },
  { code: PermissionCode.CASES_DELETE, module: 'cases', action: 'delete', description: 'Delete legal cases' },
  { code: PermissionCode.CASES_REASSIGN, module: 'cases', action: 'reassign', description: 'Reassign case ownership' },

  { code: PermissionCode.CONTRACTS_READ, module: 'contracts', action: 'read', description: 'View contracts' },
  { code: PermissionCode.CONTRACTS_CREATE, module: 'contracts', action: 'create', description: 'Create contracts' },
  { code: PermissionCode.CONTRACTS_UPDATE, module: 'contracts', action: 'update', description: 'Update contracts' },
  { code: PermissionCode.CONTRACTS_DELETE, module: 'contracts', action: 'delete', description: 'Delete contracts' },
  { code: PermissionCode.CONTRACTS_REASSIGN, module: 'contracts', action: 'reassign', description: 'Reassign contract ownership' },

  { code: PermissionCode.NOTICES_READ, module: 'notices', action: 'read', description: 'View notices' },
  { code: PermissionCode.NOTICES_CREATE, module: 'notices', action: 'create', description: 'Create notices' },
  { code: PermissionCode.NOTICES_UPDATE, module: 'notices', action: 'update', description: 'Update notices' },
  { code: PermissionCode.NOTICES_DELETE, module: 'notices', action: 'delete', description: 'Delete notices' },

  { code: PermissionCode.DEADLINES_READ, module: 'deadlines', action: 'read', description: 'View deadlines' },
  { code: PermissionCode.DEADLINES_CREATE, module: 'deadlines', action: 'create', description: 'Create deadlines' },
  { code: PermissionCode.DEADLINES_UPDATE, module: 'deadlines', action: 'update', description: 'Update deadlines' },
  { code: PermissionCode.DEADLINES_DELETE, module: 'deadlines', action: 'delete', description: 'Delete deadlines' },

  { code: PermissionCode.TASKS_READ, module: 'tasks', action: 'read', description: 'View tasks' },
  { code: PermissionCode.TASKS_CREATE, module: 'tasks', action: 'create', description: 'Create tasks' },
  { code: PermissionCode.TASKS_UPDATE, module: 'tasks', action: 'update', description: 'Update tasks' },
  { code: PermissionCode.TASKS_DELETE, module: 'tasks', action: 'delete', description: 'Delete tasks' },

  { code: PermissionCode.DOCUMENTS_READ, module: 'documents', action: 'read', description: 'View documents' },
  { code: PermissionCode.DOCUMENTS_CREATE, module: 'documents', action: 'create', description: 'Upload documents' },
  { code: PermissionCode.DOCUMENTS_UPDATE, module: 'documents', action: 'update', description: 'Update documents' },
  { code: PermissionCode.DOCUMENTS_DELETE, module: 'documents', action: 'delete', description: 'Delete documents' },

  { code: PermissionCode.DISCUSSIONS_READ, module: 'discussions', action: 'read', description: 'View discussions' },
  { code: PermissionCode.DISCUSSIONS_CREATE, module: 'discussions', action: 'create', description: 'Create discussions' },
  { code: PermissionCode.DISCUSSIONS_UPDATE, module: 'discussions', action: 'update', description: 'Update discussions' },
  { code: PermissionCode.DISCUSSIONS_DELETE, module: 'discussions', action: 'delete', description: 'Delete discussions' },

  { code: PermissionCode.FINANCIAL_RECORDS_READ, module: 'financial_records', action: 'read', description: 'View financial records' },
  { code: PermissionCode.FINANCIAL_RECORDS_CREATE, module: 'financial_records', action: 'create', description: 'Create financial records' },
  { code: PermissionCode.FINANCIAL_RECORDS_UPDATE, module: 'financial_records', action: 'update', description: 'Update financial records' },
  { code: PermissionCode.FINANCIAL_RECORDS_DELETE, module: 'financial_records', action: 'delete', description: 'Delete financial records' },

  { code: PermissionCode.ACTIVITY_LOGS_READ, module: 'activity_logs', action: 'read', description: 'View activity audit logs' },

  { code: PermissionCode.ACCESS_CONTROL_READ, module: 'access_control', action: 'read', description: 'View roles and permissions' },
  { code: PermissionCode.ACCESS_CONTROL_MANAGE, module: 'access_control', action: 'manage', description: 'Manage roles and permissions' },

  { code: PermissionCode.OFFBOARDING_REASSIGN, module: 'offboarding', action: 'reassign', description: 'Reassign items during offboarding' },
  { code: PermissionCode.OFFBOARDING_BULK, module: 'offboarding', action: 'bulk', description: 'Bulk offboard users' },

  { code: PermissionCode.AI_USE, module: 'ai', action: 'use', description: 'Use AI assistant features' },
];
