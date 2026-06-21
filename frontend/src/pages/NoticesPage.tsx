import { FormEvent, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Notice } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { ActiveFilter } from '../components/ActiveFilter';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { JalaliDateInput } from '../components/JalaliDateInput';
import { toFormIsoDate, todayIso } from '../lib/jalali';
import { isPendingNotice } from '../lib/listFilters';
import {
  NOTICE_STATUS_LABELS,
  NOTICE_TYPE_LABELS,
  optionsFromLabels,
  t,
} from '../lib/labels';

const NOTICE_TYPE_OPTIONS = optionsFromLabels(NOTICE_TYPE_LABELS);
const NOTICE_STATUS_OPTIONS = optionsFromLabels(NOTICE_STATUS_LABELS);

const emptyForm = {
  title: '',
  content: '',
  sender: '',
  receivedDate: todayIso(),
  responseDeadline: '',
  type: 'INTERNAL',
  status: 'RECEIVED',
};

export function NoticesPage() {
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter');
  const actions = useModuleActions('notices');
  const { items: notices, loading, error, reload } = usePaginatedList<Notice>('/notices');
  const displayedNotices = useMemo(
    () => (filter === 'pending' ? notices.filter((item) => isPendingNotice(item.status)) : notices),
    [notices, filter],
  );
  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/notices', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Notice | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, receivedDate: todayIso() });
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Notice) => {
    setEditing(item);
    setForm({
      title: item.title,
      content: item.content ?? '',
      sender: item.sender,
      receivedDate: toFormIsoDate(item.receivedDate, item.receivedDateJalali),
      responseDeadline: toFormIsoDate(item.responseDeadline, item.responseDeadlineJalali),
      type: item.type ?? 'INTERNAL',
      status: item.status,
    });
    setError(null);
    setFormOpen(true);
  };

  const buildPayload = () => ({
    title: form.title,
    content: form.content,
    sender: form.sender,
    receivedDate: form.receivedDate,
    responseDeadline: form.responseDeadline || undefined,
    type: form.type,
    status: form.status,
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
      <PageHeader title="ابلاغیه‌ها" actions={actions} createLabel="ابلاغیه جدید" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      {filter === 'pending' && <ActiveFilter label="ابلاغیه‌های در انتظار" clearTo="/notices" />}
      <DataTable
        loading={loading}
        data={displayedNotices}
        columns={[
          { key: 'title', label: 'عنوان' },
          { key: 'sender', label: 'فرستنده' },
          { key: 'receivedDateJalali', label: 'تاریخ دریافت' },
          { key: 'responseDeadlineJalali', label: 'مهلت پاسخ' },
          { key: 'status', label: 'وضعیت', render: (item) => t(NOTICE_STATUS_LABELS, item.status) },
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
        title={editing ? 'ویرایش ابلاغیه' : 'ابلاغیه جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="notice-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="notice-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>فرستنده</label>
            <input value={form.sender} onChange={(e) => setForm({ ...form, sender: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>تاریخ دریافت (شمسی)</label>
              <JalaliDateInput
                value={form.receivedDate}
                onChange={(v) => setForm({ ...form, receivedDate: v })}
                required
              />
            </div>
            <div className="form-group">
              <label>مهلت پاسخ (شمسی)</label>
              <JalaliDateInput
                value={form.responseDeadline}
                onChange={(v) => setForm({ ...form, responseDeadline: v })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>نوع</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {NOTICE_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>وضعیت</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {NOTICE_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>متن</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={4} required />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف ابلاغیه «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
