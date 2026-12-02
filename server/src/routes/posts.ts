import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { config } from '../config';
import { one, query, tx } from '../db';
import { AppError, Q, cleanStr, h, paging, parse, tokens, likeFor } from '../lib/util';
import { authenticate, requireRole, MODERATORS, type AuthUser } from '../middleware/auth';
import { removeFile, signedUrls, uploadFile } from '../lib/storage';
import { randomName, validateUpload } from '../lib/files';
import { notifyModerators, notifyUser } from '../lib/notify';
import { teacherScope } from '../lib/access';

export const postsRouter = Router();
export const moderationRouter = Router();
export const reportsRouter = Router();
postsRouter.use(authenticate);
moderationRouter.use(authenticate, requireRole(...MODERATORS));
reportsRouter.use(authenticate);

const CATEGORIES = ['fact', 'article', 'project', 'drawing', 'experiment', 'question', 'discovery'] as const;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxImageBytes, files: 1, fields: 10 } });

const isModerator = (u: AuthUser) => u.role !== 'student';
const sameSchool = (u: AuthUser, schoolId: number) => u.role === 'platform_admin' || u.school_id === schoolId;

const POST_SELECT = `
  p.id, p.title, p.body, p.category, p.language, p.image_path, p.image_alt, p.status, p.featured, p.review_note,
  p.created_at, p.published_at, p.author_id, p.school_id,
  split_part(a.full_name,' ',1) AS author_first, c.grade AS author_grade, a.role AS author_role,
  (SELECT COUNT(*) FROM post_reactions WHERE post_id=p.id)::int AS likes,
  (SELECT COUNT(*) FROM post_comments WHERE post_id=p.id AND status='approved')::int AS comments,`;

async function decoratePosts(rows: any[], userId: number) {
  if (!rows.length) return rows;
  const ids = rows.map((r) => r.id);
  const [liked, bm, imgs] = await Promise.all([
    query('SELECT post_id FROM post_reactions WHERE user_id=$1 AND post_id = ANY($2)', [userId, ids]),
    query(`SELECT item_id FROM bookmarks WHERE user_id=$1 AND item_type='post' AND item_id = ANY($2)`, [userId, ids]),
    signedUrls(rows.map((r) => r.image_path), 3600),
  ]);
  const ls = new Set(liked.map((l: any) => l.post_id));
  const bs = new Set(bm.map((b: any) => b.item_id));
  return rows.map((r, i) => {
    const { image_path, school_id, ...rest } = r;
    return { ...rest, image_url: imgs[i], liked: ls.has(r.id), bookmarked: bs.has(r.id) };
  });
}

// ---------- feed ----------
postsRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const { page, pageSize, offset } = paging(req.query, 12);
  const q = new Q();
  const where = [`p.status='approved'`];
  if (req.query.category && CATEGORIES.includes(req.query.category as any)) where.push(`p.category=${q.add(req.query.category)}::post_category`);
  if (req.query.lang) where.push(`p.language=${q.add(req.query.lang)}`);
  if (req.query.featured === '1') where.push('p.featured');
  const toks = tokens(req.query.q);
  if (toks.length) where.push('(' + toks.map((t) => { const p = q.add(likeFor(t)); return `(p.title ILIKE ${p} OR p.body ILIKE ${p})`; }).join(' OR ') + ')');
  const base = `FROM knowledge_posts p JOIN users a ON a.id=p.author_id LEFT JOIN classes c ON c.id=a.class_id WHERE ${where.join(' AND ')}`;
  const total = (await one<any>(`SELECT COUNT(*)::int AS n ${base}`, q.params))!.n;
  const rows = await query(`SELECT ${POST_SELECT} 1 AS _x ${base} ORDER BY p.featured DESC, p.published_at DESC, p.id DESC LIMIT ${pageSize} OFFSET ${offset}`, q.params);
  res.json({ items: await decoratePosts(rows, u.id), total, page, pageSize });
}));

