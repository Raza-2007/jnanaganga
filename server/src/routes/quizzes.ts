import { Router } from 'express';
import { z } from 'zod';
import { one, query, tx } from '../db';
import { AppError, Q, cleanStr, h, parse, tokens, likeFor } from '../lib/util';
import { authenticate, requireRole, STAFF, type AuthUser } from '../middleware/auth';
import { quizVisible } from '../lib/access';

export const quizzesRouter = Router();
quizzesRouter.use(authenticate);

const QUIZ_COLS = `z.id, z.title, z.description, z.kind, z.language, z.class_from, z.class_to, z.visibility, z.created_by, z.school_id, z.created_at,
  s.id AS subject_id, s.name_kn AS subject_kn, s.name_en AS subject_en, s.color AS subject_color, s.slug AS subject_slug,
  (SELECT COUNT(*) FROM questions WHERE quiz_id=z.id)::int AS question_count`;

function canManage(u: AuthUser, z: { created_by: number | null; school_id: number | null }) {
  if (u.role === 'platform_admin') return true;
  if (u.role === 'school_admin') return z.school_id === u.school_id;
  return u.role === 'teacher' && z.created_by === u.id;
}

// ---------- list ----------
quizzesRouter.get('/', h(async (req, res) => {
  const u = req.user!;
  const q = new Q();
  const uid = q.add(u.id);
  const where = [quizVisible(u, 'z', q)];
  if (req.query.subject) where.push(`s.slug=${q.add(req.query.subject)}`);
  if (req.query.lang) where.push(`z.language=${q.add(req.query.lang)}`);
  if (req.query.kind) where.push(`z.kind=${q.add(req.query.kind)}::quiz_kind`);
  if (req.query.class) { const c = q.add(parseInt(String(req.query.class), 10) || 1); where.push(`(z.class_from <= ${c} AND z.class_to >= ${c})`); }
  if (req.query.mine === '1') where.push(`z.created_by=${q.add(u.id)}`);
  if (req.query.manage === '1') {
    if (u.role === 'teacher') where.push(`z.created_by=${q.add(u.id)}`);
    else if (u.role === 'school_admin') where.push(`z.school_id=${q.add(u.school_id)}`);
  }
  const toks = tokens(req.query.q);
  if (toks.length) where.push('(' + toks.map((t) => { const p = q.add(likeFor(t)); return `(z.title ILIKE ${p} OR z.description ILIKE ${p})`; }).join(' OR ') + ')');
  const rows = await query(
    `SELECT ${QUIZ_COLS},
       (SELECT MAX(100*score/NULLIF(total,0)) FROM quiz_attempts WHERE quiz_id=z.id AND user_id=${uid})::int AS best_percent,
       (SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id=z.id)::int AS attempts
     FROM quizzes z JOIN subjects s ON s.id=z.subject_id WHERE ${where.join(' AND ')}
     ORDER BY z.created_at DESC, z.id DESC LIMIT 100`, q.params);
  res.json({ items: rows });
}));

/** Daily quiz: one per day, picked from quizzes of kind "daily" that suit the student's class. */
quizzesRouter.get('/daily', h(async (req, res) => {
  const u = req.user!;
  const grade = u.class_id ? (await one<any>('SELECT grade FROM classes WHERE id=$1', [u.class_id]))?.grade ?? 5 : 5;
  const q = new Q();
  const g = q.add(grade);
  const l = q.add(req.query.lang === 'en' ? 'en' : 'kn');
  const vis = quizVisible(u, 'z', q);
  let rows = await query(
    `SELECT ${QUIZ_COLS} FROM quizzes z JOIN subjects s ON s.id=z.subject_id
     WHERE z.kind='daily' AND ${vis} AND z.class_from <= ${g} AND z.class_to >= ${g} AND z.language=${l} ORDER BY z.id`, q.params);
  if (!rows.length) {
    const q2 = new Q();
    const v2 = quizVisible(u, 'z', q2);
    rows = await query(`SELECT ${QUIZ_COLS} FROM quizzes z JOIN subjects s ON s.id=z.subject_id WHERE z.kind='daily' AND ${v2} ORDER BY z.id`, q2.params);
  }
  if (!rows.length) return res.json({ quiz: null });
  const day = Math.floor(Date.now() / 86400000);
  const pick: any = rows[day % rows.length];
  const done = await one(`SELECT 1 FROM quiz_attempts WHERE quiz_id=$1 AND user_id=$2 AND created_at::date = CURRENT_DATE`, [pick.id, u.id]);
  res.json({ quiz: { ...pick, done_today: !!done } });
}));

// ---------- play (answers are never sent to the browser) ----------
async function loadQuiz(id: number, u: AuthUser) {
  const q = new Q();
  const idp = q.add(id);
  const vis = quizVisible(u, 'z', q);
  const quiz = await one<any>(`SELECT ${QUIZ_COLS} FROM quizzes z JOIN subjects s ON s.id=z.subject_id WHERE z.id=${idp} AND ${vis}`, q.params);
  if (!quiz) throw new AppError(404, 'Quiz not found', 'not_found');
  return quiz;
}

