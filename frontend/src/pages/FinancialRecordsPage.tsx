import { FormEvent, useState } from 'react';
import { FinancialRecord } from '../lib/api';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { FINANCIAL_TYPE_LABELS, optionsFromLabels, t } from '../lib/labels';

const FINANCIAL_TYPE_OPTIONS = optionsFromLabels(FINANCIAL_TYPE_LABELS);

const formatAmount = (n: number) => n.toLocaleString('fa-IR') + ' ریال';

const emptyForm = {
  title: '',
  amount: '',
  type: 'EXPENSE',
  description: '',
};

export function FinancialRecordsPage() {
  const actions = useModuleActions('financial_records');
  const { items, loading, error, reload } = usePaginatedList<FinancialRecord>('/financial-records');
  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/financial-records', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<FinancialRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<FinancialRecord | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: FinancialRecord) => {
    setEditing(item);
    setForm({
      title: item.title,
      amount: String(item.amount),
      type: item.type,
      description: item.description ?? '',
    });
    setError(null);
    setFormOpen(true);
  };

  const buildPayload = () => ({
    title: form.title,
    amount: parseInt(form.amount, 10),
    type: form.type,
    description: form.description || undefined,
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
      <PageHeader title="سوابق مالی" actions={actions} createLabel="ثبت سابقه مالی" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      {loading ? (
        <div className="loading">در حال بارگذاری...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">موردی یافت نشد</div>
      ) : (
        <div className="card-list">
          {items.map((item) => (
            <div key={item.id} className="card card-row">
              <div>
                <strong>{item.title}</strong>
                <p className="empty-text">
                  {t(FINANCIAL_TYPE_LABELS, item.type)} · {formatAmount(item.amount)}
                  {item.createdAtJalali ? ` · ${item.createdAtJalali}` : ''}
                </p>
                {item.description && <p style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>{item.description}</p>}
              </div>
              <RowActions
                canUpdate={actions.canUpdate}
                canDelete={actions.canDelete}
                onEdit={() => openEdit(item)}
                onDelete={() => setDeleteTarget(item)}
              />
            </div>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        title={editing ? 'ویرایش سابقه مالی' : 'ثبت سابقه مالی'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="financial-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="financial-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>مبلغ (ریال)</label>
              <input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>نوع</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {FINANCIAL_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>توضیحات</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
