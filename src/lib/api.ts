// API service layer — real calls to existing MongoDB/Mongoose backend
// Set VITE_API_URL in .env (e.g. https://api.example.com/api)

import type { User, ClassSession, Assignment, Feedback, DashboardStats } from './types';
import { toast } from '@/hooks/use-toast';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

// ─── Auth-event bus (components subscribe to force-logout on 401) ───────────
type AuthEventHandler = () => void;
const authEventHandlers: AuthEventHandler[] = [];
export function onAuthExpired(handler: AuthEventHandler) {
  authEventHandlers.push(handler);
  return () => {
    const idx = authEventHandlers.indexOf(handler);
    if (idx > -1) authEventHandlers.splice(idx, 1);
  };
}
function emitAuthExpired() {
  authEventHandlers.forEach(h => h());
}

// ─── Token helpers ──────────────────────────────────────────────────────────
export function getAccessToken(): string | null {
  return localStorage.getItem('auth_token');
}
export function getRefreshToken(): string | null {
  return localStorage.getItem('refresh_token');
}
export function setTokens(access: string, refresh?: string) {
  localStorage.setItem('auth_token', access);
  if (refresh) localStorage.setItem('refresh_token', refresh);
}
export function clearTokens() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('auth_user');
}

// ─── Refresh-token mutex ────────────────────────────────────────────────────
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const rt = getRefreshToken();
  if (!rt) return null;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.token) {
      setTokens(data.token, data.refreshToken || rt);
      return data.token;
    }
    return null;
  } catch {
    return null;
  }
}

async function ensureFreshToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = refreshAccessToken().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

// ─── API error class ────────────────────────────────────────────────────────
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// ─── Core request function with interceptors ────────────────────────────────
interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  silent?: boolean;
  skipAuth?: boolean;
  retryOnUnauth?: boolean;
}

async function request<T>(endpoint: string, opts: RequestOptions = {}): Promise<T> {
  const { body, silent = false, skipAuth = false, retryOnUnauth = true, ...fetchOpts } = opts;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOpts.headers as Record<string, string> || {}),
  };
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const config: RequestInit = {
    ...fetchOpts,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, config);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    if (!silent) {
      toast({ title: 'Connection Error', description: 'Unable to reach the server. Check your internet connection.', variant: 'destructive' });
    }
    throw new ApiError(msg, 0, 'NETWORK_ERROR');
  }

  if (res.status === 401 && retryOnUnauth && !skipAuth) {
    const newToken = await ensureFreshToken();
    if (newToken) {
      return request<T>(endpoint, { ...opts, retryOnUnauth: false });
    }
    clearTokens();
    emitAuthExpired();
    if (!silent) {
      toast({ title: 'Session Expired', description: 'Please sign in again.', variant: 'destructive' });
    }
    throw new ApiError('Session expired', 401, 'AUTH_EXPIRED');
  }

  let data: any;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null);
  } else {
    data = await res.text().catch(() => null);
  }

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    if (!silent) {
      toast({ title: 'Error', description: message, variant: 'destructive' });
    }
    throw new ApiError(message, res.status, data?.code);
  }
  return data as T;
}

// ─── Convenience wrappers ───────────────────────────────────────────────────
function get<T>(endpoint: string, opts?: RequestOptions) {
  return request<T>(endpoint, { method: 'GET', ...opts });
}
function post<T>(endpoint: string, body?: unknown, opts?: RequestOptions) {
  return request<T>(endpoint, { method: 'POST', body, ...opts });
}
function put<T>(endpoint: string, body?: unknown, opts?: RequestOptions) {
  return request<T>(endpoint, { method: 'PUT', body, ...opts });
}

// ─── Auth endpoints ─────────────────────────────────────────────────────────
export const authApi = {
  sendOtp: (email: string) =>
    post<{ success: boolean; message?: string }>('/auth/send-otp', { email }, { skipAuth: true, silent: true }),
  verifyOtp: (email: string, otp: string) =>
    post<{ token: string; refreshToken?: string; user: User }>('/auth/verify-otp', { email, otp }, { skipAuth: true, silent: true }),
  refreshToken: (refreshToken: string) =>
    post<{ token: string; refreshToken?: string }>('/auth/refresh', { refreshToken }, { skipAuth: true, silent: true }),
  getMe: () =>
    get<User>('/auth/me', { silent: true }),
};

// ─── Class endpoints ────────────────────────────────────────────────────────
export const classApi = {
  getByInstructor: (instructorId: string) =>
    get<ClassSession[]>(`/classes?instructor=${instructorId}`),
  getByStudent: (studentId: string) =>
    get<ClassSession[]>(`/classes/student/${studentId}`),
  getById: (id: string) =>
    get<ClassSession>(`/classes/${id}`),
  create: (data: Partial<ClassSession>) =>
    post<ClassSession>('/classes', data),
  update: (id: string, data: Partial<ClassSession>) =>
    put<ClassSession>(`/classes/${id}`, data),
  uploadRecording: (id: string, recordingUrl: string) =>
    post<ClassSession>(`/classes/${id}/recording`, { recordingUrl }),
};

// ─── Assignment endpoints ───────────────────────────────────────────────────
export const assignmentApi = {
  getByClass: (classId: string) =>
    get<Assignment[]>(`/assignments?classId=${classId}`),
  getByStudent: (studentId: string) =>
    get<Assignment[]>(`/assignments/student/${studentId}`),
  getByInstructor: (instructorId: string) =>
    get<Assignment[]>(`/assignments/instructor/${instructorId}`),
  getById: (id: string) =>
    get<Assignment>(`/assignments/${id}`),
  create: (data: Partial<Assignment>) =>
    post<Assignment>('/assignments', data),
  submit: (id: string, submission: { studentId: string; fileUrl: string }) =>
    post<Assignment>(`/assignments/${id}/submit`, submission),
  updateStatus: (id: string, currentAssignmentStatus: string) =>
    put<Assignment>(`/assignments/${id}/status`, { currentAssignmentStatus }),
};

// ─── Feedback endpoints ─────────────────────────────────────────────────────
export const feedbackApi = {
  getByClass: (classId: string) =>
    get<Feedback[]>(`/feedback?classId=${classId}`),
  getByStudent: (studentId: string) =>
    get<Feedback[]>(`/feedback/student/${studentId}`),
  create: (data: Partial<Feedback>) =>
    post<Feedback>('/feedback', data),
};

// ─── User endpoints ─────────────────────────────────────────────────────────
export const userApi = {
  getById: (id: string) =>
    get<User>(`/users/${id}`),
  getStudentsByInstructor: (instructorId: string) =>
    get<User[]>(`/users?instructorId=${instructorId}&category=Student`),
  getInstructorForStudent: (studentId: string) =>
    get<User[]>(`/users/instructors/${studentId}`),
  update: (id: string, data: Partial<User>) =>
    put<User>(`/users/${id}`, data),
};

// ─── Dashboard endpoint ─────────────────────────────────────────────────────
export const dashboardApi = {
  getStudentStats: (studentId: string) =>
    get<DashboardStats>(`/dashboard/student/${studentId}`),
};
