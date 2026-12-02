import { Router } from 'express';
import { z } from 'zod';
import { one, query } from '../db';
import { AppError, cleanStr, h, parse } from '../lib/util';
import { authenticate, requireRole } from '../middleware/auth';

// ================= platform configuration (platform admin only) =================
export const adminRouter = Router();
adminRouter.use(authenticate, requireRole('platform_admin'));

const nameBody = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,40}$/),
  name_kn: cleanStr(1, 80),
  name_en: cleanStr(1, 80),
  icon: z.string().trim().max(30).default('book'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#1f3a8a'),
  sort_order: z.coerce.number().int().default(0),
});

adminRouter.post('/subjects', h(async (req, res) => {
  const b = parse(nameBody, req.body);
  const r = await one<any>(
    `INSERT INTO subjects(slug, name_kn, name_en, icon, color, sort_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [b.slug, b.name_kn, b.name_en, b.icon, b.color, b.sort_order]);
  res.status(201).json({ id: r.id });
}));

adminRouter.patch('/subjects/:id(\\d+)', h(async (req, res) => {
  const b = parse(nameBody.partial(), req.body);
  await query(
    `UPDATE subjects SET name_kn=COALESCE($1,name_kn), name_en=COALESCE($2,name_en), icon=COALESCE($3,icon),
       color=COALESCE($4,color), sort_order=COALESCE($5,sort_order) WHERE id=$6`,
    [b.name_kn ?? null, b.name_en ?? null, b.icon ?? null, b.color ?? null, b.sort_order ?? null, req.params.id]);
  res.json({ ok: true });
}));

adminRouter.delete('/subjects/:id(\\d+)', h(async (req, res) => {
  const used = await one<any>(
    `SELECT (SELECT COUNT(*) FROM resources WHERE subject_id=$1)::int + (SELECT COUNT(*) FROM quizzes WHERE subject_id=$1)::int AS n`, [req.params.id]);
  if (used!.n > 0) throw new AppError(409, 'This subject still has content. Move or delete it first.', 'in_use');
  await query('DELETE FROM subjects WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
}));

adminRouter.post('/collections', h(async (req, res) => {
  const b = parse(nameBody.omit({ color: true }), req.body);
  const r = await one<any>(
    `INSERT INTO resource_categories(slug, name_kn, name_en, icon, sort_order) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [b.slug, b.name_kn, b.name_en, b.icon, b.sort_order]);
  res.status(201).json({ id: r.id });
}));

adminRouter.patch('/collections/:id(\\d+)', h(async (req, res) => {
  const b = parse(nameBody.omit({ color: true }).partial(), req.body);
  await query(
    `UPDATE resource_categories SET name_kn=COALESCE($1,name_kn), name_en=COALESCE($2,name_en), icon=COALESCE($3,icon), sort_order=COALESCE($4,sort_order) WHERE id=$5`,
    [b.name_kn ?? null, b.name_en ?? null, b.icon ?? null, b.sort_order ?? null, req.params.id]);
  res.json({ ok: true });
}));

