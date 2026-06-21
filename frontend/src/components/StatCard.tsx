import { Link } from 'react-router-dom';

interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  color?: string;
  to?: string;
}

export function StatCard({ title, value, icon, color = 'blue', to }: StatCardProps) {
  const card = (
    <div className={`stat-card stat-card--${color}${to ? ' stat-card--clickable' : ''}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <span className="stat-value">{value.toLocaleString('fa-IR')}</span>
        <span className="stat-title">{title}</span>
      </div>
    </div>
  );

  if (!to) return card;

  return (
    <Link to={to} className="stat-card-link">
      {card}
    </Link>
  );
}
