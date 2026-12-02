import { Router } from 'express';
import { z } from 'zod';
import { one, query } from '../db';
import { AppError, Q, h, parse, tokens, likeFor } from '../lib/util';
import { authenticate } from '../middleware/auth';
import { RES_COLS, decorate, resFrom, resourceWhere } from '../lib/resources';
import { resourceVisible, quizVisible } from '../lib/access';

export const meRouter = Router();
meRouter.use(authenticate);

const uiLang = (req: any) => (req.query.ui === 'en' ? 'en' : 'kn');

// ---------- bookmarks ----------
meRouter.get('/bookmarks', h(async (req, res) => {
  const u = req.user!;
  const q = new Q();
  const from = resFrom(q, uiLang(req));
  const uid = q.add(u.id);
  const vis = resourceVisible(u, 'r', q);
  const resources = await query(
    `SELECT ${RES_COLS} ${from} JOIN bookmarks b ON b.item_id=r.id AND b.item_type='resource' AND b.user_id=${uid}
     WHERE ${vis} ORDER BY b.created_at DESC`, q.params);
  const posts = await query(
    `SELECT p.id, p.title, p.category, p.language, p.published_at, p.body,
            split_part(a.full_name,' ',1) AS author_first, c.grade AS author_grade,
            (SELECT COUNT(*) FROM post_reactions WHERE post_id=p.id)::int AS likes
     FROM bookmarks b JOIN knowledge_posts p ON p.id=b.item_id AND b.item_type='post'
     JOIN users a ON a.id=p.author_id LEFT JOIN classes c ON c.id=a.class_id
     WHERE b.user_id=$1 AND p.status='approved' ORDER BY b.created_at DESC`, [u.id]);
  res.json({ resources: await decorate(resources, u.id), posts });
}));

const bmSchema = z.object({ item_type: z.enum(['resource', 'post']), item_id: z.coerce.number().int().positive() });

