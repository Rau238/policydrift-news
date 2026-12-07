'use client';

import { toast } from 'sonner';

export type AuthErrorCode =
  | 'no_token'
  | 'invalid_token_format'
  | 'token_expired'
  | 'invalid_token'
  | 'insufficient_role';

export interface ApiErrorEnvelope {
  error?:
    | {
        code?: string;
        message?: string;
        details?: unknown;
      }
    | string;
  message?: string;
}

export function extractErrorCode(payload: ApiErrorEnvelope | null | undefined): string | undefined {
  if (!payload) return undefined;
  if (typeof payload.error === 'object' && payload.error !== null) {
    return payload.error.code;
  }
  if (typeof payload.error === 'string') {
    return payload.error;
  }
  return undefined;
}

export async function handleAdminAuthError(
  res: Response,
  options?: { onTokenExpired?: () => Promise<boolean> | boolean }
): Promise<boolean> {
  if (res.status !== 401 && res.status !== 403) return false;

  const payload = (await res.clone().json().catch(() => null)) as ApiErrorEnvelope | null;
  const code = extractErrorCode(payload);

  if (code === 'token_expired') {
    if (options?.onTokenExpired) {
      const refreshed = await options.onTokenExpired();
      if (refreshed) return true;
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/login?reason=expired';
    }
    return true;
  }

  if (code === 'insufficient_role' || res.status === 403) {
    toast.error('Access denied');
    return true;
  }

  if (code === 'no_token' || code === 'invalid_token' || code === 'invalid_token_format' || res.status === 401) {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return true;
  }

  return false;
}

export async function adminFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(input, {
      credentials: 'include',
      ...init,
    });
  } catch (err) {
    toast.error('Network error. Check your connection.');
    return new Response(
      JSON.stringify({
        success: false,
        error: { code: 'network_error', message: 'Network error. Check your connection.' },
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (res.status >= 500) {
    const payload = (await res.clone().json().catch(() => null)) as
      | (ApiErrorEnvelope & { meta?: { requestId?: string } })
      | null;
    const requestId = payload?.meta?.requestId || res.headers.get('x-request-id') || undefined;
    if (requestId) {
      console.error('[adminFetch] Server 500', { requestId, url: String(input) });
      toast.error(`Server error. Please try again later. (ID: ${requestId})`);
    } else {
      toast.error('Server error. Please try again later.');
    }
    return res;
  }

  if (res.status === 401 || res.status === 403) {
    await handleAdminAuthError(res);
  }

  return res;
}
