import type { CountryDataInput } from './validation';

const API_BASE =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) ||
  'http://127.0.0.1:4050';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getCountries: () => request<{ countries: any[] }>('/api/countries'),
  getCountry: (code: string) => request<{ country: any }>(`/api/countries/${encodeURIComponent(code)}`),
  getCountrySections: (code: string, sectionKey: string) =>
    request<{ entries: any[] }>(
      `/api/countries/${encodeURIComponent(code)}/sections/${encodeURIComponent(sectionKey)}`
    ),
  createEntry: (code: string, sectionKey: string, body: CountryDataInput) =>
    request<{ entry: any }>(
      `/api/admin/countries/${encodeURIComponent(code)}/sections/${encodeURIComponent(sectionKey)}`,
      { method: 'POST', body: JSON.stringify(body) }
    ),
  updateEntry: (id: number, body: CountryDataInput) =>
    request<{ entry: any }>(`/api/admin/sections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  publishEntry: (id: number) =>
    request<{ ok: boolean; id: number; status: string }>(`/api/admin/sections/${id}/publish`, {
      method: 'POST',
    }),
};