quizzesRouter.get('/:id(\\d+)', h(async (req, res) => {
  const quiz = await loadQuiz(Number(req.params.id), req.user!);
  const qs = await query<any>('SELECT id, position, type, prompt, options FROM questions WHERE quiz_id=$1 ORDER BY position, id', [quiz.id]);
  res.json({ ...quiz, questions: qs, can_manage: canManage(req.user!, quiz) });
}));

function grade(q: any, given: any): boolean {
  const ans = q.answer;
  switch (q.type) {
    case 'mcq': return Number(given) === Number(ans);
    case 'true_false': return given === ans || String(given) === String(ans);
    case 'match': return Array.isArray(given) && Array.isArray(ans) && given.length === ans.length && ans.every((a: number, i: number) => Number(given[i]) === a);
    case 'scramble': return typeof given === 'string' && given.trim().toLowerCase() === String(ans).toLowerCase();
    default: return false;
  }
}

/** Instant feedback while practising. Does not save anything. */
quizzesRouter.post('/:id(\\d+)/check', h(async (req, res) => {
  const quiz = await loadQuiz(Number(req.params.id), req.user!);
  const b = parse(z.object({ question_id: z.coerce.number().int(), answer: z.any() }), req.body);
  const q = await one<any>('SELECT * FROM questions WHERE id=$1 AND quiz_id=$2', [b.question_id, quiz.id]);
  if (!q) throw new AppError(404, 'Question not found', 'not_found');
  res.json({ correct: grade(q, b.answer), correct_answer: q.answer, explanation: q.explanation });
}));

