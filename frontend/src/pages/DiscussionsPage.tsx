import { FormEvent, useState } from 'react';
import { Discussion } from '../lib/api';
import { PageHeader } from '../components/PageHeader';
import { RowActions } from '../components/RowActions';
import { Modal, ConfirmDialog } from '../components/Modal';
import { useModuleActions } from '../lib/modulePermissions';
import { usePaginatedList, useCrudMutations } from '../hooks/useCrud';

const emptyForm = { title: '', content: '' };

export function DiscussionsPage() {
  const actions = useModuleActions('discussions');
  const { items, loading, error, reload } = usePaginatedList<Discussion>('/discussions');
  const { create, update, remove, saving, error: saveError, setError } = useCrudMutations('/discussions', reload);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Discussion | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Discussion | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: Discussion) => {
    setEditing(item);
    setForm({ title: item.title, content: item.content });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) await update(editing.id, form);
      else await create(form);
      setFormOpen(false);
    } catch { /* saveError */ }
  };

  return (
    <div className="page">
      <PageHeader title="گفتگوها" actions={actions} createLabel="گفتگوی جدید" onCreate={openCreate} />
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
                  {item.author ? `${item.author.firstName} ${item.author.lastName}` : '—'}
                  {item.createdAtJalali ? ` · ${item.createdAtJalali}` : ''}
                </p>
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{item.content.slice(0, 120)}{item.content.length > 120 ? '...' : ''}</p>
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
        title={editing ? 'ویرایش گفتگو' : 'گفتگوی جدید'}
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>انصراف</button>
            <button type="submit" form="discussion-form" className="btn-primary" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <form id="discussion-form" onSubmit={handleSubmit}>
          {saveError && <p className="error-message">{saveError}</p>}
          <div className="form-group">
            <label>عنوان</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>متن</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={5} required />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`آیا از حذف گفتگو «${deleteTarget?.title}» مطمئن هستید؟`}
        onConfirm={async () => { if (deleteTarget) { await remove(deleteTarget.id); setDeleteTarget(null); } }}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
    </div>
  );
}
