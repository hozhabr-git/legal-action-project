interface RowActionsProps {
  canUpdate: boolean;
  canDelete: boolean;
  canReassign?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onReassign?: () => void;
}

export function RowActions({
  canUpdate,
  canDelete,
  canReassign = false,
  onEdit,
  onDelete,
  onReassign,
}: RowActionsProps) {
  if (!canUpdate && !canDelete && !canReassign) {
    return <span className="text-muted">—</span>;
  }

  return (
    <div className="row-actions">
      {canUpdate && (
        <button type="button" className="btn-link" onClick={onEdit}>
          ویرایش
        </button>
      )}
      {canReassign && (
        <button type="button" className="btn-link" onClick={onReassign}>
          انتقال
        </button>
      )}
      {canDelete && (
        <button type="button" className="btn-link danger" onClick={onDelete}>
          حذف
        </button>
      )}
    </div>
  );
}
