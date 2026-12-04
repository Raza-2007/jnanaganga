import { Router } from 'express';
import { one, query } from '../db';
import { h } from '../lib/util';
import { signedUrls, storageDriver } from '../lib/storage';

export const metaRouter = Router();

export async function getMeta() {
  const [subjects, collections, languages, settings] = await Promise.all([
    query('SELECT id, slug, name_kn, name_en, color, icon FROM subjects ORDER BY sort_order, id'),
    query('SELECT id, slug, name_kn, name_en, icon FROM resource_categories ORDER BY sort_order, id'),
    query('SELECT code, name, native_name, enabled FROM languages ORDER BY sort_order'),
    query('SELECT key, value FROM platform_settings'),
  ]);
  return { subjects, collections, languages, settings: Object.fromEntries(settings.map((s: any) => [s.key, s.value])), direct_uploads: storageDriver === 'supabase' };
}

metaRouter.get('/meta', h(async (_req, res) => {
  res.json(await getMeta());
}));

/** Daily fact: deterministic per calendar day so everyone sees the same one. */
export async function factOfTheDay() {
  const day = Math.floor(Date.now() / 86400000);
  const row = await one<any>('SELECT COUNT(*)::int AS n FROM facts');
  if (!row?.n) return null;
  return one('SELECT id, text_kn, text_en, topic FROM facts ORDER BY id OFFSET $1 LIMIT 1', [day % row.n]);
}

metaRouter.get('/facts/today', h(async (_req, res) => {
  res.json({ fact: await factOfTheDay() });
}));

metaRouter.get('/public/landing', h(async (_req, res) => {
  const [stats, resources, stories, posts, fact] = await Promise.all([
    one(`SELECT (SELECT COUNT(*) FROM resources WHERE visibility='public')::int AS resources,
                (SELECT COUNT(*) FROM knowledge_posts WHERE status='approved')::int AS posts,
                (SELECT COUNT(*) FROM quizzes WHERE visibility='public')::int AS quizzes,
                (SELECT COUNT(*) FROM schools WHERE active)::int AS schools,
                (SELECT COUNT(*) FROM users WHERE role='student' AND active)::int AS students`),
    query(`SELECT r.id, r.resource_type, r.class_from, r.class_to, r.author_name, r.cover_path, r.created_at,
                  s.slug AS subject_slug, s.name_kn AS subject_kn, s.name_en AS subject_en, s.color,
                  (SELECT json_object_agg(language, title) FROM resource_languages WHERE resource_id=r.id) AS titles
           FROM resources r JOIN subjects s ON s.id=r.subject_id
           WHERE r.visibility='public' AND r.resource_type <> 'story'
           ORDER BY r.created_at DESC, r.id DESC LIMIT 8`),
    query(`SELECT r.id, r.class_from, r.class_to, r.author_name, r.cover_path, s.color,
                  s.name_kn AS subject_kn, s.name_en AS subject_en,
                  (SELECT json_object_agg(language, title) FROM resource_languages WHERE resource_id=r.id) AS titles,
                  (SELECT json_object_agg(language, description) FROM resource_languages WHERE resource_id=r.id) AS descriptions
           FROM resources r JOIN subjects s ON s.id=r.subject_id
           WHERE r.visibility='public' AND r.resource_type='story'
           ORDER BY r.views DESC, r.id LIMIT 6`),
    // Privacy: no student names or schools on the public page.
    query(`SELECT p.id, p.title, p.category, p.language, p.published_at,
                  (SELECT COUNT(*) FROM post_reactions WHERE post_id=p.id)::int AS likes
           FROM knowledge_posts p WHERE p.status='approved' AND p.featured
           ORDER BY p.published_at DESC LIMIT 4`),
    factOfTheDay(),
  ]);
  const all = [...resources, ...stories] as any[];
  const covers = await signedUrls(all.map((r) => r.cover_path), 600);
  all.forEach((r, i) => { r.cover_url = covers[i]; delete r.cover_path; });
  res.json({ stats, resources, stories, posts, fact, subjects: (await getMeta()).subjects });
}));

metaRouter.get('/health', h(async (_req, res) => {
  await one('SELECT 1');
  res.json({ ok: true });
}));
