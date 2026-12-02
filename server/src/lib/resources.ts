import { query } from '../db';
import { signedUrls } from './storage';
import { Q, likeFor, tokens } from './util';
import { resourceVisible } from './access';
import type { AuthUser } from '../middleware/auth';

export const RES_COLS = `
  r.id, r.resource_type, r.class_from, r.class_to, r.author_name, r.visibility, r.allow_download,
  r.views, r.created_at, r.cover_path, r.school_id, r.uploaded_by,
  s.id AS subject_id, s.slug AS subject_slug, s.name_kn AS subject_kn, s.name_en AS subject_en, s.color AS subject_color, s.icon AS subject_icon,
  t.title, t.description, t.language AS shown_language,
  (SELECT array_agg(language ORDER BY language) FROM resource_languages WHERE resource_id=r.id) AS languages`;

/** FROM clause that resolves the title/description in the preferred language (falls back to any). */
export function resFrom(q: Q, lang: string): string {
  const l = q.add(lang);
  return `FROM resources r
    JOIN subjects s ON s.id = r.subject_id
    LEFT JOIN LATERAL (
      SELECT title, description, language FROM resource_languages x
      WHERE x.resource_id = r.id ORDER BY (x.language = ${l}) DESC, x.language LIMIT 1
    ) t ON TRUE`;
}

export interface ResourceFilters {
  q?: string; subject?: string; class?: string; lang?: string; type?: string; collection?: string; scope?: string;
}

/** Builds WHERE parts + a relevance expression for forgiving search. */
export function resourceWhere(u: AuthUser, f: ResourceFilters, q: Q): { where: string[]; score: string } {
  const where: string[] = [resourceVisible(u, 'r', q)];
  if (f.subject) where.push(`s.slug = ${q.add(f.subject)}`);
  if (f.class) { const c = q.add(parseInt(f.class, 10) || 1); where.push(`(r.class_from <= ${c} AND r.class_to >= ${c})`); }
  if (f.lang) where.push(`EXISTS (SELECT 1 FROM resource_languages WHERE resource_id=r.id AND language=${q.add(f.lang)})`);
  if (f.type) where.push(`r.resource_type = ${q.add(f.type)}::resource_type`);
  if (f.collection) where.push(`EXISTS (SELECT 1 FROM resource_category_map m JOIN resource_categories c ON c.id=m.category_id WHERE m.resource_id=r.id AND c.slug=${q.add(f.collection)})`);
  if (f.scope === 'mine') where.push(`r.uploaded_by = ${q.add(u.id)}`);
  if (f.scope === 'school' && u.role === 'school_admin') where.push(`r.school_id = ${q.add(u.school_id)}`);
  if (f.scope === 'manage') {
    // everything this person is allowed to edit
    if (u.role === 'teacher') where.push(`r.uploaded_by = ${q.add(u.id)}`);
    else if (u.role === 'school_admin') where.push(`r.school_id = ${q.add(u.school_id)}`);
  }
  let score = '0';
  const toks = tokens(f.q);
  if (toks.length) {
    const parts = toks.map((tok) => {
      const p = q.add(likeFor(tok));
      return `(CASE WHEN EXISTS (SELECT 1 FROM resource_languages x WHERE x.resource_id=r.id AND (x.title ILIKE ${p} OR x.description ILIKE ${p}))
                    OR r.author_name ILIKE ${p} OR s.name_en ILIKE ${p} OR s.name_kn ILIKE ${p} OR r.resource_type::text ILIKE ${p}
               THEN 1 ELSE 0 END)`;
    });
    score = parts.join(' + ');
    where.push(`(${score}) > 0`);
  }
  return { where, score };
}

/** Attach signed cover URLs plus per-user bookmark and progress info. */
export async function decorate(rows: any[], userId: number): Promise<any[]> {
  if (!rows.length) return rows;
  const ids = rows.map((r) => r.id);
  const [bm, pr, covers] = await Promise.all([
    query(`SELECT item_id FROM bookmarks WHERE user_id=$1 AND item_type='resource' AND item_id = ANY($2)`, [userId, ids]),
    query(`SELECT resource_id, percent, position, language FROM reading_progress WHERE user_id=$1 AND resource_id = ANY($2)`, [userId, ids]),
    signedUrls(rows.map((r) => r.cover_path), 3600),
  ]);
  const bset = new Set(bm.map((b: any) => b.item_id));
  const pmap = new Map(pr.map((p: any) => [p.resource_id, p]));
  return rows.map((r, i) => {
    const p: any = pmap.get(r.id);
    const { cover_path, ...rest } = r;
    return { ...rest, cover_url: covers[i], bookmarked: bset.has(r.id), progress: p ? { percent: p.percent, position: p.position, language: p.language } : null };
  });
}
