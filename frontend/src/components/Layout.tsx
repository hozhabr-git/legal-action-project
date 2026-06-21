import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTE_PERMISSIONS } from '../lib/permissions';
import { ROLE_LABELS, t } from '../lib/labels';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout, hasAnyPermission, isLoadingPermissions } = useAuth();
  const location = useLocation();

  const visibleNavItems = ROUTE_PERMISSIONS.filter((item) =>
    hasAnyPermission(item.permissions),
  );

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>LegalActions</h1>
          <span className="subtitle">مدیریت پرونده حقوقی</span>
        </div>
        <nav className="sidebar-nav">
          {isLoadingPermissions && visibleNavItems.length === 0 ? (
            <span className="empty-text" style={{ padding: '0.5rem 1rem' }}>در حال بارگذاری...</span>
          ) : (
            visibleNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))
          )}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.firstName} {user?.lastName}</span>
            <span className="user-role">{user?.role ? t(ROLE_LABELS, user.role) : ''}</span>
          </div>
          <button type="button" className="btn-logout" onClick={logout}>
            خروج
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