meRouter.post('/bookmarks', h(async (req, res) => {
  const b = parse(bmSchema, req.body);
  const exists = b.item_type === 'resource'
    ? await one('SELECT id FROM resources WHERE id=$1', [b.item_id])
    : await one(`SELECT id FROM knowledge_posts WHERE id=$1 AND status='approved'`, [b.item_id]);
  if (!exists) throw new AppError(404, 'Item not found', 'not_found');
  await query('INSERT INTO bookmarks(user_id, item_type, item_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [req.user!.id, b.item_type, b.item_id]);
  res.status(201).json({ ok: true });
}));

meRouter.delete('/bookmarks/:type/:id', h(async (req, res) => {
  const b = parse(bmSchema, { item_type: req.params.type, item_id: req.params.id });
  await query('DELETE FROM bookmarks WHERE user_id=$1 AND item_type=$2 AND item_id=$3', [req.user!.id, b.item_type, b.item_id]);
  res.json({ ok: true });
}));

// ---------- continue reading / recently viewed ----------
async function progressList(req: any, where: string, order: string, limit: number) {
  const u = req.user!;
  const q = new Q();
  const from = resFrom(q, uiLang(req));
  const uid = q.add(u.id);
  const vis = resourceVisible(u, 'r', q);
  return query(
    `SELECT ${RES_COLS}, rp.percent AS p_percent, rp.last_opened_at ${from}
     JOIN reading_progress rp ON rp.resource_id=r.id AND rp.user_id=${uid}
     WHERE ${vis} AND ${where} ORDER BY ${order} LIMIT ${limit}`, q.params);
}

meRouter.get('/continue', h(async (req, res) => {
  const rows = await progressList(req, 'rp.percent BETWEEN 1 AND 99', 'rp.last_opened_at DESC', 8);
  res.json({ items: await decorate(rows, req.user!.id) });
}));

meRouter.get('/recent', h(async (req, res) => {
  const rows = await progressList(req, 'TRUE', 'rp.last_opened_at DESC', 10);
  res.json({ items: await decorate(rows, req.user!.id) });
}));

// ---------- popular / recommended ----------
meRouter.get('/popular', h(async (req, res) => {
  const u = req.user!;
  const q = new Q();
  const from = resFrom(q, uiLang(req));
  const { where } = resourceWhere(u, {}, q);
  const rows = await query(`SELECT ${RES_COLS} ${from} WHERE ${where.join(' AND ')} ORDER BY r.views DESC, r.id LIMIT 8`, q.params);
  res.json({ items: await decorate(rows, u.id) });
}));

/** "Recommended for you": grade-appropriate resources the student has not opened yet. */
meRouter.get('/recommended', h(async (req, res) => {
  const u = req.user!;
  const q = new Q();
  const from = resFrom(q, uiLang(req));
  const grade = u.class_id ? (await one<any>('SELECT grade FROM classes WHERE id=$1', [u.class_id]))?.grade : null;
  const f: any = grade ? { class: String(grade) } : {};
  const { where } = resourceWhere(u, f, q);
  const uid = q.add(u.id);
  const rows = await query(
    `SELECT ${RES_COLS} ${from} WHERE ${where.join(' AND ')}
     AND NOT EXISTS (SELECT 1 FROM reading_progress rp WHERE rp.resource_id=r.id AND rp.user_id=${uid})
     ORDER BY r.views DESC, r.created_at DESC LIMIT 8`, q.params);
  res.json({ items: await decorate(rows, u.id) });
}));

// ---------- learning summary (kept deliberately simple and encouraging) ----------
meRouter.get('/learning', h(async (req, res) => {
  const u = req.user!;
  const s = await one<any>(
    `SELECT (SELECT COUNT(*) FROM reading_progress WHERE user_id=$1)::int AS opened,
            (SELECT COUNT(*) FROM reading_progress WHERE user_id=$1 AND percent >= 100)::int AS finished,
            (SELECT COUNT(*) FROM quiz_attempts WHERE user_id=$1)::int AS quizzes,
            (SELECT COALESCE(ROUND(100.0*SUM(score)/NULLIF(SUM(total),0)),0) FROM quiz_attempts WHERE user_id=$1)::int AS avg_score,
            (SELECT COUNT(*) FROM knowledge_posts WHERE author_id=$1 AND status='approved')::int AS shared,
            (SELECT COUNT(*) FROM bookmarks WHERE user_id=$1)::int AS bookmarks`, [u.id]);
  const days = await query<any>(
    `SELECT DISTINCT d::date AS day FROM (
       SELECT last_opened_at AS d FROM reading_progress WHERE user_id=$1
       UNION ALL SELECT created_at FROM quiz_attempts WHERE user_id=$1) x
     WHERE d > now() - interval '30 days' ORDER BY day DESC`, [u.id]);
  // streak = consecutive days (ending today or yesterday) with any activity
  let streak = 0;
  const set = new Set(days.map((d) => new Date(d.day).toISOString().slice(0, 10)));
  const cur = new Date();
  if (!set.has(cur.toISOString().slice(0, 10))) cur.setDate(cur.getDate() - 1);
  while (set.has(cur.toISOString().slice(0, 10))) { streak++; cur.setDate(cur.getDate() - 1); }
  const attempts = await query(
    `SELECT a.id, a.score, a.total, a.created_at, z.id AS quiz_id, z.title FROM quiz_attempts a JOIN quizzes z ON z.id=a.quiz_id
     WHERE a.user_id=$1 ORDER BY a.created_at DESC LIMIT 8`, [u.id]);
  const myPosts = await query(
    `SELECT id, title, status, category, review_note, created_at FROM knowledge_posts WHERE author_id=$1 ORDER BY created_at DESC LIMIT 20`, [u.id]);
  res.json({ ...s, streak, attempts, my_posts: myPosts });
}));

// ---------- notifications ----------
meRouter.get('/notifications', h(async (req, res) => {
  const items = await query(
    `SELECT id, kind, payload, link, is_read, created_at FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30`, [req.user!.id]);
  const unread = (await one<any>('SELECT COUNT(*)::int AS n FROM notifications WHERE user_id=$1 AND NOT is_read', [req.user!.id]))!.n;
  res.json({ items, unread });
}));

meRouter.post('/notifications/read', h(async (req, res) => {
  const b = parse(z.object({ ids: z.array(z.number().int()).optional() }), req.body ?? {});
  if (b.ids?.length) await query('UPDATE notifications SET is_read=TRUE WHERE user_id=$1 AND id = ANY($2)', [req.user!.id, b.ids]);
  else await query('UPDATE notifications SET is_read=TRUE WHERE user_id=$1', [req.user!.id]);
  res.json({ ok: true });
}));

// ---------- search ----------
meRouter.get('/search', h(async (req, res) => {
  const u = req.user!;
  const ui = uiLang(req);
  const type = String(req.query.type ?? 'all');
  const f: any = { q: req.query.q, subject: req.query.subject, class: req.query.class, lang: req.query.lang, type: undefined };
  const out: any = { resources: [], stories: [], posts: [], quizzes: [] };
  const toks = tokens(req.query.q);

  if (type === 'all' || type === 'resources' || type === 'stories') {
    const q = new Q();
    const from = resFrom(q, ui);
    const { where, score } = resourceWhere(u, f, q);
    if (type === 'stories') where.push(`r.resource_type = 'story'`);
    const rows = await query(`SELECT ${RES_COLS} ${from} WHERE ${where.join(' AND ')} ORDER BY (${score}) DESC, r.views DESC LIMIT 40`, q.params);
    const dec = await decorate(rows, u.id);
    out.stories = dec.filter((r) => r.resource_type === 'story');
    out.resources = dec.filter((r) => r.resource_type !== 'story');
  }
  if ((type === 'all' || type === 'posts') && toks.length) {
    const q = new Q();
    const conds = toks.map((t) => { const p = q.add(likeFor(t)); return `(p.title ILIKE ${p} OR p.body ILIKE ${p})`; });
    out.posts = await query(
      `SELECT p.id, p.title, p.category, p.language, p.published_at, split_part(a.full_name,' ',1) AS author_first,
              left(p.body, 140) AS excerpt
       FROM knowledge_posts p JOIN users a ON a.id=p.author_id
       WHERE p.status='approved' AND (${conds.join(' OR ')}) ORDER BY p.published_at DESC LIMIT 20`, q.params);
  }
  if ((type === 'all' || type === 'quizzes') && toks.length) {
    const q = new Q();
    const vis = quizVisible(u, 'z', q);
    const conds = toks.map((t) => { const p = q.add(likeFor(t)); return `(z.title ILIKE ${p} OR z.description ILIKE ${p} OR s.name_en ILIKE ${p} OR s.name_kn ILIKE ${p})`; });
    out.quizzes = await query(
      `SELECT z.id, z.title, z.description, z.kind, z.language, z.class_from, z.class_to, s.name_kn AS subject_kn, s.name_en AS subject_en, s.color AS subject_color
       FROM quizzes z JOIN subjects s ON s.id=z.subject_id
       WHERE ${vis} AND (${conds.join(' OR ')}) ORDER BY z.created_at DESC LIMIT 20`, q.params);
  }
  res.json(out);
}));

meRouter.get('/search/suggest', h(async (req, res) => {
  const u = req.user!;
  const tk = tokens(req.query.q);
  if (!tk.length) return res.json({ items: [] });
  const q = new Q();
  const p = q.add(`%${tk[tk.length - 1]}%`);
  const vis = resourceVisible(u, 'r', q);
  const rows = await query<any>(
    `SELECT DISTINCT x.title FROM resource_languages x JOIN resources r ON r.id=x.resource_id
     WHERE ${vis} AND x.title ILIKE ${p} ORDER BY x.title LIMIT 6`, q.params);
  const subj = await query<any>(
    `SELECT name_kn, name_en FROM subjects WHERE name_en ILIKE $1 OR name_kn ILIKE $1 LIMIT 3`, [`%${tk[tk.length - 1]}%`]);
  const items = [...subj.map((s) => (req.query.ui === 'en' ? s.name_en : s.name_kn)), ...rows.map((r) => r.title)];
  res.json({ items: [...new Set(items)].slice(0, 8) });
}));
