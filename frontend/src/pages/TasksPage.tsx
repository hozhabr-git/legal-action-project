import { FormEvent, useState } from 'react';
import { Task } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { useUsers } from '../hooks/useUsers';
import { JalaliDateInput } from '../components/JalaliDateInput';
import { toFormIsoDate } from '../lib/jalali';
import {
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  optionsFromLabels,
  t,
} from '../lib/labels';

const TASK_STATUS_OPTIONS = optionsFromLabels(TASK_STATUS_LABELS);
const TASK_PRIORITY_OPTIONS = optionsFromLabels(PRIORITY_LABELS);

const emptyForm = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  dueDate: '',
  assigneeId: '',
};

export function TasksPage() {
  const actions = useModuleActions('tasks');
  const users = useUsers();
  const { items: tasks, loading, error, reload } = usePaginatedList<Task>('/tasks');
  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/tasks', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Task) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description ?? '',
      status: item.status,
      priority: item.priority,
      dueDate: toFormIsoDate(item.dueDate, item.dueDateJalali),
      assigneeId: '',
    });
    setError(null);
    setFormOpen(true);
  };

  const buildPayload = () => ({
    title: form.title,
    description: form.description || undefined,
    status: form.status,
    priority: form.priority,
    dueDate: form.dueDate || undefined,
    assigneeId: form.assigneeId || undefined,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await update(editing.id, buildPayload());
      else await create(buildPayload());
      setFormOpen(false);
    } catch { /* saveError */ }
  };

  return (
    <div className="page">
      <PageHeader title="وظایف" actions={actions} createLabel="وظیفه جدید" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      <DataTable
        loading={loading}
        data={tasks}
        columns={[
          { key: 'title', label: 'عنوان' },
          { key: 'priority', label: 'اولویت', render: (item) => t(PRIORITY_LABELS, item.priority) },
          { key: 'status', label: 'وضعیت', render: (item) => t(TASK_STATUS_LABELS, item.status) },
          { key: 'dueDateJalali', label: 'مهلت' },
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
        title={editing ? 'ویرایش وظیفه' : 'وظیفه جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="task-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>وضعیت</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {TASK_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>اولویت</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {TASK_PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>مهلت (شمسی)</label>
              <JalaliDateInput
                value={form.dueDate}
                onChange={(v) => setForm({ ...form, dueDate: v })}
              />
            </div>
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
        message={`آیا از حذف وظیفه «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
