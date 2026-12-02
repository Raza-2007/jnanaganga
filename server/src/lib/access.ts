import type { AuthUser } from '../middleware/auth';
import { Q } from './util';

/** SQL fragment: which resources can this user see? `r` is the resources alias. */
export function resourceVisible(u: AuthUser, r: string, q: Q, owner = 'uploaded_by'): string {
  if (u.role === 'platform_admin') return 'TRUE';
  const uid = q.add(u.id);
  const sid = q.add(u.school_id);
  const parts = [
    `${r}.visibility = 'public'`,
    `(${r}.visibility = 'school' AND ${r}.school_id = ${sid})`,
    `${r}.${owner} = ${uid}`,
  ];
  if (u.role === 'school_admin') parts.push(`(${r}.school_id = ${sid})`);
  return '(' + parts.join(' OR ') + ')';
}

export function quizVisible(u: AuthUser, z: string, q: Q): string {
  return resourceVisible(u, z, q, 'created_by');
}

/** Teacher class scope: null means "whole school". */
export async function teacherScope(u: AuthUser, run: (sql: string, p: any[]) => Promise<any[]>): Promise<number[] | null> {
  if (u.role !== 'teacher') return null;
  const rows = await run('SELECT class_id FROM teacher_classes WHERE teacher_id=$1', [u.id]);
  return rows.length ? rows.map((r) => r.class_id) : null;
}

export function canManageResource(u: AuthUser, r: { uploaded_by: number | null; school_id: number | null }): boolean {
  if (u.role === 'platform_admin') return true;
  if (u.role === 'school_admin') return r.school_id === u.school_id;
  if (u.role === 'teacher') return r.uploaded_by === u.id;
  return false;
}
