import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { z } from 'zod';

export class AppError extends Error {
  constructor(public status: number, message: string, public code?: string) { super(message); }
}

export const h =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>): RequestHandler =>
  (req, res, next) => { fn(req, res, next).catch(next); };

export function parse<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const r = schema.safeParse(data);
  if (!r.success) {
    const msg = r.error.issues.map((i) => `${i.path.join('.') || 'value'}: ${i.message}`).join('; ');
    throw new AppError(400, msg, 'validation');
  }
  return r.data;
}

/** Positional-parameter builder so SQL stays parameterised. */
export class Q {
  params: any[] = [];
  add(v: any): string { this.params.push(v); return '$' + this.params.length; }
}

export function paging(query: any, defSize = 12) {
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(String(query.pageSize ?? defSize), 10) || defSize));
  return { page, pageSize, offset: (page - 1) * pageSize };
}

/** Split a free-text search into forgiving tokens. */
export function tokens(q: unknown): string[] {
  return String(q ?? '')
    .toLowerCase()
    .replace(/[%_\\]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .slice(0, 6);
}

/** For longer words also accept a shorter prefix, so small typos still find results. */
export function likeFor(tok: string): string {
  const base = tok.length >= 6 ? tok.slice(0, tok.length - 2) : tok;
  return `%${base}%`;
}

/** Strip HTML tags and control characters from user-supplied free text. */
export function clean(s: string): string {
  return s.replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
}

export const cleanStr = (min: number, max: number) =>
  z.string().transform(clean).pipe(z.string().min(min).max(max));

export const langCode = z.enum(['kn', 'en']);