adminRouter.delete('/collections/:id(\\d+)', h(async (req, res) => {
  await query('DELETE FROM resource_categories WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
}));

adminRouter.patch('/languages/:code', h(async (req, res) => {
  const { enabled } = parse(z.object({ enabled: z.boolean() }), req.body);
  if (req.params.code === 'kn' && !enabled) throw new AppError(400, 'Kannada is the default language and stays enabled', 'validation');
  await query('UPDATE languages SET enabled=$1 WHERE code=$2', [enabled, req.params.code]);
  res.json({ ok: true });
}));

adminRouter.put('/settings', h(async (req, res) => {
  const b = parse(z.object({
    platform_name: cleanStr(2, 60).optional(),
    announcement: cleanStr(0, 200).optional(),
    max_upload_note: cleanStr(0, 100).optional(),
  }), req.body);
  for (const [k, v] of Object.entries(b)) {
    if (v === undefined) continue;
    await query(`INSERT INTO platform_settings(key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [k, v]);
  }
  res.json({ ok: true });
}));

// ================= analytics (aggregated, never individual rankings) =================
export const analyticsRouter = Router();
analyticsRouter.use(authenticate);

analyticsRouter.get('/teacher', requireRole('teacher', 'school_admin'), h(async (req, res) => {
  const u = req.user!;
  const sid = u.school_id;
  const classIds = u.role === 'teacher'
    ? (await query<any>('SELECT class_id FROM teacher_classes WHERE teacher_id=$1', [u.id])).map((r) => r.class_id) : [];
  const scoped = classIds.length > 0;
  const cls = scoped ? classIds : null;
  const summary = await one<any>(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE school_id=$1 AND role='student' AND active AND ($2::int[] IS NULL OR class_id = ANY($2)))::int AS students,
      (SELECT COUNT(DISTINCT v.user_id) FROM resource_views v JOIN users x ON x.id=v.user_id
         WHERE v.school_id=$1 AND v.viewed_at > now() - interval '30 days' AND x.role='student' AND ($2::int[] IS NULL OR x.class_id = ANY($2)))::int AS active_students,
      (SELECT COUNT(*) FROM quiz_attempts a JOIN users x ON x.id=a.user_id
         WHERE a.school_id=$1 AND a.created_at > now() - interval '30 days' AND x.role='student' AND ($2::int[] IS NULL OR x.class_id = ANY($2)))::int AS quiz_attempts,
      (SELECT COUNT(DISTINCT a.user_id) FROM quiz_attempts a JOIN users x ON x.id=a.user_id
         WHERE a.school_id=$1 AND a.created_at > now() - interval '30 days' AND x.role='student' AND ($2::int[] IS NULL OR x.class_id = ANY($2)))::int AS quiz_students,
      (SELECT COUNT(*) FROM moderation_requests WHERE school_id=$1 AND status='pending' AND ($2::int[] IS NULL OR class_id = ANY($2)))::int AS pending_moderation,
      (SELECT COUNT(*) FROM reports WHERE school_id=$1 AND status='open')::int AS open_reports`, [sid, cls]);
  const top = await query(
    `SELECT r.id, (SELECT title FROM resource_languages WHERE resource_id=r.id ORDER BY language LIMIT 1) AS title, COUNT(*)::int AS views
     FROM resource_views v JOIN resources r ON r.id=v.resource_id JOIN users x ON x.id=v.user_id
     WHERE v.school_id=$1 AND v.viewed_at > now() - interval '30 days' AND ($2::int[] IS NULL OR x.class_id = ANY($2) OR x.role <> 'student')
     GROUP BY r.id ORDER BY views DESC LIMIT 5`, [sid, cls]);
  const recent = await query(
    `SELECT p.id, p.title, p.status, p.category, p.created_at, split_part(a.full_name,' ',1) AS author_first, c.grade
     FROM knowledge_posts p JOIN users a ON a.id=p.author_id LEFT JOIN classes c ON c.id=a.class_id
     WHERE p.school_id=$1 AND a.role='student' AND ($2::int[] IS NULL OR a.class_id = ANY($2)) ORDER BY p.created_at DESC LIMIT 6`, [sid, cls]);
  res.json({ ...summary, top_resources: top, recent_posts: recent, scoped });
}));

analyticsRouter.get('/school', requireRole('school_admin'), h(async (req, res) => {
  const sid = req.user!.school_id;
  const summary = await one<any>(
    `SELECT (SELECT COUNT(*) FROM users WHERE school_id=$1 AND role='student' AND active)::int AS students,
            (SELECT COUNT(*) FROM users WHERE school_id=$1 AND role='teacher' AND active)::int AS teachers,
            (SELECT COUNT(DISTINCT user_id) FROM resource_views WHERE school_id=$1 AND viewed_at > now() - interval '30 days')::int AS active_students,
            (SELECT COUNT(*) FROM resource_views WHERE school_id=$1 AND viewed_at > now() - interval '30 days')::int AS views_30d,
            (SELECT COUNT(*) FROM quiz_attempts WHERE school_id=$1 AND created_at > now() - interval '30 days')::int AS quiz_attempts_30d,
            (SELECT COUNT(*) FROM knowledge_posts WHERE school_id=$1 AND status='approved')::int AS posts_approved,
            (SELECT COUNT(*) FROM moderation_requests WHERE school_id=$1 AND status='pending')::int AS pending_moderation,
            (SELECT COUNT(*) FROM reports WHERE school_id=$1 AND status='open')::int AS open_reports,
            (SELECT COUNT(*) FROM resources WHERE school_id=$1)::int AS school_resources`, [sid]);
  const subjects = await query(
    `SELECT s.slug, s.name_kn, s.name_en, s.color, COUNT(*)::int AS views FROM resource_views v JOIN resources r ON r.id=v.resource_id
     JOIN subjects s ON s.id=r.subject_id WHERE v.school_id=$1 AND v.viewed_at > now() - interval '30 days'
     GROUP BY s.id ORDER BY views DESC LIMIT 6`, [sid]);
  const languages = await query(
    `SELECT COALESCE(language,'kn') AS language, COUNT(*)::int AS views FROM resource_views
     WHERE school_id=$1 AND viewed_at > now() - interval '30 days' GROUP BY 1 ORDER BY views DESC`, [sid]);
  const top = await query(
    `SELECT r.id, (SELECT title FROM resource_languages WHERE resource_id=r.id ORDER BY language LIMIT 1) AS title, COUNT(*)::int AS views
     FROM resource_views v JOIN resources r ON r.id=v.resource_id WHERE v.school_id=$1 AND v.viewed_at > now() - interval '30 days'
     GROUP BY r.id ORDER BY views DESC LIMIT 5`, [sid]);
  const daily = await query(
    `SELECT to_char(d::date,'DD Mon') AS label, COALESCE(c.n,0)::int AS views FROM generate_series(current_date - 13, current_date, '1 day') d
     LEFT JOIN (SELECT viewed_at::date AS day, COUNT(*) AS n FROM resource_views WHERE school_id=$1 GROUP BY 1) c ON c.day=d::date ORDER BY d`, [sid]);
  res.json({ ...summary, popular_subjects: subjects, language_usage: languages, top_resources: top, daily });
}));

analyticsRouter.get('/platform', requireRole('platform_admin'), h(async (_req, res) => {
  const summary = await one<any>(
    `SELECT (SELECT COUNT(*) FROM schools WHERE active)::int AS schools,
            (SELECT COUNT(*) FROM users WHERE role='student' AND active)::int AS students,
            (SELECT COUNT(*) FROM users WHERE role='teacher' AND active)::int AS teachers,
            (SELECT COUNT(*) FROM resources)::int AS resources,
            (SELECT COUNT(*) FROM quizzes)::int AS quizzes,
            (SELECT COUNT(*) FROM knowledge_posts WHERE status='approved')::int AS posts,
            (SELECT COUNT(*) FROM resource_views WHERE viewed_at > now() - interval '30 days')::int AS views_30d,
            (SELECT COUNT(*) FROM reports WHERE status='open')::int AS open_reports`);
  const perSchool = await query(
    `SELECT s.id, s.name, (SELECT COUNT(*) FROM users WHERE school_id=s.id AND role='student')::int AS students,
            (SELECT COUNT(*) FROM resource_views WHERE school_id=s.id AND viewed_at > now() - interval '30 days')::int AS views_30d,
            (SELECT COUNT(*) FROM quiz_attempts WHERE school_id=s.id AND created_at > now() - interval '30 days')::int AS quiz_attempts_30d
     FROM schools s WHERE s.active ORDER BY s.name`);
  const languages = await query(
    `SELECT COALESCE(language,'kn') AS language, COUNT(*)::int AS views FROM resource_views WHERE viewed_at > now() - interval '30 days' GROUP BY 1`);
  const subjects = await query(
    `SELECT s.name_kn, s.name_en, s.color, COUNT(*)::int AS views FROM resource_views v JOIN resources r ON r.id=v.resource_id JOIN subjects s ON s.id=r.subject_id
     WHERE v.viewed_at > now() - interval '30 days' GROUP BY s.id ORDER BY views DESC LIMIT 6`);
  res.json({ ...summary, schools_activity: perSchool, language_usage: languages, popular_subjects: subjects });
}));