postsRouter.get('/mine', h(async (req, res) => {
  const rows = await query(
    `SELECT ${POST_SELECT} 1 AS _x FROM knowledge_posts p JOIN users a ON a.id=p.author_id LEFT JOIN classes c ON c.id=a.class_id
     WHERE p.author_id=$1 ORDER BY p.created_at DESC`, [req.user!.id]);
  res.json({ items: await decoratePosts(rows, req.user!.id) });
}));

async function loadPost(id: number, u: AuthUser) {
  const row = await one<any>(
    `SELECT ${POST_SELECT} 1 AS _x FROM knowledge_posts p JOIN users a ON a.id=p.author_id LEFT JOIN classes c ON c.id=a.class_id WHERE p.id=$1`, [id]);
  if (!row) throw new AppError(404, 'Post not found', 'not_found');
  const can = row.status === 'approved' || row.author_id === u.id || (isModerator(u) && sameSchool(u, row.school_id));
  if (!can) throw new AppError(404, 'Post not found', 'not_found');
  return row;
}

postsRouter.get('/:id(\\d+)', h(async (req, res) => {
  const row = await loadPost(Number(req.params.id), req.user!);
  const [item] = await decoratePosts([row], req.user!.id);
  res.json({ ...item, can_moderate: isModerator(req.user!) && sameSchool(req.user!, row.school_id) });
}));

// ---------- create ----------
const postSchema = z.object({
  title: cleanStr(3, 120),
  body: cleanStr(10, 5000),
  category: z.enum(CATEGORIES),
  language: z.enum(['kn', 'en']),
  image_alt: cleanStr(0, 200).optional(),
});

postsRouter.post('/', upload.single('image'), h(async (req, res) => {
  const u = req.user!;
  if (!u.school_id) throw new AppError(403, 'Only school members can post', 'forbidden');
  const b = parse(postSchema, req.body);
  let imagePath: string | null = null;
  if (req.file) {
    let mime: string;
    try { mime = validateUpload('image', req.file.originalname, req.file.mimetype, req.file.buffer); }
    catch (e: any) { throw new AppError(400, e.message + ' (use PNG, JPG or WEBP)', 'bad_file'); }
    imagePath = randomName('posts', mime);
    await uploadFile(imagePath, req.file.buffer, mime);
  }
  const auto = isModerator(u);
  const id = await tx(async (c) => {
    const r = await c.query(
      `INSERT INTO knowledge_posts(author_id, school_id, title, body, category, language, image_path, image_alt, status, published_at, reviewed_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, ${auto ? 'now()' : 'NULL'}, ${auto ? '$1' : 'NULL'}) RETURNING id`,
      [u.id, u.school_id, b.title, b.body, b.category, b.language, imagePath, b.image_alt ?? null, auto ? 'approved' : 'pending']);
    if (!auto) await c.query(
      `INSERT INTO moderation_requests(entity_type, entity_id, school_id, class_id) VALUES ('post',$1,$2,$3)`, [r.rows[0].id, u.school_id, u.class_id]);
    return r.rows[0].id as number;
  });
  if (!auto) await notifyModerators(u.school_id, 'post_pending', { title: b.title }, '/teacher/moderation');
  res.status(201).json({ id, status: auto ? 'approved' : 'pending' });
}));

postsRouter.delete('/:id(\\d+)', h(async (req, res) => {
  const u = req.user!;
  const row = await loadPost(Number(req.params.id), u);
  const mod = isModerator(u) && sameSchool(u, row.school_id);
  if (row.author_id !== u.id && !mod) throw new AppError(403, 'You cannot delete this post', 'forbidden');
  await query('DELETE FROM knowledge_posts WHERE id=$1', [row.id]);
  await query(`DELETE FROM moderation_requests WHERE entity_type='post' AND entity_id=$1`, [row.id]);
  await removeFile(row.image_path);
  res.json({ ok: true });
}));

postsRouter.post('/:id(\\d+)/react', h(async (req, res) => {
  const u = req.user!;
  const id = Number(req.params.id);
  const p = await one<any>(`SELECT id FROM knowledge_posts WHERE id=$1 AND status='approved'`, [id]);
  if (!p) throw new AppError(404, 'Post not found', 'not_found');
  const del = await query('DELETE FROM post_reactions WHERE post_id=$1 AND user_id=$2 RETURNING 1', [id, u.id]);
  if (!del.length) await query('INSERT INTO post_reactions(post_id, user_id) VALUES ($1,$2)', [id, u.id]);
  const likes = (await one<any>('SELECT COUNT(*)::int AS n FROM post_reactions WHERE post_id=$1', [id]))!.n;
  res.json({ liked: !del.length, likes });
}));

