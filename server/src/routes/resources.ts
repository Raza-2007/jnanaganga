import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { config } from '../config';
import { one, query, tx } from '../db';
import { AppError, Q, cleanStr, h, paging, parse } from '../lib/util';
import { authenticate, requireRole, STAFF } from '../middleware/auth';
import { RES_COLS, decorate, resFrom, resourceWhere } from '../lib/resources';
import { canManageResource, resourceVisible } from '../lib/access';
import { probeFile, removeFile, signedUrl, uploadFile } from '../lib/storage';
import { randomName, validateUpload } from '../lib/files';
import { notifyClass } from '../lib/notify';

export const resourcesRouter = Router();
resourcesRouter.use(authenticate);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 8, fields: 20 },
});
const fileFields = upload.fields([
  { name: 'file_kn', maxCount: 1 }, { name: 'file_en', maxCount: 1 },
  { name: 'audio_kn', maxCount: 1 }, { name: 'audio_en', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
]);

const TYPES = ['pdf_book', 'pdf_notes', 'presentation', 'image', 'video', 'audio', 'worksheet', 'story'] as const;
const DOC_TYPES = ['pdf_book', 'pdf_notes', 'presentation', 'worksheet'];

const metaSchema = z.object({
  subject_id: z.coerce.number().int().positive(),
  resource_type: z.enum(TYPES),
  class_from: z.coerce.number().int().min(1).max(10),
  class_to: z.coerce.number().int().min(1).max(10),
  author_name: cleanStr(2, 80).optional(),
  visibility: z.enum(['public', 'school', 'private']).default('school'),
  allow_download: z.coerce.boolean().default(true),
  collection_ids: z.array(z.number().int()).default([]),
  remove_languages: z.array(z.enum(['kn', 'en'])).default([]),
  uploads: z.record(z.string(), z.object({ path: z.string().max(300), name: z.string().max(200), mime: z.string().max(100) })).optional(),
  variants: z.array(z.object({
    language: z.enum(['kn', 'en']),
    title: cleanStr(2, 150),
    description: cleanStr(0, 1000).default(''),
    body: z.string().max(60000).optional(),
  })).min(1).max(2),
}).refine((m) => m.class_from <= m.class_to, { message: 'class_from must not exceed class_to' });

// ---------- list ----------
resourcesRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const lang = req.query.ui === 'en' ? 'en' : 'kn';
  const { page, pageSize, offset } = paging(req.query);
  const q = new Q();
  const from = resFrom(q, lang);
  const { where, score } = resourceWhere(u, req.query as any, q);
  const sort = String(req.query.sort ?? (req.query.q ? 'relevance' : 'latest'));
  const order = sort === 'popular' ? 'r.views DESC, r.id DESC'
    : sort === 'relevance' && score !== '0' ? `(${score}) DESC, r.views DESC` : 'r.created_at DESC, r.id DESC';
  const total = (await one<any>(`SELECT COUNT(*)::int AS n ${from} WHERE ${where.join(' AND ')}`, q.params))!.n;
  const rows = await query(
    `SELECT ${RES_COLS} ${from} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ${pageSize} OFFSET ${offset}`, q.params);
  res.json({ items: await decorate(rows, u.id), total, page, pageSize });
}));

// ---------- detail ----------
async function loadVisible(id: number, u: any, lang = 'kn') {
  const q = new Q();
  const from = resFrom(q, lang);
  const idp = q.add(id);
  const vis = resourceVisible(u, 'r', q);
  const row = await one(`SELECT ${RES_COLS}, r.license, r.downloads ${from} WHERE r.id=${idp} AND ${vis}`, q.params);
  if (!row) throw new AppError(404, 'Resource not found', 'not_found');
  return row;
}

