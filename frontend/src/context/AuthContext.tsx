import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { api, AuthResponse, User } from '../lib/api';

interface AuthContextType {
  user: User | null;
  permissions: string[];
  isAuthenticated: boolean;
  isLoadingPermissions: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function loadStoredUser(): User | null {
  const stored = localStorage.getItem('user');
  return stored ? (JSON.parse(stored) as User) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadStoredUser);
  const [permissions, setPermissions] = useState<string[]>(() => loadStoredUser()?.permissions ?? []);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);

  const refreshPermissions = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setIsLoadingPermissions(true);
    try {
      const res = await api.get<{ permissions: string[] }>('/permissions/me');
      setPermissions(res.permissions);

      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, permissions: res.permissions };
        localStorage.setItem('user', JSON.stringify(updated));
        return updated;
      });
    } finally {
      setIsLoadingPermissions(false);
    }
  }, []);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      void refreshPermissions();
    }
  }, [refreshPermissions]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    localStorage.setItem('token', response.accessToken);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
    setPermissions(response.user.permissions ?? []);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setPermissions([]);
  }, []);

  const hasPermission = useCallback(
    (permission: string) => permissions.includes(permission),
    [permissions],
  );

  const hasAnyPermission = useCallback(
    (required: string[]) => required.some((p) => permissions.includes(p)),
    [permissions],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        isAuthenticated: !!user,
        isLoadingPermissions,
        login,
        logout,
        hasPermission,
        hasAnyPermission,
        refreshPermissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