postsRouter.patch('/:id(\\d+)/feature', requireRole(...MODERATORS), h(async (req, res) => {
  const { featured } = parse(z.object({ featured: z.boolean() }), req.body);
  const row = await loadPost(Number(req.params.id), req.user!);
  if (!sameSchool(req.user!, row.school_id)) throw new AppError(403, 'Not your school', 'forbidden');
  if (row.status !== 'approved') throw new AppError(400, 'Only approved posts can be featured', 'validation');
  await query('UPDATE knowledge_posts SET featured=$1 WHERE id=$2', [featured, row.id]);
  res.json({ ok: true });
}));

// ---------- comments (always moderated for students) ----------
postsRouter.get('/:id(\\d+)/comments', h(async (req, res) => {
  const u = req.user!;
  const post = await loadPost(Number(req.params.id), u);
  const rows = await query(
    `SELECT cm.id, cm.body, cm.status, cm.created_at, split_part(a.full_name,' ',1) AS author_first, a.role AS author_role, (cm.author_id=$2) AS mine
     FROM post_comments cm JOIN users a ON a.id=cm.author_id
     WHERE cm.post_id=$1 AND (cm.status='approved' OR cm.author_id=$2) ORDER BY cm.created_at`, [post.id, u.id]);
  res.json({ items: rows });
}));

postsRouter.post('/:id(\\d+)/comments', h(async (req, res) => {
  const u = req.user!;
  if (!u.school_id) throw new AppError(403, 'Only school members can comment', 'forbidden');
  const post = await loadPost(Number(req.params.id), u);
  if (post.status !== 'approved') throw new AppError(400, 'Comments are open only on published posts', 'validation');
  const { body } = parse(z.object({ body: cleanStr(2, 500) }), req.body);
  const auto = isModerator(u);
  const row = await one<any>(
    `INSERT INTO post_comments(post_id, author_id, school_id, body, status) VALUES ($1,$2,$3,$4,$5) RETURNING id, status`,
    [post.id, u.id, u.school_id, body, auto ? 'approved' : 'pending']);
  if (!auto) {
    await query(`INSERT INTO moderation_requests(entity_type, entity_id, school_id, class_id) VALUES ('comment',$1,$2,$3)`, [row.id, u.school_id, u.class_id]);
    await notifyModerators(u.school_id, 'comment_pending', { title: post.title }, '/teacher/moderation');
  } else if (post.author_id !== u.id) {
    await notifyUser(post.author_id, 'comment_new', { title: post.title }, `/knowledge/${post.id}`);
  }
  res.status(201).json({ id: row.id, status: row.status });
}));

postsRouter.delete('/comments/:cid(\\d+)', h(async (req, res) => {
  const u = req.user!;
  const cm = await one<any>('SELECT * FROM post_comments WHERE id=$1', [req.params.cid]);
  if (!cm) throw new AppError(404, 'Not found', 'not_found');
  if (cm.author_id !== u.id && !(isModerator(u) && sameSchool(u, cm.school_id))) throw new AppError(403, 'Not allowed', 'forbidden');
  await query('DELETE FROM post_comments WHERE id=$1', [cm.id]);
  await query(`DELETE FROM moderation_requests WHERE entity_type='comment' AND entity_id=$1`, [cm.id]);
  res.json({ ok: true });
}));

