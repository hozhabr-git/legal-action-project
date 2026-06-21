import { useEffect, useState } from 'react';
import { api, PermissionRecord } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PermissionCode } from '../lib/permissions';
import { ROLE_LABELS, t } from '../lib/labels';

const MODULE_LABELS: Record<string, string> = {
  dashboard: 'داشبورد',
  cases: 'پرونده‌ها',
  contracts: 'قراردادها',
  notices: 'ابلاغیه‌ها',
  deadlines: 'مهلت‌ها',
  tasks: 'وظایف',
  documents: 'اسناد',
  discussions: 'گفتگوها',
  financial_records: 'سوابق مالی',
  activity_logs: 'گزارش فعالیت',
  access_control: 'کنترل دسترسی',
  offboarding: 'خروج از سازمان',
  ai: 'هوش مصنوعی',
};

const ACTION_LABELS: Record<string, string> = {
  read: 'مشاهده',
  create: 'ایجاد',
  update: 'ویرایش',
  delete: 'حذف',
  reassign: 'انتقال',
  manage: 'مدیریت',
  bulk: 'گروهی',
  use: 'استفاده',
};

export function AccessControlPage() {
  const { user, hasPermission } = useAuth();
  const [permissions, setPermissions] = useState<PermissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const canManage = hasPermission(PermissionCode.ACCESS_CONTROL_MANAGE);

  useEffect(() => {
    api.get<PermissionRecord[]>('/permissions')
      .then(setPermissions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const grouped = permissions.reduce<Record<string, PermissionRecord[]>>((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-main">
          <h2 className="page-title">کنترل دسترسی</h2>
          <span className="permission-chip">
            نقش شما: {user?.role ? t(ROLE_LABELS, user.role) : ''}
          </span>
        </div>
        {canManage && (
          <button type="button" className="btn-primary" disabled>
            مدیریت نقش‌ها (به زودی)
          </button>
        )}
      </div>

      <p className="empty-text" style={{ marginBottom: '1.5rem' }}>
        نقشه دسترسی‌های سیستم بر اساس داده‌های پایگاه داده — هر نقش مجوزهای مشخصی برای عملیات حقوقی دارد.
      </p>

      {loading ? (
        <div className="loading">در حال بارگذاری...</div>
      ) : (
        <div className="access-control-grid">
          {Object.entries(grouped).map(([module, perms]) => (
            <div key={module} className="card access-module-card">
              <h3>{MODULE_LABELS[module] ?? module}</h3>
              <table className="data-table compact">
                <thead>
                  <tr>
                    <th>عملیات</th>
                    <th>LEGAL_ADMIN</th>
                    <th>LEGAL_MANAGER</th>
                    <th>LEGAL_COUNSEL</th>
                    <th>VIEWER</th>
                  </tr>
                </thead>
                <tbody>
                  {perms.map((p) => (
                    <tr key={p.id}>
                      <td>{ACTION_LABELS[p.action] ?? p.action}</td>
                      {(['LEGAL_ADMIN', 'LEGAL_MANAGER', 'LEGAL_COUNSEL', 'VIEWER'] as const).map((role) => (
                        <td key={role} className="center">
                          {p.roles.includes(role) ? '✓' : '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
