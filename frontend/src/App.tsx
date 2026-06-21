import { ComponentType } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CasesPage } from './pages/CasesPage';
import { ContractsPage } from './pages/ContractsPage';
import { NoticesPage } from './pages/NoticesPage';
import { DeadlinesPage } from './pages/DeadlinesPage';
import { TasksPage } from './pages/TasksPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { DiscussionsPage } from './pages/DiscussionsPage';
import { FinancialRecordsPage } from './pages/FinancialRecordsPage';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { AccessControlPage } from './pages/AccessControlPage';
import { ROUTE_PERMISSIONS } from './lib/permissions';

const PAGE_MAP: Record<string, ComponentType> = {
  '/': DashboardPage,
  '/cases': CasesPage,
  '/contracts': ContractsPage,
  '/notices': NoticesPage,
  '/deadlines': DeadlinesPage,
  '/tasks': TasksPage,
  '/documents': DocumentsPage,
  '/discussions': DiscussionsPage,
  '/financial-records': FinancialRecordsPage,
  '/activity-logs': ActivityLogsPage,
  '/access-control': AccessControlPage,
};

function ProtectedRoute({
  children,
  requiredPermissions,
}: {
  children: React.ReactNode;
  requiredPermissions: string[];
}) {
  const { isAuthenticated, hasAnyPermission, isLoadingPermissions } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (isLoadingPermissions) {
    return (
      <Layout>
        <div className="page">
          <p className="empty-text">در حال بررسی دسترسی...</p>
        </div>
      </Layout>
    );
  }

  if (!hasAnyPermission(requiredPermissions)) {
    return (
      <Layout>
        <div className="page">
          <p className="error-message">شما دسترسی لازم برای مشاهده این بخش را ندارید.</p>
        </div>
      </Layout>
    );
  }

  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {ROUTE_PERMISSIONS.map((route) => {
        const Page = PAGE_MAP[route.path] ?? DashboardPage;
        return (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute requiredPermissions={route.permissions}>
                <Page />
              </ProtectedRoute>
            }
          />
        );
      })}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
