import { Router } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';
import { config } from '../config';
import { AppError, h, parse } from '../lib/util';
import { authenticate, requireRole, STAFF } from '../middleware/auth';
import { createUploadUrl } from '../lib/storage';

// Step 1 of a direct upload: the server checks name/type/size and hands back a one-time upload link.
// Step 2: the browser PUTs the file to Supabase Storage. Step 3: the resource form sends the path,
// and the server re-checks the real file bytes before linking it (see saveFiles in resources.ts).
export const uploadsRouter = Router();
uploadsRouter.use(authenticate, requireRole(...STAFF));

const ALLOWED: Record<string, string[]> = {
  '.pdf': ['application/pdf'], '.png': ['image/png'], '.jpg': ['image/jpeg'], '.jpeg': ['image/jpeg'], '.webp': ['image/webp'],
  '.mp3': ['audio/mpeg'], '.ogg': ['audio/ogg'], '.mp4': ['video/mp4'],
};

uploadsRouter.post('/sign', h(async (req, res) => {
  const b = parse(z.object({ name: z.string().min(1).max(200), mime: z.string().max(100), size: z.number().int().positive() }), req.body);
  const ext = path.extname(b.name).toLowerCase();
  if (!ALLOWED[ext]?.includes(b.mime)) throw new AppError(400, `File type not allowed: ${b.name}`, 'bad_file');
  if (b.size > config.maxUploadBytes) throw new AppError(413, 'File is too large', 'file_too_large');
  const key = `uploads/${req.user!.id}/${crypto.randomUUID()}${ext === '.jpeg' ? '.jpg' : ext}`;
  try { res.json(await createUploadUrl(key)); }
  catch (e: any) { throw new AppError(400, e.message, 'upload'); }
}));
