import { useEffect, useState } from 'react';
import { api, ActivityLog, PaginatedResponse } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { ACTIVITY_ACTION_LABELS, ENTITY_TYPE_LABELS, t } from '../lib/labels';

export function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<PaginatedResponse<ActivityLog>>('/activity-logs')
      .then((res) => setLogs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h2 className="page-title">گزارش فعالیت</h2>
      <DataTable
        loading={loading}
        data={logs}
        columns={[
          { key: 'action', label: 'عملیات', render: (item) => t(ACTIVITY_ACTION_LABELS, item.action) },
          { key: 'entityType', label: 'نوع موجودیت', render: (item) => t(ENTITY_TYPE_LABELS, item.entityType) },
          { key: 'details', label: 'جزئیات' },
          { key: 'createdAtJalali', label: 'تاریخ' },
          {
            key: 'user',
            label: 'کاربر',
            render: (item) =>
              item.user ? `${item.user.firstName} ${item.user.lastName}` : '-',
          },
        ]}
      />
    </div>
  );
}