resourcesRouter.get('/:id(\\d+)', h(async (req, res) => {
  const id = Number(req.params.id);
  const lang = req.query.ui === 'en' ? 'en' : 'kn';
  const row = await loadVisible(id, req.user, lang);
  const [item] = await decorate([row], req.user!.id);
  const variants = await query(
    `SELECT language, title, description, mime_type, size_bytes, (file_path IS NOT NULL) AS has_file,
            (audio_path IS NOT NULL) AS has_audio, (body IS NOT NULL) AS has_body, body
     FROM resource_languages WHERE resource_id=$1 ORDER BY language`, [id]);
  const manage = canManageResource(req.user!, row as any);
  // the story text is only sent to the people who can edit it; everyone else reads it through /access
  variants.forEach((v: any) => { if (!manage) delete v.body; });
  const collections = await query(
    `SELECT c.id, c.slug, c.name_kn, c.name_en FROM resource_category_map m JOIN resource_categories c ON c.id=m.category_id WHERE m.resource_id=$1`, [id]);
  const recs = await query(
    `SELECT n.note, u.full_name AS teacher FROM recommendations n JOIN users u ON u.id=n.teacher_id
     WHERE n.resource_id=$1 AND n.school_id=$2 ORDER BY n.created_at DESC LIMIT 3`, [id, req.user!.school_id]);
  res.json({ ...item, variants, collections, recommendations: recs, can_manage: manage });
}));

// ---------- open / download (access) ----------
resourcesRouter.get('/:id(\\d+)/access', h(async (req, res) => {
  const u = req.user!;
  const id = Number(req.params.id);
  const row: any = await loadVisible(id, u);
  const wantDownload = req.query.download === '1';
  if (wantDownload && !row.allow_download && row.resource_type !== 'story' && !canManageResource(u, row)) throw new AppError(403, 'Download is not allowed for this resource', 'forbidden');
  const variants = await query<any>('SELECT * FROM resource_languages WHERE resource_id=$1', [id]);
  const lang = String(req.query.lang ?? '');
  const v = variants.find((x) => x.language === lang) ?? variants.find((x) => x.language === u.preferred_language) ?? variants[0];
  if (!v) throw new AppError(404, 'No content available', 'not_found');

  if (!wantDownload) {
    await query('UPDATE resources SET views = views + 1 WHERE id=$1', [id]);
    await query('INSERT INTO resource_views(user_id, school_id, resource_id, language) VALUES ($1,$2,$3,$4)', [u.id, u.school_id, id, v.language]);
    await query(
      `INSERT INTO reading_progress(user_id, resource_id, language) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, resource_id) DO UPDATE SET last_opened_at=now(), language=EXCLUDED.language`, [u.id, id, v.language]);
  } else {
    await query('UPDATE resources SET downloads = downloads + 1 WHERE id=$1', [id]);
  }
  const progress = await one('SELECT percent, position FROM reading_progress WHERE user_id=$1 AND resource_id=$2', [u.id, id]);
  res.json({
    id, type: row.resource_type, language: v.language, title: v.title, mime: v.mime_type, size: v.size_bytes,
    url: await signedUrl(v.file_path, 1800),
    audio_url: await signedUrl(v.audio_path, 1800),
    body: v.body ?? null,
    allow_download: row.allow_download,
    progress,
    languages: variants.map((x) => x.language),
  });
}));

resourcesRouter.post('/:id(\\d+)/progress', h(async (req, res) => {
  const id = Number(req.params.id);
  await loadVisible(id, req.user);
  const b = parse(z.object({
    language: z.enum(['kn', 'en']).default('kn'),
    percent: z.coerce.number().int().min(0).max(100),
    position: z.coerce.number().int().min(0).max(1_000_000).default(0),
  }), req.body);
  await query(
    `INSERT INTO reading_progress(user_id, resource_id, language, percent, position) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (user_id, resource_id) DO UPDATE SET percent=GREATEST(EXCLUDED.percent, CASE WHEN EXCLUDED.percent=0 THEN 0 ELSE reading_progress.percent END),
       position=EXCLUDED.position, language=EXCLUDED.language, last_opened_at=now()`,
    [req.user!.id, id, b.language, b.percent, b.position]);
  res.json({ ok: true });
}));

// ---------- create / update / delete (staff) ----------
type Incoming = { slot: string; name: string; mime: string; size: number; buffer?: Buffer; path?: string };

