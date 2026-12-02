import { query } from '../db';

export async function notifyUser(userId: number, kind: string, payload: Record<string, any> = {}, link: string | null = null) {
  await query('INSERT INTO notifications(user_id, kind, payload, link) VALUES ($1,$2,$3,$4)', [userId, kind, JSON.stringify(payload), link]);
}

/** Students of a class (or the whole school when classId is null). */
export async function notifyClass(schoolId: number, classId: number | null, kind: string, payload: Record<string, any>, link: string | null, exceptUserId?: number) {
  await query(
    `INSERT INTO notifications(user_id, kind, payload, link)
     SELECT id, $1, $2::jsonb, $3 FROM users
     WHERE school_id=$4 AND role='student' AND active AND ($5::int IS NULL OR class_id=$5) AND ($6::int IS NULL OR id <> $6)`,
    [kind, JSON.stringify(payload), link, schoolId, classId, exceptUserId ?? null]);
}

/** Teachers + school admins of a school who can moderate. */
export async function notifyModerators(schoolId: number, kind: string, payload: Record<string, any>, link: string | null) {
  await query(
    `INSERT INTO notifications(user_id, kind, payload, link)
     SELECT id, $1, $2::jsonb, $3 FROM users WHERE school_id=$4 AND role IN ('teacher','school_admin') AND active`,
    [kind, JSON.stringify(payload), link, schoolId]);
}
