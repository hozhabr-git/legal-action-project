import { FormEvent, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Case } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { ActiveFilter } from '../components/ActiveFilter';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { useUsers } from '../hooks/useUsers';
import { isOpenCase } from '../lib/listFilters';
import {
  CASE_STATUS_LABELS,
  CASE_TYPE_LABELS,
  PRIORITY_LABELS,
  ROLE_LABELS,
  optionsFromLabels,
  t,
} from '../lib/labels';

const CASE_TYPE_OPTIONS = optionsFromLabels(CASE_TYPE_LABELS);
const CASE_STATUS_OPTIONS = optionsFromLabels(CASE_STATUS_LABELS);
const CASE_PRIORITY_OPTIONS = optionsFromLabels(PRIORITY_LABELS);

const emptyForm = {
  referenceCode: '',
  title: '',
  type: 'OTHER',
  status: 'OPEN',
  priority: 'MEDIUM',
  description: '',
  courtName: '',
  involvedParties: '',
};

export function CasesPage() {
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter');
  const actions = useModuleActions('cases');
  const users = useUsers();
  const { items: cases, loading, error, reload } = usePaginatedList<Case>('/cases');
  const displayedCases = useMemo(
    () => (filter === 'open' ? cases.filter((item) => isOpenCase(item.status)) : cases),
    [cases, filter],
  );
  const { create, update, remove, postAction, saving, error: saveError, setError } =
    useCrudMutations('/cases', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Case | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Case | null>(null);
  const [reassignTarget, setReassignTarget] = useState<Case | null>(null);
  const [newOwnerId, setNewOwnerId] = useState('');

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, referenceCode: `LGL-${Date.now().toString().slice(-6)}` });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Case) => {
    setEditing(item);
    setForm({
      referenceCode: item.referenceCode,
      title: item.title,
      type: item.type,
      status: item.status,
      priority: item.priority,
      description: item.description ?? '',
      courtName: item.courtName ?? '',
      involvedParties: item.involvedParties ?? '',
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        const { referenceCode: _, ...updateData } = form;
        await update(editing.id, updateData);
      } else {
        await create(form);
      }
      setFormOpen(false);
    } catch {
      /* error shown via saveError */
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await remove(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      /* error shown */
    }
  };

  const handleReassign = async (e: FormEvent) => {
    e.preventDefault();
    if (!reassignTarget || !newOwnerId) return;
    try {
      await postAction(`/cases/${reassignTarget.id}/reassign`, { newOwnerId });
      setReassignTarget(null);
      setNewOwnerId('');
    } catch {
      /* error shown */
    }
  };

  return (
    <div className="page">
      <PageHeader title="پرونده‌ها" actions={actions} createLabel="پرونده جدید" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      {filter === 'open' && <ActiveFilter label="پرونده‌های باز" clearTo="/cases" />}
      <DataTable
        loading={loading}
        data={displayedCases}
        columns={[
          { key: 'referenceCode', label: 'کد مرجع' },
          { key: 'title', label: 'عنوان' },
          { key: 'type', label: 'نوع', render: (item) => t(CASE_TYPE_LABELS, item.type) },
          { key: 'priority', label: 'اولویت', render: (item) => t(PRIORITY_LABELS, item.priority) },
          { key: 'status', label: 'وضعیت', render: (item) => t(CASE_STATUS_LABELS, item.status) },
          {
            key: 'owner',
            label: 'مسئول',
            render: (item) => (item.owner ? `${item.owner.firstName} ${item.owner.lastName}` : '-'),
          },
          { key: 'openedAtJalali', label: 'تاریخ افتتاح' },
          {
            key: 'actions',
            label: 'عملیات',
            render: (item) => (
              <RowActions
                canUpdate={actions.canUpdate}
                canDelete={actions.canDelete}
                canReassign={actions.canReassign}
                onEdit={() => openEdit(item)}
                onDelete={() => setDeleteTarget(item)}
                onReassign={() => { setReassignTarget(item); setNewOwnerId(''); }}
              />
            ),
          },
        ]}
      />

      <Modal
        open={formOpen}
        title={editing ? 'ویرایش پرونده' : 'پرونده جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="case-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="case-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>کد مرجع</label>
            <input value={form.referenceCode} onChange={(e) => setForm({ ...form, referenceCode: e.target.value })} required disabled={!!editing} />
          </div>
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>نوع</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {CASE_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>وضعیت</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {CASE_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>اولویت</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {CASE_PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>نام دادگاه</label>
            <input value={form.courtName} onChange={(e) => setForm({ ...form, courtName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>طرفین</label>
            <input value={form.involvedParties} onChange={(e) => setForm({ ...form, involvedParties: e.target.value })} />
          </div>
          <div className="form-group">
            <label>توضیحات</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف پرونده «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />

      <Modal
        open={!!reassignTarget}
        title="انتقال مالکیت پرونده"
        onClose={() => setReassignTarget(null)}
        size="compact"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setReassignTarget(null)}>انصراف</button>
            <button type="submit" form="reassign-form" className="btn-primary" disabled={saving || !newOwnerId}>
              {saving ? 'در حال انتقال...' : 'انتقال'}
            </button>
          </>
        }
      >
        <form id="reassign-form" onSubmit={handleReassign}>
          <p className="empty-text">پرونده: {reassignTarget?.title}</p>
          <div className="form-group">
            <label>مسئول جدید</label>
            <select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)} required>
              <option value="">انتخاب کنید...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({t(ROLE_LABELS, u.role)})</option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
