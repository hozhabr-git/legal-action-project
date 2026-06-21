import { Link } from 'react-router-dom';

interface ActiveFilterProps {
  label: string;
  clearTo: string;
}

export function ActiveFilter({ label, clearTo }: ActiveFilterProps) {
  return (
    <div className="active-filter">
      <span>نمایش: {label}</span>
      <Link to={clearTo}>نمایش همه</Link>
    </div>
  );
}
