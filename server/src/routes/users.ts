import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { z } from 'zod';
import { one, query, tx } from '../db';
import { AppError, Q, cleanStr, h, paging, parse, tokens, likeFor } from '../lib/util';
import { authenticate, requireRole, STAFF, type AuthUser, type Role } from '../middleware/auth';
import { passwordRule } from './auth';

export const usersRouter = Router();
export const schoolsRouter = Router();
export const classesRouter = Router();
usersRouter.use(authenticate, requireRole(...STAFF));
schoolsRouter.use(authenticate);
classesRouter.use(authenticate);

const usernameRule = z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/, 'Username: 3-30 letters, numbers, dot, dash or underscore');

/** Which roles can this actor create / manage? */
function manageable(u: AuthUser): Role[] {
  if (u.role === 'platform_admin') return ['student', 'teacher', 'school_admin', 'platform_admin'];
  if (u.role === 'school_admin') return ['student', 'teacher'];
  return ['student'];
}

async function loadTarget(actor: AuthUser, id: number) {
  const t = await one<any>('SELECT id, role, school_id FROM users WHERE id=$1', [id]);
  if (!t) throw new AppError(404, 'User not found', 'not_found');
  if (actor.role !== 'platform_admin' && t.school_id !== actor.school_id) throw new AppError(404, 'User not found', 'not_found');
  if (!manageable(actor).includes(t.role)) throw new AppError(403, 'You cannot manage this account', 'forbidden');
  return t;
}

async function checkClass(schoolId: number, classId: number, sectionId?: number | null) {
  const c = await one('SELECT id FROM classes WHERE id=$1 AND school_id=$2', [classId, schoolId]);
  if (!c) throw new AppError(400, 'Class does not belong to this school', 'validation');
  if (sectionId) {
    const s = await one('SELECT id FROM sections WHERE id=$1 AND class_id=$2', [sectionId, classId]);
    if (!s) throw new AppError(400, 'Section does not belong to this class', 'validation');
  }
}

// ---------- list ----------
usersRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const { page, pageSize, offset } = paging(req.query, 30);
  const q = new Q();
  const where: string[] = [];
  if (u.role === 'platform_admin') { if (req.query.school_id) where.push(`u.school_id=${q.add(Number(req.query.school_id))}`); }
  else where.push(`u.school_id=${q.add(u.school_id)}`);
  if (u.role === 'teacher') where.push(`u.role='student'`);
  else if (u.role === 'school_admin') where.push(`u.role IN ('student','teacher')`);
  if (req.query.role && ['student', 'teacher', 'school_admin', 'platform_admin'].includes(String(req.query.role))) where.push(`u.role=${q.add(req.query.role)}::user_role`);
  if (req.query.class_id) where.push(`u.class_id=${q.add(Number(req.query.class_id))}`);
  const toks = tokens(req.query.q);
  if (toks.length) where.push('(' + toks.map((t) => { const p = q.add(likeFor(t)); return `(u.full_name ILIKE ${p} OR u.username ILIKE ${p})`; }).join(' AND ') + ')');
  const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = (await one<any>(`SELECT COUNT(*)::int AS n FROM users u ${w}`, q.params))!.n;
  const items = await query(
    `SELECT u.id, u.role, u.username, u.full_name, u.email, u.active, u.last_login_at, u.created_at, u.school_id, s.name AS school_name,
            u.class_id, c.grade, u.section_id, sec.name AS section,
            (SELECT COALESCE(array_agg(class_id), '{}') FROM teacher_classes WHERE teacher_id=u.id) AS teacher_class_ids
     FROM users u LEFT JOIN schools s ON s.id=u.school_id LEFT JOIN classes c ON c.id=u.class_id LEFT JOIN sections sec ON sec.id=u.section_id
     ${w} ORDER BY u.role, c.grade NULLS LAST, sec.name NULLS LAST, u.full_name LIMIT ${pageSize} OFFSET ${offset}`, q.params);
  res.json({ items, total, page, pageSize });
}));