quizzesRouter.post('/:id(\\d+)/submit', h(async (req, res) => {
  const u = req.user!;
  const quiz = await loadQuiz(Number(req.params.id), u);
  const { answers } = parse(z.object({ answers: z.record(z.string(), z.any()) }), req.body);
  const qs = await query<any>('SELECT * FROM questions WHERE quiz_id=$1 ORDER BY position, id', [quiz.id]);
  let score = 0;
  const results = qs.map((q) => {
    const given = answers[String(q.id)];
    const correct = given !== undefined && grade(q, given);
    if (correct) score++;
    return { question_id: q.id, correct, given: given ?? null, correct_answer: q.answer, explanation: q.explanation };
  });
  const stored: Record<string, any> = {};
  results.forEach((r) => { stored[r.question_id] = { given: r.given, correct: r.correct }; });
  const att = await one<any>(
    `INSERT INTO quiz_attempts(quiz_id, user_id, school_id, score, total, answers) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [quiz.id, u.id, u.school_id, score, qs.length, JSON.stringify(stored)]);
  res.json({ attempt_id: att.id, score, total: qs.length, results });
}));

// ---------- authoring ----------
const questionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('mcq'), prompt: cleanStr(3, 300), options: z.array(cleanStr(1, 120)).min(2).max(5), answer: z.number().int().min(0), explanation: cleanStr(0, 400).default('') }),
  z.object({ type: z.literal('true_false'), prompt: cleanStr(3, 300), answer: z.boolean(), explanation: cleanStr(0, 400).default('') }),
  z.object({ type: z.literal('match'), prompt: cleanStr(3, 300), left: z.array(cleanStr(1, 60)).min(2).max(6), right: z.array(cleanStr(1, 60)).min(2).max(6), answer: z.array(z.number().int().min(0)), explanation: cleanStr(0, 400).default('') }),
  z.object({ type: z.literal('scramble'), prompt: cleanStr(3, 300), word: cleanStr(2, 20), explanation: cleanStr(0, 400).default('') }),
]);

const quizSchema = z.object({
  title: cleanStr(3, 120),
  description: cleanStr(0, 400).default(''),
  subject_id: z.coerce.number().int().positive(),
  class_from: z.coerce.number().int().min(1).max(10),
  class_to: z.coerce.number().int().min(1).max(10),
  language: z.enum(['kn', 'en']),
  kind: z.enum(['quiz', 'practice', 'daily', 'puzzle']).default('quiz'),
  visibility: z.enum(['public', 'school', 'private']).default('school'),
  questions: z.array(questionSchema).min(1).max(30),
}).refine((q) => q.class_from <= q.class_to, { message: 'class_from must not exceed class_to' });

export function normalise(q: z.infer<typeof questionSchema>, i: number) {
  switch (q.type) {
    case 'mcq':
      if (q.answer >= q.options.length) throw new AppError(400, `Question ${i + 1}: correct option is out of range`, 'validation');
      return { type: q.type, prompt: q.prompt, options: q.options, answer: q.answer, explanation: q.explanation };
    case 'true_false':
      return { type: q.type, prompt: q.prompt, options: [], answer: q.answer, explanation: q.explanation };
    case 'match':
      if (q.answer.length !== q.left.length || q.answer.some((a) => a >= q.right.length))
        throw new AppError(400, `Question ${i + 1}: every left item needs a valid match`, 'validation');
      return { type: q.type, prompt: q.prompt, options: { left: q.left, right: q.right }, answer: q.answer, explanation: q.explanation };
    case 'scramble': {
      const word = q.word.replace(/\s+/g, '');
      // deterministic scramble that is guaranteed to differ from the word
      const letters = word.split('').reverse().join('');
      return { type: q.type, prompt: q.prompt, options: { letters: letters === word ? word.slice(1) + word[0] : letters }, answer: word, explanation: q.explanation };
    }
  }
}

async function writeQuestions(c: any, quizId: number, qs: z.infer<typeof questionSchema>[]) {
  await c.query('DELETE FROM questions WHERE quiz_id=$1', [quizId]);
  for (let i = 0; i < qs.length; i++) {
    const n = normalise(qs[i], i);
    await c.query(
      `INSERT INTO questions(quiz_id, position, type, prompt, options, answer, explanation) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [quizId, i, n.type, n.prompt, JSON.stringify(n.options), JSON.stringify(n.answer), n.explanation]);
  }
}

function checkVis(u: AuthUser, v: string) {
  if (v === 'public' && u.role === 'teacher') throw new AppError(403, 'Teachers can share with their school or keep private', 'forbidden');
}

quizzesRouter.post('/', requireRole(...STAFF), h(async (req, res) => {
  const u = req.user!;
  const b = parse(quizSchema, req.body);
  checkVis(u, b.visibility);
  const id = await tx(async (c) => {
    const r = await c.query(
      `INSERT INTO quizzes(title, description, subject_id, class_from, class_to, language, kind, created_by, school_id, visibility)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [b.title, b.description, b.subject_id, b.class_from, b.class_to, b.language, b.kind, u.id, u.role === 'platform_admin' ? null : u.school_id, b.visibility]);
    await writeQuestions(c, r.rows[0].id, b.questions);
    return r.rows[0].id as number;
  });
  res.status(201).json({ id });
}));

/** Full quiz including answers - only for people who can manage it. */
quizzesRouter.get('/:id(\\d+)/edit', requireRole(...STAFF), h(async (req, res) => {
  const quiz = await loadQuiz(Number(req.params.id), req.user!);
  if (!canManage(req.user!, quiz)) throw new AppError(403, 'You cannot edit this quiz', 'forbidden');
  const qs = await query('SELECT id, position, type, prompt, options, answer, explanation FROM questions WHERE quiz_id=$1 ORDER BY position, id', [quiz.id]);
  res.json({ ...quiz, questions: qs });
}));

quizzesRouter.put('/:id(\\d+)', requireRole(...STAFF), h(async (req, res) => {
  const u = req.user!;
  const quiz = await loadQuiz(Number(req.params.id), u);
  if (!canManage(u, quiz)) throw new AppError(403, 'You cannot edit this quiz', 'forbidden');
  const b = parse(quizSchema, req.body);
  checkVis(u, b.visibility);
  await tx(async (c) => {
    await c.query(
      `UPDATE quizzes SET title=$1, description=$2, subject_id=$3, class_from=$4, class_to=$5, language=$6, kind=$7, visibility=$8 WHERE id=$9`,
      [b.title, b.description, b.subject_id, b.class_from, b.class_to, b.language, b.kind, b.visibility, quiz.id]);
    await writeQuestions(c, quiz.id, b.questions);
  });
  res.json({ ok: true });
}));

quizzesRouter.delete('/:id(\\d+)', requireRole(...STAFF), h(async (req, res) => {
  const quiz = await loadQuiz(Number(req.params.id), req.user!);
  if (!canManage(req.user!, quiz)) throw new AppError(403, 'You cannot delete this quiz', 'forbidden');
  await query('DELETE FROM quizzes WHERE id=$1', [quiz.id]);
  res.json({ ok: true });
}));

quizzesRouter.get('/:id(\\d+)/stats', requireRole(...STAFF), h(async (req, res) => {
  const quiz = await loadQuiz(Number(req.params.id), req.user!);
  if (!canManage(req.user!, quiz)) throw new AppError(403, 'Not allowed', 'forbidden');
  const sc = req.user!.role === 'platform_admin' ? null : req.user!.school_id;
  const sum = await one<any>(
    `SELECT COUNT(*)::int AS attempts, COUNT(DISTINCT user_id)::int AS students,
            COALESCE(ROUND(100.0*SUM(score)/NULLIF(SUM(total),0)),0)::int AS avg_percent
     FROM quiz_attempts WHERE quiz_id=$1 AND ($2::int IS NULL OR school_id=$2)`, [quiz.id, sc]);
  const perQ = await query(
    `SELECT q.id, q.prompt, COUNT(a.id)::int AS answered,
            COALESCE(SUM(CASE WHEN (a.answers -> q.id::text ->> 'correct')::boolean THEN 1 ELSE 0 END),0)::int AS correct
     FROM questions q LEFT JOIN quiz_attempts a ON a.quiz_id=q.quiz_id AND ($2::int IS NULL OR a.school_id=$2)
     WHERE q.quiz_id=$1 GROUP BY q.id, q.prompt, q.position ORDER BY q.position, q.id`, [quiz.id, sc]);
  res.json({ ...sum, questions: perQ });
}));
