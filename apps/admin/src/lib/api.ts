const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

import { canOpen } from './access';

export const STAFF_SESSION_EVENT = 'staff-session-changed';
let epoch = 0;
let refreshing: Promise<string | null> | null = null;

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  branchId?: string | null;
}

interface LoginResponse {
  data?: {
    accessToken?: string;
    user?: AdminUser;
  };
  error?: { message?: string };
  message?: string;
}

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem('admin_access_token');
}

export function setAdminToken(token: string): void {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem('admin_access_token', token);
  }
}

export function clearAdminToken(): void {
  epoch++;
  refreshing = null;
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem('admin_access_token');
  }
}

function notifyOtherTabs() {
  try {
    window.localStorage.setItem(STAFF_SESSION_EVENT, crypto.randomUUID());
  } catch {
    // Visibility changes still trigger a server check when storage is blocked.
  }
}

function extractErrorMessage(data: LoginResponse, fallback: string) {
  return data.error?.message || data.message || fallback;
}

async function revokeUnauthorizedSession(accessToken?: string) {
  if (!accessToken) return;

  await boundedFetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => undefined);
}

async function boundedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const timeout = AbortSignal.timeout(15_000);
  return fetch(url, {
    ...options,
    cache: 'no-store',
    signal: options.signal
      ? AbortSignal.any([options.signal, timeout])
      : timeout,
  });
}

export async function adminLogin(email: string, password: string) {
  const response = await boundedFetch(`${API_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await response.json().catch(() => ({}))) as LoginResponse;

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, 'Unable to sign in'));
  }

  const accessToken = data.data?.accessToken;
  const user = data.data?.user;
  if (!accessToken || !user) {
    throw new Error('The authentication response is incomplete');
  }

  clearAdminToken();
  notifyOtherTabs();
  if (!canOpen('/', user.role)) {
    await revokeUnauthorizedSession(accessToken);
    throw new Error('This account does not have admin portal access');
  }

  setAdminToken(accessToken);
  return user;
}

function refreshAdminToken(): Promise<string | null> {
  if (!refreshing) {
    const current = epoch;
    refreshing = requestRefresh(current).finally(() => {
      if (current === epoch) refreshing = null;
    });
  }
  return refreshing;
}

async function requestRefresh(current: number): Promise<string | null> {
  const response = await boundedFetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) return null;

  const data = (await response.json()) as LoginResponse;
  const accessToken = data.data?.accessToken;
  if (!accessToken || current !== epoch) return null;

  setAdminToken(accessToken);
  return accessToken;
}

function redirectToLogin() {
  if (typeof window === 'undefined' || window.location.pathname === '/login') {
    return;
  }

  const loginUrl = new URL('/login', window.location.origin);
  loginUrl.searchParams.set(
    'redirect_url',
    `${window.location.pathname}${window.location.search}`
  );
  window.location.replace(loginUrl);
}

export async function adminLogout() {
  const token = getAdminToken();
  clearAdminToken();
  notifyOtherTabs();
  try {
    if (token) {
      const response = await boundedFetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Sesi belum dicabut.');
    }
  } finally {
    clearAdminToken();
  }
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const current = epoch;
  function assertCurrent() {
    if (epoch !== current)
      throw new Error('Sesi telah berubah. Muat ulang halaman.');
  }
  let token = getAdminToken() || (await refreshAdminToken());
  assertCurrent();
  if (!token) {
    redirectToLogin();
    throw new Error('Authentication required');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
    Authorization: `Bearer ${token}`,
  };

  let response = await boundedFetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  assertCurrent();
  if (response.status === 401) {
    const latest = getAdminToken();
    token = latest && latest !== token ? latest : await refreshAdminToken();
    assertCurrent();
    if (!token) {
      clearAdminToken();
      redirectToLogin();
      throw new Error('Your session has expired');
    }

    headers.Authorization = `Bearer ${token}`;
    response = await boundedFetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: 'include',
      headers,
    });
  }

  assertCurrent();
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as LoginResponse;
    throw new Error(
      extractErrorMessage(data, `Request failed with status ${response.status}`)
    );
  }

  const data = (await response.json()) as T;
  assertCurrent();
  return data;
}