// ---------- create ----------
const createSchema = z.object({
  role: z.enum(['student', 'teacher', 'school_admin', 'platform_admin']),
  full_name: cleanStr(2, 80),
  username: usernameRule,
  password: passwordRule,
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  class_id: z.coerce.number().int().optional().nullable(),
  section_id: z.coerce.number().int().optional().nullable(),
  school_id: z.coerce.number().int().optional().nullable(),
  teacher_class_ids: z.array(z.number().int()).optional(),
});

usersRouter.post('/', h(async (req, res) => {
  const actor = req.user!;
  const b = parse(createSchema, req.body);
  if (!manageable(actor).includes(b.role)) throw new AppError(403, 'You cannot create this kind of account', 'forbidden');
  const schoolId = actor.role === 'platform_admin' ? (b.school_id ?? null) : actor.school_id;
  if (b.role !== 'platform_admin' && !schoolId) throw new AppError(400, 'A school is required', 'validation');
  if (b.role === 'student') {
    if (!b.class_id) throw new AppError(400, 'A class is required for students', 'validation');
    await checkClass(schoolId!, b.class_id, b.section_id);
  }
  const id = await tx(async (c) => {
    const r = await c.query(
      `INSERT INTO users(role, school_id, class_id, section_id, username, email, password_hash, full_name, must_change_password)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE) RETURNING id`,
      [b.role, b.role === 'platform_admin' ? null : schoolId, b.role === 'student' ? b.class_id : null, b.role === 'student' ? b.section_id ?? null : null,
        b.username, b.email || null, await bcrypt.hash(b.password, 10), b.full_name]);
    if (b.role === 'teacher' && b.teacher_class_ids?.length) {
      for (const cid of b.teacher_class_ids) await c.query('INSERT INTO teacher_classes VALUES ($1,$2) ON CONFLICT DO NOTHING', [r.rows[0].id, cid]);
    }
    return r.rows[0].id as number;
  });
  res.status(201).json({ id });
}));

/** Teacher-assisted onboarding: create a whole class list at once and get printable credentials. */
usersRouter.post('/bulk-students', h(async (req, res) => {
  const actor = req.user!;
  const b = parse(z.object({
    class_id: z.coerce.number().int(),
    section_id: z.coerce.number().int().optional().nullable(),
    school_id: z.coerce.number().int().optional().nullable(),
    names: z.array(cleanStr(2, 80)).min(1).max(60),
  }), req.body);
  const schoolId = actor.role === 'platform_admin' ? b.school_id : actor.school_id;
  if (!schoolId) throw new AppError(400, 'A school is required', 'validation');
  await checkClass(schoolId, b.class_id, b.section_id);
  const out: { full_name: string; username: string; password: string }[] = [];
  await tx(async (c) => {
    for (const name of b.names) {
      const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'student';
      let username = '';
      for (let i = 0; i < 8; i++) {
        username = `${base}${100 + crypto.randomInt(900)}`;
        const ex = await c.query('SELECT 1 FROM users WHERE username=$1', [username]);
        if (!ex.rowCount) break;
      }
      const password = `${crypto.randomBytes(3).toString('hex')}${crypto.randomInt(10, 99)}`;
      await c.query(
        `INSERT INTO users(role, school_id, class_id, section_id, username, password_hash, full_name, must_change_password)
         VALUES ('student',$1,$2,$3,$4,$5,$6,TRUE)`,
        [schoolId, b.class_id, b.section_id ?? null, username, await bcrypt.hash(password, 10), name]);
      out.push({ full_name: name, username, password });
    }
  });
  res.status(201).json({ created: out });
}));

