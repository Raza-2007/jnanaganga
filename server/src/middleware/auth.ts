import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { one } from '../db';
import { AppError } from '../lib/util';

export type Role = 'student' | 'teacher' | 'school_admin' | 'platform_admin';

export interface AuthUser {
  id: number;
  role: Role;
  school_id: number | null;
  class_id: number | null;
  section_id: number | null;
  full_name: string;
  username: string;
  preferred_language: string;
}

declare global {
  namespace Express { interface Request { user?: AuthUser } }
}

export function signAccess(u: { id: number; role: Role }): string {
  return jwt.sign({ sub: u.id, role: u.role }, config.accessSecret, { expiresIn: config.accessTtl as any });
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) throw new AppError(401, 'Please sign in', 'unauthenticated');
    let payload: any;
    try { payload = jwt.verify(token, config.accessSecret); }
    catch { throw new AppError(401, 'Session expired', 'token_expired'); }
    // Always re-read the user: role changes and deactivation take effect immediately.
    const u = await one<AuthUser>(
      `SELECT id, role, school_id, class_id, section_id, full_name, username, preferred_language
       FROM users WHERE id=$1 AND active`, [payload.sub]);
    if (!u) throw new AppError(401, 'Account not available', 'unauthenticated');
    req.user = u;
    next();
  } catch (e) { next(e); }
}

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, 'Please sign in', 'unauthenticated'));
    if (!roles.includes(req.user.role)) return next(new AppError(403, 'You do not have permission to do this', 'forbidden'));
    next();
  };

export const STAFF: Role[] = ['teacher', 'school_admin', 'platform_admin'];
export const MODERATORS: Role[] = ['teacher', 'school_admin', 'platform_admin'];
export const isStaff = (r: Role) => r !== 'student';
