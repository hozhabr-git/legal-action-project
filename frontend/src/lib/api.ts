const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message ?? `HTTP ${response.status}`);
    }
    return response.json() as Promise<T>;
  }

  get<T>(path: string) {
    return this.request<T>(path);
  }

  post<T>(path: string, body: unknown) {
    return this.request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  }

  put<T>(path: string, body: unknown) {
    return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' });
  }
}

export const api = new ApiClient();

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions?: string[];
}

export interface PermissionRecord {
  id: string;
  code: string;
  module: string;
  action: string;
  description: string | null;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface DashboardStats {
  stats: {
    totalCases: number;
    openCases: number;
    totalContracts: number;
    activeContracts: number;
    totalNotices: number;
    pendingNotices: number;
    totalTasks: number;
    pendingTasks: number;
    totalDocuments: number;
    overdueCount: number;
    todayCount: number;
    myDeadlinesCount: number;
  };
  upcomingDeadlines: Deadline[];
  overdueDeadlines: Deadline[];
  todayDeadlines: Deadline[];
  myDeadlines: Deadline[];
  recentActivity: ActivityLog[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserListItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  createdAtJalali?: string;
  author?: { firstName: string; lastName: string };
  case?: { referenceCode: string };
}

export interface FinancialRecord {
  id: string;
  title: string;
  amount: number;
  type: string;
  description?: string;
  createdAtJalali?: string;
  createdBy?: { firstName: string; lastName: string };
}

export interface Case {
  id: string;
  referenceCode: string;
  title: string;
  type: string;
  status: string;
  priority: string;
  description?: string;
  courtName?: string;
  involvedParties?: string;
  openedAtJalali?: string;
  owner?: { id?: string; firstName: string; lastName: string };
}

export interface Contract {
  id: string;
  title: string;
  type: string;
  counterparty: string;
  status: string;
  keyTerms?: string;
  effectiveDate?: string;
  expirationDate?: string;
  effectiveDateJalali?: string | null;
  expirationDateJalali?: string;
  owner?: { id?: string; firstName: string; lastName: string };
}

export interface Notice {
  id: string;
  title: string;
  content?: string;
  sender: string;
  status: string;
  type?: string;
  receivedDate?: string;
  responseDeadline?: string;
  receivedDateJalali?: string;
  responseDeadlineJalali?: string;
}

export interface Deadline {
  id: string;
  title: string;
  description?: string;
  entityType: string;
  dueDate?: string;
  dueDateJalali: string;
  isCompleted: boolean;
  assignee?: { id?: string; firstName: string; lastName: string };
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  dueDateJalali?: string;
}

export interface Document {
  id: string;
  title: string;
  fileName: string;
  type: string;
  description?: string;
  mimeType?: string;
  filePath?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  details?: string;
  createdAtJalali?: string;
  user?: { firstName: string; lastName: string };
}