// ---------- moderation queue ----------
moderationRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const status = ['pending', 'approved', 'rejected'].includes(String(req.query.status)) ? String(req.query.status) : 'pending';
  const q = new Q();
  const where = [`m.status=${q.add(status)}::post_status`];
  if (u.role !== 'platform_admin') where.push(`m.school_id=${q.add(u.school_id)}`);
  const scope = await teacherScope(u, query);
  if (scope) where.push(`m.class_id = ANY(${q.add(scope)})`);
  if (req.query.type === 'post' || req.query.type === 'comment') where.push(`m.entity_type=${q.add(req.query.type)}`);
  const rows = await query<any>(
    `SELECT m.id, m.entity_type, m.entity_id, m.status, m.note, m.created_at, m.decided_at,
            p.title AS post_title, p.body AS post_body, p.category, p.language, p.image_path, p.image_alt, p.featured,
            cm.body AS comment_body, cp.title AS comment_post_title, cp.id AS comment_post_id,
            COALESCE(pa.full_name, ca.full_name) AS author_name, COALESCE(pc.grade, cc.grade) AS author_grade
     FROM moderation_requests m
     LEFT JOIN knowledge_posts p ON m.entity_type='post' AND p.id=m.entity_id
     LEFT JOIN users pa ON pa.id=p.author_id LEFT JOIN classes pc ON pc.id=pa.class_id
     LEFT JOIN post_comments cm ON m.entity_type='comment' AND cm.id=m.entity_id
     LEFT JOIN knowledge_posts cp ON cp.id=cm.post_id
     LEFT JOIN users ca ON ca.id=cm.author_id LEFT JOIN classes cc ON cc.id=ca.class_id
     WHERE ${where.join(' AND ')} ORDER BY m.created_at DESC LIMIT 100`, q.params);
  const imgs = await signedUrls(rows.map((r) => r.image_path), 3600);
  res.json({ items: rows.map((r, i) => { const { image_path, ...rest } = r; return { ...rest, image_url: imgs[i] }; }) });
}));

moderationRouter.post('/:id(\\d+)/decision', h(async (req, res) => {
  const u = req.user!;
  const b = parse(z.object({
    decision: z.enum(['approve', 'reject']),
    note: cleanStr(0, 300).optional(),
    featured: z.boolean().optional(),
  }), req.body);
  const m = await one<any>('SELECT * FROM moderation_requests WHERE id=$1', [req.params.id]);
  if (!m || !sameSchool(u, m.school_id)) throw new AppError(404, 'Request not found', 'not_found');
  const status = b.decision === 'approve' ? 'approved' : 'rejected';
  await tx(async (c) => {
    await c.query('UPDATE moderation_requests SET status=$1, reviewer_id=$2, note=$3, decided_at=now() WHERE id=$4', [status, u.id, b.note ?? null, m.id]);
    if (m.entity_type === 'post') {
      await c.query(
        `UPDATE knowledge_posts SET status=$1::post_status, review_note=$2, reviewed_by=$3, featured=$4,
           published_at=CASE WHEN $1::text='approved' THEN COALESCE(published_at, now()) ELSE NULL END WHERE id=$5`,
        [status, b.note ?? null, u.id, status === 'approved' && !!b.featured, m.entity_id]);
    } else {
      await c.query('UPDATE post_comments SET status=$1 WHERE id=$2', [status, m.entity_id]);
    }
  });
  // tell the author
  if (m.entity_type === 'post') {
    const p = await one<any>('SELECT author_id, title FROM knowledge_posts WHERE id=$1', [m.entity_id]);
    if (p) await notifyUser(p.author_id, status === 'approved' ? 'post_approved' : 'post_rejected', { title: p.title, note: b.note ?? '' }, status === 'approved' ? `/knowledge/${m.entity_id}` : '/learning');
  } else {
    const cm = await one<any>('SELECT author_id, post_id FROM post_comments WHERE id=$1', [m.entity_id]);
    if (cm) await notifyUser(cm.author_id, status === 'approved' ? 'comment_approved' : 'comment_rejected', { note: b.note ?? '' }, `/knowledge/${cm.post_id}`);
  }
  res.json({ ok: true, status });
}));