// ---------- update ----------
usersRouter.patch('/:id(\\d+)', h(async (req, res) => {
  const actor = req.user!;
  const t = await loadTarget(actor, Number(req.params.id));
  const b = parse(z.object({
    full_name: cleanStr(2, 80).optional(),
    email: z.string().trim().email().max(120).optional().or(z.literal('')),
    class_id: z.coerce.number().int().nullable().optional(),
    section_id: z.coerce.number().int().nullable().optional(),
    active: z.boolean().optional(),
    password: passwordRule.optional(),
    teacher_class_ids: z.array(z.number().int()).optional(),
  }), req.body);
  if (t.id === actor.id && b.active === false) throw new AppError(400, 'You cannot deactivate yourself', 'validation');
  if (t.role === 'student' && b.class_id) await checkClass(t.school_id, b.class_id, b.section_id);
  await tx(async (c) => {
    await c.query(
      `UPDATE users SET full_name=COALESCE($1, full_name), email=CASE WHEN $2::text IS NULL THEN email ELSE NULLIF($2,'') END,
         class_id=CASE WHEN $3::int IS NULL THEN class_id ELSE $3 END, section_id=CASE WHEN $3::int IS NULL THEN section_id ELSE $4 END,
         active=COALESCE($5, active) WHERE id=$6`,
      [b.full_name ?? null, b.email ?? null, t.role === 'student' ? b.class_id ?? null : null, b.section_id ?? null, b.active ?? null, t.id]);
    if (b.password) {
      await c.query('UPDATE users SET password_hash=$1, must_change_password=TRUE WHERE id=$2', [await bcrypt.hash(b.password, 10), t.id]);
      await c.query('UPDATE refresh_tokens SET revoked=TRUE WHERE user_id=$1', [t.id]);
    }
    if (b.active === false) await c.query('UPDATE refresh_tokens SET revoked=TRUE WHERE user_id=$1', [t.id]);
    if (t.role === 'teacher' && b.teacher_class_ids) {
      await c.query('DELETE FROM teacher_classes WHERE teacher_id=$1', [t.id]);
      for (const cid of b.teacher_class_ids) await c.query('INSERT INTO teacher_classes VALUES ($1,$2) ON CONFLICT DO NOTHING', [t.id, cid]);
    }
  });
  res.json({ ok: true });
}));

// ================= schools =================
const schoolBody = z.object({
  name: cleanStr(3, 120),
  district: cleanStr(0, 80).optional(),
  block: cleanStr(0, 80).optional(),
  contact_email: z.string().trim().email().max(120).optional().or(z.literal('')),
});

schoolsRouter.get('/', requireRole('platform_admin'), h(async (_req, res) => {
  const items = await query(
    `SELECT s.*, (SELECT COUNT(*) FROM users WHERE school_id=s.id AND role='student')::int AS students,
            (SELECT COUNT(*) FROM users WHERE school_id=s.id AND role='teacher')::int AS teachers
     FROM schools s ORDER BY s.name`);
  res.json({ items });
}));