/** Collect files from a multipart request (local/dev) or from files the browser already put in Storage. */
async function incomingFiles(req: any, uploads: Record<string, { path: string; name: string; mime: string }> | undefined): Promise<Incoming[]> {
  const out: Incoming[] = [];
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  for (const [slot, arr] of Object.entries(files)) {
    const f = arr[0];
    out.push({ slot, name: f.originalname, mime: f.mimetype, size: f.size, buffer: f.buffer });
  }
  for (const [slot, ref] of Object.entries(uploads ?? {})) {
    // only files this user uploaded through /api/uploads/sign
    if (!ref.path.startsWith(`uploads/${req.user!.id}/`)) throw new AppError(400, 'Unknown upload', 'bad_file');
    const probe = await probeFile(ref.path);
    if (!probe) throw new AppError(400, 'Uploaded file was not found. Please try again.', 'bad_file');
    out.push({ slot, name: ref.name, mime: ref.mime, size: probe.size, buffer: probe.head, path: ref.path });
  }
  return out;
}

async function saveFiles(req: any, type: string, subjectDirId: string, uploads?: Record<string, { path: string; name: string; mime: string }>) {
  const out: Record<string, { path: string; mime: string; size: number }> = {};
  const kind = DOC_TYPES.includes(type) ? 'document' : type === 'image' ? 'image' : 'media';
  for (const f of await incomingFiles(req, uploads)) {
    const isAudio = f.slot.startsWith('audio_'), isCover = f.slot === 'cover';
    if (!/^(file_(kn|en)|audio_(kn|en)|cover)$/.test(f.slot)) continue;
    if (f.slot.startsWith('file_')) {
      if (type === 'story') throw new AppError(400, 'Stories use text, not a file', 'validation');
      if (type === 'video' && !/\.mp4$/i.test(f.name)) throw new AppError(400, 'Videos must be MP4', 'validation');
      if (type === 'audio' && !/\.(mp3|ogg)$/i.test(f.name)) throw new AppError(400, 'Audio must be MP3 or OGG', 'validation');
    }
    const max = isCover ? config.maxImageBytes : config.maxUploadBytes;
    if (f.size > max) { if (f.path) await removeFile(f.path); throw new AppError(413, 'File is too large', 'file_too_large'); }
    let mime: string;
    try { mime = validateUpload(isCover ? 'image' : isAudio ? 'media' : (kind as any), f.name, f.mime, f.buffer!); }
    catch (e: any) { if (f.path) await removeFile(f.path); throw new AppError(400, e.message, 'bad_file'); }
    if (isAudio && !mime.startsWith('audio/')) throw new AppError(400, 'Narration must be an audio file', 'bad_file');
    let p = f.path;
    if (!p) {
      p = randomName(isCover ? 'covers' : isAudio ? `audio/${subjectDirId}` : `resources/${subjectDirId}`, mime);
      await uploadFile(p, f.buffer!, mime);
    }
    out[f.slot] = { path: p, mime, size: f.size };
  }
  return out;
}

function readMeta(req: any) {
  let raw: any;
  try { raw = typeof req.body.meta === 'string' ? JSON.parse(req.body.meta) : req.body.meta; }
  catch { throw new AppError(400, 'meta must be valid JSON', 'validation'); }
  return parse(metaSchema, raw ?? {});
}

function checkVisibility(u: any, v: string) {
  if (v === 'public' && u.role === 'teacher') throw new AppError(403, 'Teachers can share with their school or keep private', 'forbidden');
}

