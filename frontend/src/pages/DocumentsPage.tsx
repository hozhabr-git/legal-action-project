import { FormEvent, useState } from 'react';
import { Document } from '../lib/api';
import { DataTable } from '../components/DataTable';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';
import { DOCUMENT_TYPE_LABELS, optionsFromLabels, t } from '../lib/labels';

const DOC_TYPE_OPTIONS = optionsFromLabels(DOCUMENT_TYPE_LABELS);

const emptyForm = {
  title: '',
  description: '',
  fileName: '',
  type: 'OTHER',
};

export function DocumentsPage() {
  const actions = useModuleActions('documents');
  const { items: documents, loading, error, reload } = usePaginatedList<Document>('/documents');
  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/documents', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Document | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Document | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Document) => {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description ?? '',
      fileName: item.fileName,
      type: item.type,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await update(editing.id, {
          title: form.title,
          description: form.description || undefined,
          type: form.type,
        });
      } else {
        const safeName = form.fileName || `${form.title.replace(/\s+/g, '-')}.pdf`;
        await create({
          title: form.title,
          description: form.description || undefined,
          fileName: safeName,
          filePath: `/uploads/${Date.now()}-${safeName}`,
          mimeType: 'application/pdf',
          type: form.type,
        });
      }
      setFormOpen(false);
    } catch { /* saveError */ }
  };

  return (
    <div className="page">
      <PageHeader title="اسناد" actions={actions} createLabel="بارگذاری سند" onCreate={openCreate} />
      {error && <p className="error-message">{error}</p>}
      <DataTable
        loading={loading}
        data={documents}
        columns={[
          { key: 'title', label: 'عنوان' },
          { key: 'fileName', label: 'نام فایل' },
          { key: 'type', label: 'نوع', render: (item) => t(DOCUMENT_TYPE_LABELS, item.type) },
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
        title={editing ? 'ویرایش سند' : 'بارگذاری سند'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="doc-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="doc-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          {!editing && (
            <div className="form-group">
              <label>نام فایل</label>
              <input value={form.fileName} onChange={(e) => setForm({ ...form, fileName: e.target.value })} placeholder="example.pdf" />
            </div>
          )}
          <div className="form-group">
            <label>نوع</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {DOC_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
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
        message={`آیا از حذف سند «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
