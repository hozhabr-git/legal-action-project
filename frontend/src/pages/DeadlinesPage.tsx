import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, Deadline } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { useModuleActions } from '../lib/modulePermissions';
import { useCrudMutations } from '../hooks/useCrud';
import { useUsers } from '../hooks/useUsers';
import { JalaliDateInput } from '../components/JalaliDateInput';
import { addDaysIso, toFormIsoDate } from '../lib/jalali';
import { ENTITY_TYPE_LABELS, optionsFromLabels, t } from '../lib/labels';

const ENTITY_TYPE_OPTIONS = optionsFromLabels(ENTITY_TYPE_LABELS);

type DeadlineView = 'all' | 'upcoming' | 'overdue' | 'today' | 'assigned-to-me';

const DEADLINE_VIEWS: DeadlineView[] = ['all', 'upcoming', 'overdue', 'today', 'assigned-to-me'];

function parseDeadlineView(value: string | null): DeadlineView {
  if (value && DEADLINE_VIEWS.includes(value as DeadlineView)) {
    return value as DeadlineView;
  }
  return 'all';
}

const viewLabels: Record<DeadlineView, string> = {
  all: 'همه',
  upcoming: 'پیش رو',
  overdue: 'سررسید گذشته',
  today: 'امروز',
  'assigned-to-me': 'محول به من',
};

const ENTITY_TYPES = ['CASE', 'CONTRACT', 'NOTICE'] as const;

const emptyForm = {
  title: '',
  description: '',
  dueDate: addDaysIso(7),
  entityType: 'CASE',
  assigneeId: '',
};

export function DeadlinesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const actions = useModuleActions('deadlines');
  const users = useUsers();
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<DeadlineView>(() => parseDeadlineView(searchParams.get('view')));
  const [error, setListError] = useState<string | null>(null);

  useEffect(() => {
    setView(parseDeadlineView(searchParams.get('view')));
  }, [searchParams]);

  const selectView = (next: DeadlineView) => {
    setView(next);
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ view: next });
    }
  };

  const reload = async () => {
    setLoading(true);
    setListError(null);
    try {
      const path =
        view === 'all' ? '/deadlines?limit=100'
          : view === 'assigned-to-me' ? '/deadlines/assigned-to-me'
            : `/deadlines/${view}`;
      const res = view === 'all'
        ? await api.get<{ data: Deadline[] }>(path)
        : await api.get<Deadline[]>(path);
      setDeadlines(Array.isArray(res) ? res : res.data);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'خطا');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void reload(); }, [view]);

  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/deadlines', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Deadline | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Deadline | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, dueDate: addDaysIso(7) });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Deadline) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description ?? '',
      dueDate: toFormIsoDate(item.dueDate, item.dueDateJalali),
      entityType: item.entityType,
      assigneeId: item.assignee?.id ?? '',
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        dueDate: form.dueDate,
        assigneeId: form.assigneeId || undefined,
      };
      if (editing) await update(editing.id, payload);
      else await create({ ...payload, entityType: form.entityType });
      setFormOpen(false);
    } catch { /* saveError */ }
  };

  return (
    <div className="page">
      <PageHeader title="مهلت‌ها" actions={actions} createLabel="مهلت جدید" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      <div className="tab-bar">
        {(Object.keys(viewLabels) as DeadlineView[]).map((v) => (
          <button key={v} type="button" className={`tab-btn ${view === v ? 'active' : ''}`} onClick={() => selectView(v)}>
            {viewLabels[v]}
          </button>
        ))}
      </div>
      <DataTable
        loading={loading}
        data={deadlines}
        columns={[
          { key: 'title', label: 'عنوان' },
          { key: 'entityType', label: 'نوع موجودیت', render: (item) => t(ENTITY_TYPE_LABELS, item.entityType) },
          { key: 'dueDateJalali', label: 'تاریخ سررسید' },
          {
            key: 'assignee',
            label: 'مسئول',
            render: (item) => (item.assignee ? `${item.assignee.firstName} ${item.assignee.lastName}` : '-'),
          },
          { key: 'isCompleted', label: 'وضعیت', render: (item) => (item.isCompleted ? 'انجام شده' : 'در انتظار') },
          {
            key: 'actions',
            label: 'عملیات',
            render: (item) => (
              <RowActions
                canUpdate={actions.canUpdate}
                canDelete={actions.canDelete}
                onEdit={() => openEdit(item)}
                onDelete={() => setDeleteTarget(item)}
              />
            ),
          },
        ]}
      />

      <Modal
        open={formOpen}
        title={editing ? 'ویرایش مهلت' : 'مهلت جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="deadline-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="deadline-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>تاریخ سررسید (شمسی)</label>
              <JalaliDateInput
                value={form.dueDate}
                onChange={(v) => setForm({ ...form, dueDate: v })}
                required
              />
            </div>
            {!editing && (
              <div className="form-group">
                <label>نوع موجودیت</label>
                <select value={form.entityType} onChange={(e) => setForm({ ...form, entityType: e.target.value })}>
                  {ENTITY_TYPE_OPTIONS.filter((o) => ENTITY_TYPES.includes(o.value as typeof ENTITY_TYPES[number])).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="form-group">
            <label>مسئول</label>
            <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
              <option value="">بدون مسئول</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>توضیحات</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف مهلت «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
