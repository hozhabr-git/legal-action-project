import { ReactNode } from 'react';
import { ModuleActions } from '../lib/modulePermissions';
import { ModulePermissionChips } from './ModulePermissionChips';

interface PageHeaderProps {
  title: string;
  actions: ModuleActions;
  onCreate?: () => void;
  createLabel?: string;
  children?: ReactNode;
}

export function PageHeader({
  title,
  actions,
  onCreate,
  createLabel = 'ایجاد جدید',
  children,
}: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header-main">
        <h2 className="page-title">{title}</h2>
        <ModulePermissionChips actions={actions} />
      </div>
      <div className="page-header-actions">
        {actions.canCreate && onCreate && (
          <button type="button" className="btn-primary" onClick={onCreate}>
            + {createLabel}
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
