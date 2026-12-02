import path from 'node:path';
import crypto from 'node:crypto';

export type FileKind = 'document' | 'image' | 'media';

interface Rule { exts: string[]; mimes: string[]; check: (b: Buffer) => boolean }

const startsWith = (b: Buffer, hex: string) => b.subarray(0, hex.length / 2).toString('hex') === hex;

const RULES: Record<string, Rule> = {
  pdf: { exts: ['.pdf'], mimes: ['application/pdf'], check: (b) => b.subarray(0, 5).toString() === '%PDF-' },
  png: { exts: ['.png'], mimes: ['image/png'], check: (b) => startsWith(b, '89504e470d0a1a0a') },
  jpg: { exts: ['.jpg', '.jpeg'], mimes: ['image/jpeg'], check: (b) => startsWith(b, 'ffd8ff') },
  webp: { exts: ['.webp'], mimes: ['image/webp'], check: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' },
  mp3: { exts: ['.mp3'], mimes: ['audio/mpeg'], check: (b) => b.subarray(0, 3).toString() === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  mp4: { exts: ['.mp4'], mimes: ['video/mp4'], check: (b) => b.subarray(4, 8).toString() === 'ftyp' },
  ogg: { exts: ['.ogg'], mimes: ['audio/ogg'], check: (b) => b.subarray(0, 4).toString() === 'OggS' },
};

const ALLOWED: Record<FileKind, string[]> = {
  document: ['pdf'],
  image: ['png', 'jpg', 'webp'],
  media: ['mp3', 'mp4', 'ogg'],
};

/** Validate extension, declared mime and magic bytes. Returns the canonical mime or throws. */
export function validateUpload(kind: FileKind, original: string, mime: string, buf: Buffer): string {
  const ext = path.extname(original).toLowerCase();
  for (const key of ALLOWED[kind]) {
    const r = RULES[key];
    if (r.exts.includes(ext) && r.mimes.includes(mime) && r.check(buf)) return r.mimes[0];
  }
  throw new Error(`File type not allowed: ${original}`);
}

export function extFor(mime: string): string {
  for (const r of Object.values(RULES)) if (r.mimes[0] === mime) return r.exts[0];
  return '.bin';
}

export function randomName(prefix: string, mime: string): string {
  return `${prefix}/${crypto.randomUUID()}${extFor(mime)}`;
}
