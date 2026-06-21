import { ReactNode } from 'react';

interface DataTableProps<T> {
  columns: { key: keyof T | string; label: string; render?: (item: T) => ReactNode }[];
  data: T[];
  loading?: boolean;
}

export function DataTable<T extends { id: string }>({ columns, data, loading }: DataTableProps<T>) {
  if (loading) {
    return <div className="loading">در حال بارگذاری...</div>;
  }

  if (data.length === 0) {
    return <div className="empty-state">موردی یافت نشد</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={String(col.key)}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              {columns.map((col) => (
                <td key={String(col.key)}>
                  {col.render
                    ? col.render(item)
                    : String((item as Record<string, unknown>)[col.key as string] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
