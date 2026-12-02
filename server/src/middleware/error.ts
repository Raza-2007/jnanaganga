import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/util';

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Not found', code: 'not_found' });
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) return res.status(err.status).json({ error: err.message, code: err.code ?? 'error' });
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File is too large', code: 'file_too_large' });
  if (err?.name === 'MulterError') return res.status(400).json({ error: 'Upload problem: ' + err.message, code: 'upload' });
  if (err?.code === '23505') return res.status(409).json({ error: 'That value already exists', code: 'duplicate' });
  if (err?.code === '23503') return res.status(409).json({ error: 'Related record not found or still in use', code: 'fk' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.', code: 'server_error' });
}
