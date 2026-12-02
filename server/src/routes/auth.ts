import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { config } from '../config';
import { one, query } from '../db';
import { AppError, h, parse } from '../lib/util';
import { authenticate, signAccess } from '../middleware/auth';

export const authRouter = Router();
const COOKIE = 'jg_refresh';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.nodeEnv === 'test' ? 10000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.', code: 'rate_limited' },
});

const hash = (t: string) => crypto.createHash('sha256').update(t).digest('hex');

export async function publicUser(id: number) {
  return one(
    `SELECT u.id, u.role, u.username, u.full_name, u.email, u.preferred_language, u.must_change_password,
            u.school_id, s.name AS school_name, u.class_id, c.grade, u.section_id, sec.name AS section
     FROM users u
     LEFT JOIN schools s ON s.id=u.school_id
     LEFT JOIN classes c ON c.id=u.class_id
     LEFT JOIN sections sec ON sec.id=u.section_id
     WHERE u.id=$1`, [id]);
}

async function issueRefresh(res: any, userId: number) {
  const token = crypto.randomBytes(48).toString('hex');
  const expires = new Date(Date.now() + config.refreshTtlDays * 86400_000);
  await query('INSERT INTO refresh_tokens(user_id, token_hash, expires_at) VALUES ($1,$2,$3)', [userId, hash(token), expires]);
  res.cookie(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: config.isProd, path: '/api/auth', expires,
  });
}

authRouter.post('/login', loginLimiter, h(async (req, res) => {
  const { username, password } = parse(z.object({ username: z.string().min(1).max(60), password: z.string().min(1).max(200) }), req.body);
  const u = await one<any>('SELECT id, role, password_hash, active FROM users WHERE lower(username)=lower($1)', [username.trim()]);
  const ok = u && u.active && (await bcrypt.compare(password, u.password_hash));
  if (!ok) throw new AppError(401, 'Wrong username or password', 'bad_credentials');
  await query('UPDATE users SET last_login_at=now() WHERE id=$1', [u.id]);
  await issueRefresh(res, u.id);
  res.json({ accessToken: signAccess(u), user: await publicUser(u.id) });
}));

authRouter.post('/refresh', h(async (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new AppError(401, 'Not signed in', 'unauthenticated');
  const row = await one<any>('SELECT * FROM refresh_tokens WHERE token_hash=$1', [hash(token)]);
  if (!row) throw new AppError(401, 'Not signed in', 'unauthenticated');
  // Two tabs (or a quick reload) can present the same cookie within moments of each other.
  // That is normal, so a just-rotated token is accepted for a short grace period.
  const justRotated = row.revoked && row.revoked_at && Date.now() - new Date(row.revoked_at).getTime() < 30_000;
  if (row.revoked && !justRotated) {
    // An old rotated token was reused: assume theft and end every session of this user.
    await query('UPDATE refresh_tokens SET revoked=TRUE, revoked_at=COALESCE(revoked_at, now()) WHERE user_id=$1', [row.user_id]);
    res.clearCookie(COOKIE, { path: '/api/auth' });
    throw new AppError(401, 'Please sign in again', 'unauthenticated');
  }
  if (new Date(row.expires_at) < new Date()) throw new AppError(401, 'Session expired', 'unauthenticated');
  const u = await one<any>('SELECT id, role, active FROM users WHERE id=$1', [row.user_id]);
  if (!u || !u.active) throw new AppError(401, 'Account not available', 'unauthenticated');
  await query('UPDATE refresh_tokens SET revoked=TRUE, revoked_at=COALESCE(revoked_at, now()) WHERE id=$1', [row.id]);
  await issueRefresh(res, u.id);
  res.json({ accessToken: signAccess(u), user: await publicUser(u.id) });
}));

authRouter.post('/logout', h(async (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (token) await query('UPDATE refresh_tokens SET revoked=TRUE, revoked_at=COALESCE(revoked_at, now()) WHERE token_hash=$1', [hash(token)]);
  res.clearCookie(COOKIE, { path: '/api/auth' });
  res.json({ ok: true });
}));

authRouter.get('/me', authenticate, h(async (req, res) => {
  res.json({ user: await publicUser(req.user!.id) });
}));

authRouter.patch('/me', authenticate, h(async (req, res) => {
  const body = parse(z.object({ preferred_language: z.enum(['kn', 'en']).optional() }), req.body);
  if (body.preferred_language) await query('UPDATE users SET preferred_language=$1 WHERE id=$2', [body.preferred_language, req.user!.id]);
  res.json({ user: await publicUser(req.user!.id) });
}));

export const passwordRule = z.string().min(8, 'Password must be at least 8 characters').max(100)
  .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), 'Password needs letters and a number');

authRouter.post('/change-password', authenticate, h(async (req, res) => {
  const { current, next } = parse(z.object({ current: z.string().min(1), next: passwordRule }), req.body);
  const u = await one<any>('SELECT password_hash FROM users WHERE id=$1', [req.user!.id]);
  if (!(await bcrypt.compare(current, u.password_hash))) throw new AppError(400, 'Current password is wrong', 'bad_credentials');
  await query('UPDATE users SET password_hash=$1, must_change_password=FALSE WHERE id=$2', [await bcrypt.hash(next, 10), req.user!.id]);
  await query('UPDATE refresh_tokens SET revoked=TRUE, revoked_at=COALESCE(revoked_at, now()) WHERE user_id=$1', [req.user!.id]);
  res.json({ ok: true });
}));
