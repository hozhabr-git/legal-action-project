import { useAuth } from '../context/AuthContext';
import { PermissionCode } from './permissions';

export type LegalModule =
  | 'cases'
  | 'contracts'
  | 'notices'
  | 'deadlines'
  | 'tasks'
  | 'documents'
  | 'discussions'
  | 'financial_records';

export interface ModulePermissionSet {
  read: string;
  create: string;
  update: string;
  delete: string;
  reassign?: string;
}

export const MODULE_PERMISSIONS: Record<LegalModule, ModulePermissionSet> = {
  cases: {
    read: PermissionCode.CASES_READ,
    create: PermissionCode.CASES_CREATE,
    update: PermissionCode.CASES_UPDATE,
    delete: PermissionCode.CASES_DELETE,
    reassign: PermissionCode.CASES_REASSIGN,
  },
  contracts: {
    read: PermissionCode.CONTRACTS_READ,
    create: PermissionCode.CONTRACTS_CREATE,
    update: PermissionCode.CONTRACTS_UPDATE,
    delete: PermissionCode.CONTRACTS_DELETE,
    reassign: PermissionCode.CONTRACTS_REASSIGN,
  },
  notices: {
    read: PermissionCode.NOTICES_READ,
    create: PermissionCode.NOTICES_CREATE,
    update: PermissionCode.NOTICES_UPDATE,
    delete: PermissionCode.NOTICES_DELETE,
  },
  deadlines: {
    read: PermissionCode.DEADLINES_READ,
    create: PermissionCode.DEADLINES_CREATE,
    update: PermissionCode.DEADLINES_UPDATE,
    delete: PermissionCode.DEADLINES_DELETE,
  },
  tasks: {
    read: PermissionCode.TASKS_READ,
    create: PermissionCode.TASKS_CREATE,
    update: PermissionCode.TASKS_UPDATE,
    delete: PermissionCode.TASKS_DELETE,
  },
  documents: {
    read: PermissionCode.DOCUMENTS_READ,
    create: PermissionCode.DOCUMENTS_CREATE,
    update: PermissionCode.DOCUMENTS_UPDATE,
    delete: PermissionCode.DOCUMENTS_DELETE,
  },
  discussions: {
    read: PermissionCode.DISCUSSIONS_READ,
    create: PermissionCode.DISCUSSIONS_CREATE,
    update: PermissionCode.DISCUSSIONS_UPDATE,
    delete: PermissionCode.DISCUSSIONS_DELETE,
  },
  financial_records: {
    read: PermissionCode.FINANCIAL_RECORDS_READ,
    create: PermissionCode.FINANCIAL_RECORDS_CREATE,
    update: PermissionCode.FINANCIAL_RECORDS_UPDATE,
    delete: PermissionCode.FINANCIAL_RECORDS_DELETE,
  },
};

export interface ModuleActions {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canReassign: boolean;
}

export function useModuleActions(module: LegalModule): ModuleActions {
  const { hasPermission } = useAuth();
  const perms = MODULE_PERMISSIONS[module];

  return {
    canRead: hasPermission(perms.read),
    canCreate: hasPermission(perms.create),
    canUpdate: hasPermission(perms.update),
    canDelete: hasPermission(perms.delete),
    canReassign: perms.reassign ? hasPermission(perms.reassign) : false,
  };
}

export const ACTION_LABELS: Record<keyof Omit<ModuleActions, 'canRead'>, string> = {
  canCreate: 'ایجاد',
  canUpdate: 'ویرایش',
  canDelete: 'حذف',
  canReassign: 'انتقال مالکیت',
};
