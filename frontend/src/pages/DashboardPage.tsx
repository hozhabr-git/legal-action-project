import { useEffect, useState } from 'react';
import { api, DashboardStats } from '../lib/api';
import { StatCard } from '../components/StatCard';
import { ACTIVITY_ACTION_LABELS, ENTITY_TYPE_LABELS, t } from '../lib/labels';

function activityIcon(action: string) {
  const a = action?.toUpperCase?.() ?? '';
  if (a.includes('CREATE')) return '➕';
  if (a.includes('UPDATE') || a.includes('EDIT')) return '✏️';
  if (a.includes('DELETE') || a.includes('REMOVE')) return '🗑️';
  if (a.includes('LOGIN') || a.includes('AUTH')) return '🔐';
  if (a.includes('UPLOAD')) return '⬆️';
  if (a.includes('DOWNLOAD')) return '⬇️';
  if (a.includes('ASSIGN')) return '👤';
  if (a.includes('COMPLETE') || a.includes('DONE')) return '✅';
  return '🕒';
}

function DeadlineList({
  items,
  empty,
}: {
  items: Array<{ id: string; title: string; dueDateJalali: string }>;
  empty: string;
}) {
  if (items.length === 0) return <p className="empty-text">{empty}</p>;
  return (
    <ul className="deadline-list">
      {items.map((d) => (
        <li key={d.id} className="list-item">
          <div className="list-main">
            <div className="list-title truncate">{d.title}</div>
            <div className="list-meta">
              <span className="chip chip-warning">{d.dueDateJalali}</span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardStats>('/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">در حال بارگذاری...</div>;
  if (!data) return <div className="error-message">خطا در بارگذاری داشبورد</div>;

  const { stats, upcomingDeadlines, overdueDeadlines, myDeadlines, recentActivity } = data;

  return (
    <div className="page">
      <h2 className="page-title">داشبورد</h2>
      <div className="stats-grid">
        <StatCard title="کل پرونده‌ها" value={stats.totalCases} icon="📁" color="blue" to="/cases" />
        <StatCard title="پرونده‌های باز" value={stats.openCases} icon="📂" color="green" to="/cases?filter=open" />
        <StatCard title="قراردادهای فعال" value={stats.activeContracts} icon="📄" color="purple" to="/contracts?status=ACTIVE" />
        <StatCard title="ابلاغیه‌های در انتظار" value={stats.pendingNotices} icon="📢" color="orange" to="/notices?filter=pending" />
        <StatCard title="مهلت‌های سررسید گذشته" value={stats.overdueCount} icon="⚠️" color="red" to="/deadlines?view=overdue" />
        <StatCard title="مهلت‌های امروز" value={stats.todayCount} icon="⏰" color="teal" to="/deadlines?view=today" />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <h3>مهلت‌های پیش رو</h3>
          <DeadlineList items={upcomingDeadlines} empty="مهلتی وجود ندارد" />
        </section>
        <section className="card">
          <h3>مهلت‌های سررسید گذشته</h3>
          <DeadlineList items={overdueDeadlines} empty="مهلت سررسید گذشته‌ای نیست" />
        </section>
        <section className="card">
          <h3>مهلت‌های من</h3>
          <DeadlineList items={myDeadlines} empty="مهلتی به شما محول نشده" />
        </section>
        <section className="card">
          <h3>فعالیت‌های اخیر</h3>
          {recentActivity.length === 0 ? (
            <p className="empty-text">فعالیتی ثبت نشده</p>
          ) : (
            <ul className="activity-list">
              {recentActivity.map((a) => (
                <li key={a.id} className="list-item">
                  <div className="activity-icon" aria-hidden="true">
                    {activityIcon(a.action)}
                  </div>
                  <div className="list-main">
                    <div className="list-row">
                      <span className="chip chip-neutral">{t(ACTIVITY_ACTION_LABELS, a.action)}</span>
                      <span className="truncate">
                        {a.details ?? t(ENTITY_TYPE_LABELS, a.entityType)}
                      </span>
                    </div>
                    <div className="list-meta">
                      {a.user ? (
                        <span className="muted truncate">
                          {a.user.firstName} {a.user.lastName}
                        </span>
                      ) : (
                        <span className="muted">{t(ENTITY_TYPE_LABELS, a.entityType)}</span>
                      )}
                      {a.createdAtJalali ? <span className="muted">{a.createdAtJalali}</span> : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
