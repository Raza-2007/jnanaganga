import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { safeLocalPath, verifyLocalSignature } from '../lib/storage';

// Serves files for the local-disk storage driver using short-lived signed links.
export const mediaRouter = Router();
const TYPES: Record<string, string> = {
  '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4',
};
mediaRouter.get('/*', (req, res) => {
  const rel = decodeURIComponent((req.params as any)[0] ?? '');
  const exp = Number(req.query.exp);
  const sig = String(req.query.sig ?? '');
  if (!verifyLocalSignature(rel, exp, sig)) return res.status(403).json({ error: 'Link expired', code: 'forbidden' });
  let full: string;
  try { full = safeLocalPath(rel); } catch { return res.status(400).json({ error: 'Bad path' }); }
  if (!fs.existsSync(full)) return res.status(404).json({ error: 'Not found' });
  res.setHeader('Content-Type', TYPES[path.extname(full).toLowerCase()] ?? 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=600');
  res.sendFile(full); // supports Range requests
});
