export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface AuthSession {
  accessToken: string;
}

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

let accessToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

async function refreshAccessToken(): Promise<boolean> {
  const response = await fetch(`${BASE}/api/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) {
    accessToken = null;
    return false;
  }
  const body = (await response.json()) as { data?: AuthSession };
  accessToken = body.data?.accessToken ?? null;
  return Boolean(accessToken);
}

export async function api<T>(path: string, options: RequestInit & { retry?: boolean } = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${BASE}/api${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && !options.retry && !path.startsWith('/auth/login') && !path.startsWith('/auth/register') && !path.startsWith('/auth/verify-otp')) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    const refreshed = await refreshPromise;
    if (refreshed) return api<T>(path, { ...options, retry: true });
  }

  const body = (await response.json().catch(() => ({}))) as { message?: string; data?: T };
  if (!response.ok) {
    throw new ApiError(body.message || 'Request failed', response.status);
  }
  return body.data as T;
}

export async function restoreSession<T>(): Promise<T | null> {
  const refreshed = await refreshAccessToken();
  if (!refreshed) return null;
  return api<T>('/auth/me');
}