schoolsRouter.post('/', requireRole('platform_admin'), h(async (req, res) => {
  const b = parse(schoolBody.extend({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,20}$/),
    admin: z.object({ full_name: cleanStr(2, 80), username: usernameRule, password: passwordRule }),
  }), req.body);
  const id = await tx(async (c) => {
    const s = await c.query(
      `INSERT INTO schools(name, code, district, block, contact_email) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [b.name, b.code, b.district ?? null, b.block ?? null, b.contact_email || null]);
    const sid = s.rows[0].id;
    for (let g = 1; g <= 10; g++) {
      const cl = await c.query('INSERT INTO classes(school_id, grade) VALUES ($1,$2) RETURNING id', [sid, g]);
      await c.query(`INSERT INTO sections(class_id, name) VALUES ($1,'A')`, [cl.rows[0].id]);
    }
    await c.query(
      `INSERT INTO users(role, school_id, username, password_hash, full_name, must_change_password) VALUES ('school_admin',$1,$2,$3,$4,TRUE)`,
      [sid, b.admin.username, await bcrypt.hash(b.admin.password, 10), b.admin.full_name]);
    return sid as number;
  });
  res.status(201).json({ id });
}));

schoolsRouter.patch('/:id(\\d+)', requireRole('platform_admin'), h(async (req, res) => {
  const b = parse(schoolBody.partial().extend({ active: z.boolean().optional() }), req.body);
  await query(
    `UPDATE schools SET name=COALESCE($1,name), district=COALESCE($2,district), block=COALESCE($3,block),
       contact_email=COALESCE(NULLIF($4,''),contact_email), active=COALESCE($5,active) WHERE id=$6`,
    [b.name ?? null, b.district ?? null, b.block ?? null, b.contact_email ?? null, b.active ?? null, req.params.id]);
  res.json({ ok: true });
}));

schoolsRouter.get('/mine', requireRole('school_admin', 'teacher'), h(async (req, res) => {
  res.json(await one('SELECT id, name, code, district, block, contact_email FROM schools WHERE id=$1', [req.user!.school_id]));
}));

schoolsRouter.patch('/mine', requireRole('school_admin'), h(async (req, res) => {
  const b = parse(schoolBody.partial(), req.body);
  await query(
    `UPDATE schools SET name=COALESCE($1,name), district=COALESCE($2,district), block=COALESCE($3,block),
       contact_email=COALESCE(NULLIF($4,''),contact_email) WHERE id=$5`,
    [b.name ?? null, b.district ?? null, b.block ?? null, b.contact_email ?? null, req.user!.school_id]);
  res.json({ ok: true });
}));

// ================= classes & sections =================
classesRouter.get('/', requireRole(...STAFF), h(async (req, res) => {
  const u = req.user!;
  const sid = u.role === 'platform_admin' ? Number(req.query.school_id) || null : u.school_id;
  if (!sid) return res.json({ items: [] });
  const rows = await query<any>(
    `SELECT c.id, c.grade, sec.id AS section_id, sec.name AS section_name,
            (SELECT COUNT(*) FROM users WHERE section_id=sec.id AND role='student')::int AS students
     FROM classes c LEFT JOIN sections sec ON sec.class_id=c.id WHERE c.school_id=$1 ORDER BY c.grade, sec.name`, [sid]);
  const map = new Map<number, any>();
  for (const r of rows) {
    if (!map.has(r.id)) map.set(r.id, { id: r.id, grade: r.grade, sections: [] });
    if (r.section_id) map.get(r.id).sections.push({ id: r.section_id, name: r.section_name, students: r.students });
  }
  res.json({ items: [...map.values()] });
}));

classesRouter.post('/:id(\\d+)/sections', requireRole('school_admin'), h(async (req, res) => {
  const { name } = parse(z.object({ name: z.string().trim().min(1).max(5) }), req.body);
  const c = await one('SELECT id FROM classes WHERE id=$1 AND school_id=$2', [req.params.id, req.user!.school_id]);
  if (!c) throw new AppError(404, 'Class not found', 'not_found');
  const row = await one<any>('INSERT INTO sections(class_id, name) VALUES ($1,$2) RETURNING id', [req.params.id, name.toUpperCase()]);
  res.status(201).json({ id: row.id });
}));

classesRouter.delete('/sections/:sid(\\d+)', requireRole('school_admin'), h(async (req, res) => {
  const s = await one<any>(
    `SELECT sec.id, (SELECT COUNT(*) FROM users WHERE section_id=sec.id)::int AS n FROM sections sec JOIN classes c ON c.id=sec.class_id
     WHERE sec.id=$1 AND c.school_id=$2`, [req.params.sid, req.user!.school_id]);
  if (!s) throw new AppError(404, 'Section not found', 'not_found');
  if (s.n > 0) throw new AppError(409, 'Move the students out of this section first', 'in_use');
  await query('DELETE FROM sections WHERE id=$1', [s.id]);
  res.json({ ok: true });
}));