// ---------- reports ----------
reportsRouter.post('/', h(async (req, res) => {
  const u = req.user!;
  const b = parse(z.object({
    entity_type: z.enum(['post', 'comment', 'resource']),
    entity_id: z.coerce.number().int().positive(),
    reason: z.enum(['inappropriate', 'wrong_info', 'copyright', 'bullying', 'other']),
    details: cleanStr(0, 500).default(''),
  }), req.body);
  const table = b.entity_type === 'post' ? 'knowledge_posts' : b.entity_type === 'comment' ? 'post_comments' : 'resources';
  const exists = await one(`SELECT id FROM ${table} WHERE id=$1`, [b.entity_id]);
  if (!exists) throw new AppError(404, 'Content not found', 'not_found');
  const dup = await one(`SELECT id FROM reports WHERE reporter_id=$1 AND entity_type=$2 AND entity_id=$3 AND status='open'`, [u.id, b.entity_type, b.entity_id]);
  if (dup) return res.json({ id: dup.id, duplicate: true });
  const row = await one<any>(
    `INSERT INTO reports(reporter_id, school_id, entity_type, entity_id, reason, details) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [u.id, u.school_id, b.entity_type, b.entity_id, b.reason, b.details]);
  if (u.school_id) await notifyModerators(u.school_id, 'report_new', { type: b.entity_type }, '/teacher/moderation');
  res.status(201).json({ id: row.id });
}));

reportsRouter.get('/', requireRole(...MODERATORS), h(async (req, res) => {
  const u = req.user!;
  const q = new Q();
  const where = [`r.status=${q.add(req.query.status === 'closed' ? 'resolved' : 'open')}`];
  if (req.query.status === 'closed') where[0] = `r.status IN ('resolved','dismissed')`;
  if (u.role !== 'platform_admin') where.push(`r.school_id=${q.add(u.school_id)}`);
  const rows = await query<any>(
    `SELECT r.*, split_part(rep.full_name,' ',1) AS reporter_first,
            CASE r.entity_type
              WHEN 'post' THEN (SELECT title FROM knowledge_posts WHERE id=r.entity_id)
              WHEN 'comment' THEN (SELECT left(body,120) FROM post_comments WHERE id=r.entity_id)
              ELSE (SELECT title FROM resource_languages WHERE resource_id=r.entity_id ORDER BY language LIMIT 1) END AS summary
     FROM reports r JOIN users rep ON rep.id=r.reporter_id WHERE ${where.join(' AND ')} ORDER BY r.created_at DESC LIMIT 100`, q.params);
  res.json({ items: rows });
}));

reportsRouter.post('/:id(\\d+)/resolve', requireRole(...MODERATORS), h(async (req, res) => {
  const u = req.user!;
  const b = parse(z.object({ action: z.enum(['remove', 'dismiss', 'resolve']), note: cleanStr(0, 300).default('') }), req.body);
  const r = await one<any>('SELECT * FROM reports WHERE id=$1', [req.params.id]);
  if (!r || (u.role !== 'platform_admin' && r.school_id !== u.school_id)) throw new AppError(404, 'Report not found', 'not_found');
  if (b.action === 'remove') {
    if (r.entity_type === 'post') {
      await query(`UPDATE knowledge_posts SET status='rejected', featured=FALSE, review_note=$2 WHERE id=$1`, [r.entity_id, b.note || 'Removed after report']);
      await query(`UPDATE moderation_requests SET status='rejected' WHERE entity_type='post' AND entity_id=$1`, [r.entity_id]);
    } else if (r.entity_type === 'comment') {
      await query(`UPDATE post_comments SET status='rejected' WHERE id=$1`, [r.entity_id]);
      await query(`UPDATE moderation_requests SET status='rejected' WHERE entity_type='comment' AND entity_id=$1`, [r.entity_id]);
    } else {
      // Teachers can only hide their school's own resources; global ones go to the platform admin
      const res0 = await one<any>('SELECT school_id FROM resources WHERE id=$1', [r.entity_id]);
      if (u.role !== 'platform_admin' && res0?.school_id !== u.school_id) throw new AppError(403, 'This is platform content - the platform admin will review it', 'forbidden');
      await query(`UPDATE resources SET visibility='private' WHERE id=$1`, [r.entity_id]);
    }
  }
  await query(
    `UPDATE reports SET status=$1, resolved_by=$2, resolution=$3, resolved_at=now() WHERE id=$4`,
    [b.action === 'dismiss' ? 'dismissed' : 'resolved', u.id, b.action + (b.note ? ': ' + b.note : ''), r.id]);
  res.json({ ok: true });
}));
