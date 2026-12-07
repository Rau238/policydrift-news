'use client';

import { toast } from 'sonner';

/**
 * Shared API client for the Admin Next.js frontend.
 *
 * Authentication relies on the `pd_admin` httpOnly cookie set by `/api/admin/auth`,
 * so every request must include `credentials: 'include'`.
 * An optional in-memory token is also supported for Bearer-based calls without
 * ever persisting secrets to localStorage.
 */

let inMemoryToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

const isDebugAuth = (): boolean =>
  process.env.NEXT_PUBLIC_DEBUG_AUTH === 'true';

async function attemptTokenRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch('/api/admin/auth/refresh', {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) return false;
      const data = (await res.json().catch(() => null)) as { token?: string } | null;
      if (data?.token) {
        inMemoryToken = data.token;
      }
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function redirectToLogin(): void {
  inMemoryToken = null;
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  _retried = false
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const url =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;

  if (isDebugAuth()) {
    console.debug('[admin-auth] request', {
      method: init.method ?? 'GET',
      url,
      hasAuthorization: headers.has('Authorization'),
      credentials: init.credentials ?? 'include',
    });
  }

  const response = await fetch(input, {
    ...init,
    headers,
    credentials: init.credentials ?? 'include',
  });

  if (response.status >= 400) {
    let errorCode: string | undefined;
    let errorMessage: string | undefined;

    try {
      const body = (await response.clone().json()) as {
        error?: { code?: string; message?: string } | string;
        message?: string;
      };
      if (body?.error && typeof body.error === 'object') {
        errorCode = body.error.code;
        errorMessage = body.error.message;
      } else if (typeof body?.error === 'string') {
        errorMessage = body.error;
      } else if (body?.message) {
        errorMessage = body.message;
      }
    } catch {
      // Non-JSON error response
    }

    const isAuthEndpoint = url.startsWith('/api/admin/auth');

    if (response.status === 401) {
      if (isDebugAuth()) {
        console.warn('[admin-auth] 401 Unauthorized', { url, errorCode });
      }

      if (errorCode === 'token_expired' && !_retried && !isAuthEndpoint) {
        const refreshed = await attemptTokenRefresh();
        if (refreshed) {
          return apiFetch(input, init, true);
        }
      }

      if (!isAuthEndpoint) {
        if (errorCode) {
          toast.error(`${errorCode}: ${errorMessage || 'Unauthorized'}`);
        }
        redirectToLogin();
      }
      return response;
    }

    if (response.status === 403 && errorCode === 'insufficient_role') {
      toast.error("You don't have permission");
      return response;
    }

    if (errorCode) {
      toast.error(`${errorCode}: ${errorMessage || 'Request failed'}`);
    }
  }

  return response;
}