resourcesRouter.post('/', requireRole(...STAFF), fileFields, h(async (req, res) => {
  const u = req.user!;
  const m = readMeta(req);
  checkVisibility(u, m.visibility);
  const subj = await one<any>('SELECT id FROM subjects WHERE id=$1', [m.subject_id]);
  if (!subj) throw new AppError(400, 'Unknown subject', 'validation');
  const saved = await saveFiles(req, m.resource_type, String(m.subject_id), m.uploads);
  for (const v of m.variants) {
    if (m.resource_type === 'story') { if (!v.body || v.body.trim().length < 20) throw new AppError(400, `Story text is required (${v.language})`, 'validation'); }
    else if (!saved[`file_${v.language}`]) throw new AppError(400, `A file is required for language "${v.language}"`, 'validation');
  }
  const id = await tx(async (c) => {
    const r = await c.query(
      `INSERT INTO resources(subject_id, resource_type, class_from, class_to, author_name, uploaded_by, school_id, visibility, allow_download, cover_path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [m.subject_id, m.resource_type, m.class_from, m.class_to, m.author_name ?? u.full_name, u.id,
        u.role === 'platform_admin' ? null : u.school_id, m.visibility, m.allow_download, saved.cover?.path ?? null]);
    const rid = r.rows[0].id;
    for (const v of m.variants) {
      const f = saved[`file_${v.language}`]; const a = saved[`audio_${v.language}`];
      await c.query(
        `INSERT INTO resource_languages(resource_id, language, title, description, file_path, mime_type, size_bytes, body, audio_path)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [rid, v.language, v.title, v.description, f?.path ?? null, f?.mime ?? null, f?.size ?? null, v.body ?? null, a?.path ?? null]);
    }
    for (const cid of m.collection_ids) await c.query('INSERT INTO resource_category_map VALUES ($1,$2) ON CONFLICT DO NOTHING', [rid, cid]);
    return rid;
  });
  if (m.visibility !== 'private' && u.school_id) {
    await notifyClass(u.school_id, null, 'new_resource', { title: m.variants[0].title, id }, `/library/${id}`, u.id);
  }
  res.status(201).json({ id });
}));

resourcesRouter.patch('/:id(\\d+)', requireRole(...STAFF), fileFields, h(async (req, res) => {
  const u = req.user!;
  const id = Number(req.params.id);
  const cur = await one<any>('SELECT * FROM resources WHERE id=$1', [id]);
  if (!cur || !canManageResource(u, cur)) throw new AppError(cur ? 403 : 404, cur ? 'You cannot change this resource' : 'Not found', cur ? 'forbidden' : 'not_found');
  const m = readMeta(req);
  checkVisibility(u, m.visibility);
  const saved = await saveFiles(req, m.resource_type, String(m.subject_id), m.uploads);
  const old = await query<any>('SELECT * FROM resource_languages WHERE resource_id=$1', [id]);
  await tx(async (c) => {
    await c.query(
      `UPDATE resources SET subject_id=$1, resource_type=$2, class_from=$3, class_to=$4, author_name=COALESCE($5, author_name),
         visibility=$6, allow_download=$7, cover_path=COALESCE($8, cover_path) WHERE id=$9`,
      [m.subject_id, m.resource_type, m.class_from, m.class_to, m.author_name ?? null, m.visibility, m.allow_download, saved.cover?.path ?? null, id]);
    for (const v of m.variants) {
      const f = saved[`file_${v.language}`]; const a = saved[`audio_${v.language}`];
      const prev = old.find((o) => o.language === v.language);
      if (!prev && m.resource_type !== 'story' && !f) throw new AppError(400, `A file is required for language "${v.language}"`, 'validation');
      await c.query(
        `INSERT INTO resource_languages(resource_id, language, title, description, file_path, mime_type, size_bytes, body, audio_path)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (resource_id, language) DO UPDATE SET title=EXCLUDED.title, description=EXCLUDED.description,
           file_path=COALESCE(EXCLUDED.file_path, resource_languages.file_path), mime_type=COALESCE(EXCLUDED.mime_type, resource_languages.mime_type),
           size_bytes=COALESCE(EXCLUDED.size_bytes, resource_languages.size_bytes), body=COALESCE(EXCLUDED.body, resource_languages.body),
           audio_path=COALESCE(EXCLUDED.audio_path, resource_languages.audio_path)`,
        [id, v.language, v.title, v.description, f?.path ?? null, f?.mime ?? null, f?.size ?? null, v.body ?? null, a?.path ?? null]);
    }
    for (const lang of m.remove_languages) {
      const remaining = (await c.query('SELECT COUNT(*)::int AS n FROM resource_languages WHERE resource_id=$1', [id])).rows[0].n;
      if (remaining > 1) await c.query('DELETE FROM resource_languages WHERE resource_id=$1 AND language=$2', [id, lang]);
    }
    await c.query('DELETE FROM resource_category_map WHERE resource_id=$1', [id]);
    for (const cid of m.collection_ids) await c.query('INSERT INTO resource_category_map VALUES ($1,$2) ON CONFLICT DO NOTHING', [id, cid]);
  });
  // best-effort cleanup of replaced files
  for (const o of old) {
    const f = saved[`file_${o.language}`]; const a = saved[`audio_${o.language}`];
    if (f && o.file_path) await removeFile(o.file_path);
    if (a && o.audio_path) await removeFile(o.audio_path);
  }
  if (saved.cover && cur.cover_path) await removeFile(cur.cover_path);
  res.json({ ok: true });
}));

