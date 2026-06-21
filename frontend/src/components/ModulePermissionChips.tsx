import { ModuleActions, ACTION_LABELS } from '../lib/modulePermissions';

interface ModulePermissionChipsProps {
  actions: ModuleActions;
}

export function ModulePermissionChips({ actions }: ModulePermissionChipsProps) {
  const chips = (
    Object.entries(ACTION_LABELS) as [keyof typeof ACTION_LABELS, string][]
  )
    .filter(([key]) => actions[key])
    .map(([, label]) => label);

  if (chips.length === 0) {
    return <span className="permission-chip readonly">فقط مشاهده</span>;
  }

  return (
    <div className="permission-chips">
      {chips.map((label) => (
        <span key={label} className="permission-chip">{label}</span>
      ))}
    </div>
  );
}
