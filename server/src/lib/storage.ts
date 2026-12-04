import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';

const useSupabase =
  config.storageDriver !== 'local' && !!config.supabaseUrl && !!config.supabaseKey;

let sb: SupabaseClient | null = null;
function client(): SupabaseClient {
  if (!sb) sb = createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: false } });
  return sb;
}

export const storageDriver = useSupabase ? 'supabase' : 'local';
export const uploadsDir = path.resolve(process.cwd(), 'uploads');

/** Create the private bucket on first run (Supabase) or the uploads folder (local). */
export async function ensureBucket(): Promise<void> {
  if (!useSupabase) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Storage: local disk (server/uploads)');
    return;
  }
  const { data } = await client().storage.getBucket(config.bucket);
  if (!data) {
    const { error } = await client().storage.createBucket(config.bucket, {
      public: false,
      fileSizeLimit: config.maxUploadBytes,
    });
    if (error) throw new Error('Could not create storage bucket: ' + error.message);
    console.log(`Storage: created private Supabase bucket "${config.bucket}"`);
  } else {
    console.log(`Storage: Supabase bucket "${config.bucket}" ready`);
  }
}

export async function uploadFile(filePath: string, data: Buffer, contentType: string): Promise<void> {
  if (!useSupabase) {
    const full = safeLocalPath(filePath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, data);
    return;
  }
  const { error } = await client().storage.from(config.bucket).upload(filePath, data, { contentType, upsert: true });
  if (error) throw new Error('Upload failed: ' + error.message);
}

export async function removeFile(filePath: string | null | undefined): Promise<void> {
  if (!filePath) return;
  try {
    if (!useSupabase) fs.rmSync(safeLocalPath(filePath), { force: true });
    else await client().storage.from(config.bucket).remove([filePath]);
  } catch { /* best effort */ }
}

function sign(p: string, exp: number): string {
  return crypto.createHmac('sha256', config.accessSecret).update(`${p}|${exp}`).digest('hex');
}

export function verifyLocalSignature(p: string, exp: number, sig: string): boolean {
  if (!exp || exp < Date.now() / 1000) return false;
  const expected = sign(p, exp);
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function safeLocalPath(p: string): string {
  const full = path.resolve(uploadsDir, p);
  if (!full.startsWith(uploadsDir + path.sep)) throw new Error('Invalid path');
  return full;
}

/** Short-lived URL a browser can fetch directly (no auth header needed). */
export async function signedUrl(filePath: string | null | undefined, ttl = 3600): Promise<string | null> {
  if (!filePath) return null;
  if (!useSupabase) {
    const exp = Math.floor(Date.now() / 1000) + ttl;
    return `/api/media/${filePath.split('/').map(encodeURIComponent).join('/')}?exp=${exp}&sig=${sign(filePath, exp)}`;
  }
  const { data, error } = await client().storage.from(config.bucket).createSignedUrl(filePath, ttl);
  if (error) return null;
  return data.signedUrl;
}

export async function signedUrls(paths: (string | null | undefined)[], ttl = 3600): Promise<(string | null)[]> {
  const real = [...new Set(paths.filter((p): p is string => !!p))];
  const map = new Map<string, string | null>();
  if (useSupabase && real.length) {
    const { data } = await client().storage.from(config.bucket).createSignedUrls(real, ttl);
    for (const d of data ?? []) if (d.path) map.set(d.path, d.signedUrl ?? null);
  } else {
    for (const p of real) map.set(p, await signedUrl(p, ttl));
  }
  return paths.map((p) => (p ? map.get(p) ?? null : null));
}

/** Signed URL that lets the browser upload one file straight to Storage (avoids serverless body limits). */
export async function createUploadUrl(filePath: string): Promise<{ signedUrl: string; token: string; path: string }> {
  if (!useSupabase) throw new Error('Direct uploads need Supabase Storage');
  const { data, error } = await client().storage.from(config.bucket).createSignedUploadUrl(filePath);
  if (error || !data) throw new Error('Could not prepare upload: ' + (error?.message ?? 'unknown'));
  return { signedUrl: data.signedUrl, token: data.token, path: data.path };
}

/** First bytes and total size of a stored file, used to validate files the browser uploaded directly. */
export async function probeFile(filePath: string): Promise<{ head: Buffer; size: number } | null> {
  if (!useSupabase) {
    try {
      const full = safeLocalPath(filePath);
      const fd = fs.openSync(full, 'r'); const head = Buffer.alloc(32); fs.readSync(fd, head, 0, 32, 0); fs.closeSync(fd);
      return { head, size: fs.statSync(full).size };
    } catch { return null; }
  }
  const url = await signedUrl(filePath, 60);
  if (!url) return null;
  const r = await fetch(url, { headers: { Range: 'bytes=0-31' } });
  if (!r.ok) return null;
  const head = Buffer.from(await r.arrayBuffer());
  const cr = r.headers.get('content-range');
  const size = cr ? Number(cr.split('/')[1]) : Number(r.headers.get('content-length') ?? head.length);
  return { head, size };
}