resourcesRouter.delete('/:id(\\d+)', requireRole(...STAFF), h(async (req, res) => {
  const id = Number(req.params.id);
  const cur = await one<any>('SELECT * FROM resources WHERE id=$1', [id]);
  if (!cur) throw new AppError(404, 'Not found', 'not_found');
  if (!canManageResource(req.user!, cur)) throw new AppError(403, 'You cannot delete this resource', 'forbidden');
  const files = await query<any>('SELECT file_path, audio_path FROM resource_languages WHERE resource_id=$1', [id]);
  await query('DELETE FROM resources WHERE id=$1', [id]);
  for (const f of files) { await removeFile(f.file_path); await removeFile(f.audio_path); }
  await removeFile(cur.cover_path);
  res.json({ ok: true });
}));

// ---------- recommendations ----------
export const recommendationsRouter = Router();
recommendationsRouter.use(authenticate);

recommendationsRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const lang = req.query.ui === 'en' ? 'en' : 'kn';
  const q = new Q();
  const from = resFrom(q, lang);
  const vis = resourceVisible(u, 'r', q);
  const sid = q.add(u.school_id);
  const cid = q.add(u.class_id);
  const mineOnly = u.role === 'teacher' && req.query.mine === '1' ? ` AND n.teacher_id = ${q.add(u.id)}` : '';
  const classPart = u.role === 'student' ? ` AND (n.class_id IS NULL OR n.class_id = ${cid})` : '';
  const rows = await query(
    `SELECT ${RES_COLS}, n.id AS rec_id, n.note, n.created_at AS recommended_at, tu.full_name AS teacher_name, n.class_id AS rec_class_id
     ${from} JOIN recommendations n ON n.resource_id = r.id JOIN users tu ON tu.id = n.teacher_id
     WHERE n.school_id = ${sid} AND ${vis}${classPart}${mineOnly}
     ORDER BY n.created_at DESC LIMIT 20`, q.params);
  const dec = await decorate(rows, u.id);
  res.json({ items: dec.map((d, i) => ({ ...d, rec_id: rows[i].rec_id, note: rows[i].note, teacher_name: rows[i].teacher_name, rec_class_id: rows[i].rec_class_id })) });
}));

recommendationsRouter.post('/', requireRole('teacher', 'school_admin'), h(async (req, res) => {
  const u = req.user!;
  const b = parse(z.object({
    resource_id: z.coerce.number().int(),
    class_id: z.coerce.number().int().nullable().optional(),
    note: cleanStr(0, 300).default(''),
  }), req.body);
  await loadVisible(b.resource_id, u);
  if (b.class_id) {
    const c = await one('SELECT id FROM classes WHERE id=$1 AND school_id=$2', [b.class_id, u.school_id]);
    if (!c) throw new AppError(400, 'Unknown class', 'validation');
  }
  const row = await one<any>(
    `INSERT INTO recommendations(resource_id, teacher_id, school_id, class_id, note) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [b.resource_id, u.id, u.school_id, b.class_id ?? null, b.note]);
  await notifyClass(u.school_id!, b.class_id ?? null, 'recommended', { teacher: u.full_name, id: b.resource_id }, `/library/${b.resource_id}`, u.id);
  res.status(201).json({ id: row.id });
}));

recommendationsRouter.delete('/:id(\\d+)', requireRole('teacher', 'school_admin'), h(async (req, res) => {
  const u = req.user!;
  const r = await one<any>('SELECT * FROM recommendations WHERE id=$1', [req.params.id]);
  if (!r || r.school_id !== u.school_id || (u.role === 'teacher' && r.teacher_id !== u.id)) throw new AppError(404, 'Not found', 'not_found');
  await query('DELETE FROM recommendations WHERE id=$1', [r.id]);
  res.json({ ok: true });
}));
