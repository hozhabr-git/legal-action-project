import { FormEvent, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Contract } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { ActiveFilter } from '../components/ActiveFilter';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { useUsers } from '../hooks/useUsers';
import { JalaliDateInput } from '../components/JalaliDateInput';
import { toFormIsoDate } from '../lib/jalali';
import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  optionsFromLabels,
  t,
} from '../lib/labels';

const CONTRACT_TYPE_OPTIONS = optionsFromLabels(CONTRACT_TYPE_LABELS);
const CONTRACT_STATUS_OPTIONS = optionsFromLabels(CONTRACT_STATUS_LABELS);

const emptyForm = {
  title: '',
  type: 'OTHER',
  counterparty: '',
  status: 'DRAFT',
  keyTerms: '',
  effectiveDate: '',
  expirationDate: '',
};

export function ContractsPage() {
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get('status');
  const actions = useModuleActions('contracts');
  const users = useUsers();
  const { items: contracts, loading, error, reload } = usePaginatedList<Contract>('/contracts');
  const displayedContracts = useMemo(
    () => (statusFilter ? contracts.filter((item) => item.status === statusFilter) : contracts),
    [contracts, statusFilter],
  );
  const { create, update, remove, postAction, saving, error: saveError, setError } =
    useCrudMutations('/contracts', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contract | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Contract | null>(null);
  const [reassignTarget, setReassignTarget] = useState<Contract | null>(null);
  const [newOwnerId, setNewOwnerId] = useState('');

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Contract) => {
    setEditing(item);
    setForm({
      title: item.title,
      type: item.type,
      counterparty: item.counterparty,
      status: item.status,
      keyTerms: item.keyTerms ?? '',
      effectiveDate: toFormIsoDate(item.effectiveDate, item.effectiveDateJalali),
      expirationDate: toFormIsoDate(item.expirationDate, item.expirationDateJalali),
    });
    setError(null);
    setFormOpen(true);
  };

  const buildPayload = () => ({
    title: form.title,
    type: form.type,
    counterparty: form.counterparty,
    status: form.status,
    keyTerms: form.keyTerms || undefined,
    effectiveDate: form.effectiveDate || undefined,
    expirationDate: form.expirationDate || undefined,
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
      <PageHeader title="قراردادها" actions={actions} createLabel="قرارداد جدید" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      {statusFilter === 'ACTIVE' && <ActiveFilter label="قراردادهای فعال" clearTo="/contracts" />}
      <DataTable
        loading={loading}
        data={displayedContracts}
        columns={[
          { key: 'title', label: 'عنوان' },
          { key: 'type', label: 'نوع', render: (item) => t(CONTRACT_TYPE_LABELS, item.type) },
          { key: 'counterparty', label: 'طرف مقابل' },
          { key: 'status', label: 'وضعیت', render: (item) => t(CONTRACT_STATUS_LABELS, item.status) },
          {
            key: 'owner',
            label: 'مسئول',
            render: (item) => (item.owner ? `${item.owner.firstName} ${item.owner.lastName}` : '-'),
          },
          { key: 'expirationDateJalali', label: 'تاریخ انقضا' },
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
        title={editing ? 'ویرایش قرارداد' : 'قرارداد جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="contract-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="contract-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>طرف مقابل</label>
            <input value={form.counterparty} onChange={(e) => setForm({ ...form, counterparty: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>نوع</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {CONTRACT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>وضعیت</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {CONTRACT_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>تاریخ اجرا (شمسی)</label>
              <JalaliDateInput
                value={form.effectiveDate}
                onChange={(v) => setForm({ ...form, effectiveDate: v })}
              />
            </div>
            <div className="form-group">
              <label>تاریخ انقضا (شمسی)</label>
              <JalaliDateInput
                value={form.expirationDate}
                onChange={(v) => setForm({ ...form, expirationDate: v })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>شرایط کلیدی</label>
            <textarea value={form.keyTerms} onChange={(e) => setForm({ ...form, keyTerms: e.target.value })} rows={3} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف قرارداد «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />

      <Modal
        open={!!reassignTarget}
        title="انتقال مالکیت قرارداد"
        onClose={() => setReassignTarget(null)}
        size="compact"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setReassignTarget(null)}>انصراف</button>
            <button type="submit" form="contract-reassign" className="btn-primary" disabled={saving || !newOwnerId}>
              {saving ? 'در حال انتقال...' : 'انتقال'}
            </button>
          </>
        }
      >
        <form id="contract-reassign" onSubmit={async (e) => {
          e.preventDefault();
          if (reassignTarget && newOwnerId) {
            await postAction(`/contracts/${reassignTarget.id}/reassign`, { newOwnerId });
            setReassignTarget(null);
          }
        }}>
          <div className="form-group">
            <label>مسئول جدید</label>
            <select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)} required>
              <option value="">انتخاب کنید...</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
