import { Role } from '@prisma/client';
import { PermissionCode } from '../src/domain/permissions';

export const ROLE_PERMISSION_MAP: Record<Role, string[]> = {
  LEGAL_ADMIN: Object.values(PermissionCode),

  LEGAL_MANAGER: [
    PermissionCode.DASHBOARD_READ,

    PermissionCode.CASES_READ,
    PermissionCode.CASES_CREATE,
    PermissionCode.CASES_UPDATE,
    PermissionCode.CASES_DELETE,
    PermissionCode.CASES_REASSIGN,

    PermissionCode.CONTRACTS_READ,
    PermissionCode.CONTRACTS_CREATE,
    PermissionCode.CONTRACTS_UPDATE,
    PermissionCode.CONTRACTS_DELETE,
    PermissionCode.CONTRACTS_REASSIGN,

    PermissionCode.NOTICES_READ,
    PermissionCode.NOTICES_CREATE,
    PermissionCode.NOTICES_UPDATE,
    PermissionCode.NOTICES_DELETE,

    PermissionCode.DEADLINES_READ,
    PermissionCode.DEADLINES_CREATE,
    PermissionCode.DEADLINES_UPDATE,
    PermissionCode.DEADLINES_DELETE,

    PermissionCode.TASKS_READ,
    PermissionCode.TASKS_CREATE,
    PermissionCode.TASKS_UPDATE,
    PermissionCode.TASKS_DELETE,

    PermissionCode.DOCUMENTS_READ,
    PermissionCode.DOCUMENTS_CREATE,
    PermissionCode.DOCUMENTS_UPDATE,
    PermissionCode.DOCUMENTS_DELETE,

    PermissionCode.DISCUSSIONS_READ,
    PermissionCode.DISCUSSIONS_CREATE,
    PermissionCode.DISCUSSIONS_UPDATE,
    PermissionCode.DISCUSSIONS_DELETE,

    PermissionCode.FINANCIAL_RECORDS_READ,
    PermissionCode.FINANCIAL_RECORDS_CREATE,
    PermissionCode.FINANCIAL_RECORDS_UPDATE,
    PermissionCode.FINANCIAL_RECORDS_DELETE,

    PermissionCode.ACTIVITY_LOGS_READ,
    PermissionCode.ACCESS_CONTROL_READ,
    PermissionCode.OFFBOARDING_REASSIGN,
    PermissionCode.AI_USE,
  ],

  LEGAL_COUNSEL: [
    PermissionCode.DASHBOARD_READ,

    PermissionCode.CASES_READ,
    PermissionCode.CASES_CREATE,
    PermissionCode.CASES_UPDATE,

    PermissionCode.CONTRACTS_READ,
    PermissionCode.CONTRACTS_CREATE,
    PermissionCode.CONTRACTS_UPDATE,

    PermissionCode.NOTICES_READ,
    PermissionCode.NOTICES_CREATE,
    PermissionCode.NOTICES_UPDATE,

    PermissionCode.DEADLINES_READ,
    PermissionCode.DEADLINES_CREATE,
    PermissionCode.DEADLINES_UPDATE,

    PermissionCode.TASKS_READ,
    PermissionCode.TASKS_CREATE,
    PermissionCode.TASKS_UPDATE,

    PermissionCode.DOCUMENTS_READ,
    PermissionCode.DOCUMENTS_CREATE,
    PermissionCode.DOCUMENTS_UPDATE,

    PermissionCode.DISCUSSIONS_READ,
    PermissionCode.DISCUSSIONS_CREATE,
    PermissionCode.DISCUSSIONS_UPDATE,

    PermissionCode.FINANCIAL_RECORDS_READ,
    PermissionCode.FINANCIAL_RECORDS_CREATE,
    PermissionCode.FINANCIAL_RECORDS_UPDATE,

    PermissionCode.ACTIVITY_LOGS_READ,
    PermissionCode.AI_USE,
  ],

  VIEWER: [
    PermissionCode.DASHBOARD_READ,

    PermissionCode.CASES_READ,
    PermissionCode.CONTRACTS_READ,
    PermissionCode.NOTICES_READ,
    PermissionCode.DEADLINES_READ,
    PermissionCode.TASKS_READ,
    PermissionCode.DOCUMENTS_READ,
    PermissionCode.DISCUSSIONS_READ,
    PermissionCode.FINANCIAL_RECORDS_READ,
  ],
};
