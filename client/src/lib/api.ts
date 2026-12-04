// Small fetch wrapper: bearer token in memory, automatic silent refresh via httpOnly cookie.
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '/api';

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;
let onAuthLost: (() => void) | null = null;

export const setAccessToken = (t: string | null) => { accessToken = t; };
export const getAccessToken = () => accessToken;
export const setAuthLostHandler = (fn: () => void) => { onAuthLost = fn; };

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) { super(message); }
  get offline() { return this.status === 0; }
}

async function raw(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  try {
    return await fetch(BASE + path, { ...init, headers, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'offline', 'offline');
  }
}

let refreshCall: Promise<{ user: any } | null> | null = null;
/** One refresh at a time: React dev double-effects and parallel requests share a single call. */
export function refreshSession(): Promise<{ user: any } | null> {
  refreshCall ??= (async () => {
    const res = await raw('/auth/refresh', { method: 'POST' }).catch(() => null);
    if (!res || !res.ok) return null;
    const data = await res.json();
    accessToken = data.accessToken;
    return data;
  })().finally(() => { refreshCall = null; });
  return refreshCall;
}

async function tryRefresh(): Promise<boolean> {
  refreshing ??= refreshSession().then((d) => !!d).finally(() => { refreshing = null; });
  return refreshing;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method };
  if (body instanceof FormData) init.body = body;
  else if (body !== undefined) init.body = JSON.stringify(body);
  let res = await raw(path, init);
  if (res.status === 401 && !path.startsWith('/auth/')) {
    if (await tryRefresh()) res = await raw(path, init);
    else { onAuthLost?.(); }
  }
  if (!res.ok) {
    let msg = 'Something went wrong', code: string | undefined;
    try { const j = await res.json(); msg = j.error ?? msg; code = j.code; } catch { /* ignore */ }
    throw new ApiError(res.status, msg, code);
  }
  return (await res.json()) as T;
}

export const api = {
  get: <T = any>(p: string) => request<T>('GET', p),
  post: <T = any>(p: string, b?: unknown) => request<T>('POST', p, b ?? {}),
  put: <T = any>(p: string, b?: unknown) => request<T>('PUT', p, b ?? {}),
  patch: <T = any>(p: string, b?: unknown) => request<T>('PATCH', p, b ?? {}),
  del: <T = any>(p: string) => request<T>('DELETE', p),
};

export function qs(params: Record<string, string | number | undefined | null | boolean>): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '' && v !== false) u.set(k, String(v));
  const s = u.toString();
  return s ? '?' + s : '';
}

/** Upload one file straight to Supabase Storage through a one-time link from the API. */
export async function directUpload(file: File): Promise<{ path: string; name: string; mime: string }> {
  const sign = await api.post<{ signedUrl: string; path: string }>('/uploads/sign', { name: file.name, mime: file.type, size: file.size });
  const body = new FormData();
  body.append('cacheControl', '3600');
  body.append('', file);
  let res: Response;
  try { res = await fetch(sign.signedUrl, { method: 'PUT', body, headers: { 'x-upsert': 'false' } }); }
  catch { throw new ApiError(0, 'offline', 'offline'); }
  if (!res.ok) throw new ApiError(res.status, 'Upload failed. Please try again.', 'upload');
  return { path: sign.path, name: file.name, mime: file.type };
}
