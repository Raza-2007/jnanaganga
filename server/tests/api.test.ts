import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { closePool, one } from '../src/db';

// Integration tests: run against the seeded database (npm run db:reset first).
const app = createApp();
const PASS = 'Demo@1234';
const tokens: Record<string, string> = {};

async function login(username: string) {
  const r = await request(app).post('/api/auth/login').send({ username, password: PASS });
  expect(r.status).toBe(200);
  tokens[username] = r.body.accessToken;
}
const as = (u: string) => ({ Authorization: `Bearer ${tokens[u]}` });
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');

beforeAll(async () => {
  for (const u of ['student.demo', 'teacher.demo', 'schooladmin.demo', 'admin.demo', 'school2.student1']) await login(u);
});
afterAll(async () => { await closePool(); });

describe('authentication', () => {
  it('rejects a wrong password', async () => {
    const r = await request(app).post('/api/auth/login').send({ username: 'student.demo', password: 'nope' });
    expect(r.status).toBe(401);
  });
  it('requires a token for protected routes', async () => {
    expect((await request(app).get('/api/resources')).status).toBe(401);
    expect((await request(app).get('/api/resources').set('Authorization', 'Bearer garbage')).status).toBe(401);
  });
  it('rotates refresh tokens and detects reuse', async () => {
    const agent = request.agent(app);
    const l = await agent.post('/api/auth/login').send({ username: 'student.demo', password: PASS });
    const cookie = l.headers['set-cookie'];
    expect((await agent.post('/api/auth/refresh')).status).toBe(200);
    // a parallel tab presenting the just-rotated cookie is tolerated for a few seconds
    expect((await request(app).post('/api/auth/refresh').set('Cookie', cookie)).status).toBe(200);
    // ...but an old rotated cookie is treated as theft and is refused
    const { query } = await import('../src/db');
    await query(`UPDATE refresh_tokens SET revoked_at = now() - interval '5 minutes' WHERE revoked`);
    const reuse = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(reuse.status).toBe(401);
  });
  it('enforces password rules when changing password', async () => {
    const r = await request(app).post('/api/auth/change-password').set(as('student.demo')).send({ current: PASS, next: 'short' });
    expect(r.status).toBe(400);
  });
});

describe('role based access', () => {
  it('blocks students from staff and admin APIs', async () => {
    for (const [m, p] of [['get', '/api/users'], ['get', '/api/moderation'], ['get', '/api/schools'], ['get', '/api/analytics/teacher'], ['get', '/api/reports']] as const) {
      const r = await (request(app) as any)[m](p).set(as('student.demo'));
      expect(r.status, p).toBe(403);
    }
    expect((await request(app).post('/api/resources').set(as('student.demo')).field('meta', '{}')).status).toBe(403);
    expect((await request(app).post('/api/quizzes').set(as('student.demo')).send({})).status).toBe(403);
  });
  it('blocks teachers from platform-only APIs', async () => {
    expect((await request(app).get('/api/schools').set(as('teacher.demo'))).status).toBe(403);
    expect((await request(app).post('/api/admin/subjects').set(as('teacher.demo')).send({})).status).toBe(403);
    expect((await request(app).get('/api/analytics/platform').set(as('schooladmin.demo'))).status).toBe(403);
  });
  it('lets the platform admin see schools and analytics', async () => {
    expect((await request(app).get('/api/schools').set(as('admin.demo'))).body.items.length).toBeGreaterThan(1);
    expect((await request(app).get('/api/analytics/platform').set(as('admin.demo'))).status).toBe(200);
  });
  it('isolates school-only content between schools', async () => {
    const r = await one<any>(`SELECT id FROM resources WHERE visibility='school' LIMIT 1`);
    expect((await request(app).get(`/api/resources/${r.id}`).set(as('student.demo'))).status).toBe(200);
    expect((await request(app).get(`/api/resources/${r.id}`).set(as('school2.student1'))).status).toBe(404);
  });
  it('teachers can only create student accounts', async () => {
    const base = { full_name: 'Test Pupil', password: 'Valid123', class_id: 1 };
    const t = await request(app).post('/api/users').set(as('teacher.demo')).send({ ...base, role: 'teacher', username: 'x.teacher' });
    expect(t.status).toBe(403);
    const weak = await request(app).post('/api/users').set(as('teacher.demo')).send({ ...base, role: 'student', username: 'x.weak', password: 'abc' });
    expect(weak.status).toBe(400);
  });
});

describe('library', () => {
  it('lists, filters, and searches forgivingly', async () => {
    const all = await request(app).get('/api/resources?ui=en').set(as('student.demo'));
    expect(all.body.total).toBeGreaterThan(15);
    const kn = await request(app).get('/api/resources?lang=kn&type=pdf_book').set(as('student.demo'));
    expect(kn.body.items.every((r: any) => r.languages.includes('kn') && r.resource_type === 'pdf_book')).toBe(true);
    const typo = await request(app).get('/api/resources?q=mathematis').set(as('student.demo'));
    expect(typo.body.items.length).toBeGreaterThan(0);
    const cls = await request(app).get('/api/resources?class=2').set(as('student.demo'));
    expect(cls.body.items.every((r: any) => r.class_from <= 2 && r.class_to >= 2)).toBe(true);
  });
  it('opens a resource and records progress', async () => {
    const list = await request(app).get('/api/resources?type=pdf_book').set(as('student.demo'));
    const id = list.body.items[0].id;
    const a = await request(app).get(`/api/resources/${id}/access`).set(as('student.demo'));
    expect(a.status).toBe(200);
    expect(a.body.url).toContain('/api/media/');
    const file = await request(app).get(a.body.url);
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toContain('pdf');
    expect((await request(app).post(`/api/resources/${id}/progress`).set(as('student.demo')).send({ language: 'en', percent: 50, position: 2 })).status).toBe(200);
    // tampered signature is rejected
    expect((await request(app).get(a.body.url.replace(/sig=[0-9a-f]+/, 'sig=deadbeef'))).status).toBe(403);
  });
  it('bookmarks and un-bookmarks', async () => {
    const id = (await request(app).get('/api/resources').set(as('student.demo'))).body.items[3].id;
    expect((await request(app).post('/api/me/bookmarks').set(as('student.demo')).send({ item_type: 'resource', item_id: id })).status).toBe(201);
    let b = await request(app).get('/api/me/bookmarks').set(as('student.demo'));
    expect(b.body.resources.some((r: any) => r.id === id)).toBe(true);
    await request(app).delete(`/api/me/bookmarks/resource/${id}`).set(as('student.demo'));
    b = await request(app).get('/api/me/bookmarks').set(as('student.demo'));
    expect(b.body.resources.some((r: any) => r.id === id)).toBe(false);
  });
});

describe('secure upload', () => {
  const meta = (extra: any = {}) => JSON.stringify({
    subject_id: 1, resource_type: 'pdf_notes', class_from: 5, class_to: 6, visibility: 'school', allow_download: true, collection_ids: [],
    variants: [{ language: 'en', title: 'Test upload', description: 'x' }], ...extra,
  });
  it('accepts a real PDF from a teacher', async () => {
    const r = await request(app).post('/api/resources').set(as('teacher.demo')).field('meta', meta()).attach('file_en', PDF, { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(r.status).toBe(201);
    const del = await request(app).delete(`/api/resources/${r.body.id}`).set(as('teacher.demo'));
    expect(del.status).toBe(200);
  });
  it('rejects files whose content does not match the type', async () => {
    const r = await request(app).post('/api/resources').set(as('teacher.demo')).field('meta', meta()).attach('file_en', Buffer.from('<script>alert(1)</script>'), { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(r.status).toBe(400);
  });
  it('rejects disallowed extensions and oversized files', async () => {
    const exe = await request(app).post('/api/resources').set(as('teacher.demo')).field('meta', meta()).attach('file_en', PDF, { filename: 'a.exe', contentType: 'application/pdf' });
    expect(exe.status).toBe(400);
    const big = await request(app).post('/api/resources').set(as('teacher.demo')).field('meta', meta()).attach('file_en', Buffer.alloc(26 * 1024 * 1024, 1), { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(big.status).toBe(413);
  });
  it('stops teachers publishing platform-wide', async () => {
    const r = await request(app).post('/api/resources').set(as('teacher.demo')).field('meta', meta({ visibility: 'public' })).attach('file_en', PDF, { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(r.status).toBe(403);
  });
});

describe('knowledge corner moderation', () => {
  it('keeps student posts private until a teacher approves them', async () => {
    const created = await request(app).post('/api/posts').set(as('student.demo'))
      .field('title', 'Test fact <b>bold</b>').field('body', 'Birds can fly because of their light bones and wings.').field('category', 'fact').field('language', 'en');
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('pending');
    const id = created.body.id;
    // not visible to others, visible to the author
    expect((await request(app).get(`/api/posts/${id}`).set(as('school2.student1'))).status).toBe(404);
    expect((await request(app).get(`/api/posts/${id}`).set(as('student.demo'))).status).toBe(200);
    let feed = await request(app).get('/api/posts?pageSize=50').set(as('school2.student1'));
    expect(feed.body.items.some((p: any) => p.id === id)).toBe(false);
    // HTML is stripped from titles
    expect((await request(app).get(`/api/posts/${id}`).set(as('student.demo'))).body.title).toBe('Test fact bold');
    // teacher approves
    const q = await request(app).get('/api/moderation?status=pending&type=post').set(as('teacher.demo'));
    const m = q.body.items.find((i: any) => i.entity_id === id);
    expect(m).toBeTruthy();
    expect((await request(app).post(`/api/moderation/${m.id}/decision`).set(as('teacher.demo')).send({ decision: 'approve' })).status).toBe(200);
    feed = await request(app).get('/api/posts?pageSize=50').set(as('school2.student1'));
    expect(feed.body.items.some((p: any) => p.id === id)).toBe(true);
    // students cannot moderate
    expect((await request(app).post(`/api/moderation/${m.id}/decision`).set(as('student.demo')).send({ decision: 'reject' })).status).toBe(403);
  });
  it('moderates comments and supports likes and reports', async () => {
    const post = (await request(app).get('/api/posts').set(as('student.demo'))).body.items[0];
    const c = await request(app).post(`/api/posts/${post.id}/comments`).set(as('student.demo')).send({ body: 'Nice work!' });
    expect(c.body.status).toBe('pending');
    const other = await request(app).get(`/api/posts/${post.id}/comments`).set(as('school2.student1'));
    expect(other.body.items.some((x: any) => x.id === c.body.id)).toBe(false);
    const like1 = await request(app).post(`/api/posts/${post.id}/react`).set(as('student.demo'));
    const like2 = await request(app).post(`/api/posts/${post.id}/react`).set(as('student.demo'));
    expect(like1.body.liked).not.toBe(like2.body.liked);
    expect((await request(app).post('/api/reports').set(as('student.demo')).send({ entity_type: 'post', entity_id: post.id, reason: 'other', details: 'test' })).status).toBeLessThan(300);
  });
});

describe('quizzes', () => {
  it('never exposes answers before submission and scores on the server', async () => {
    const list = await request(app).get('/api/quizzes?lang=en').set(as('student.demo'));
    const quiz = list.body.items.find((q: any) => q.title.startsWith('Maths Fun'));
    const detail = await request(app).get(`/api/quizzes/${quiz.id}`).set(as('student.demo'));
    expect(JSON.stringify(detail.body)).not.toContain('"answer"');
    const rows = await (await import('../src/db')).query<any>('SELECT id, answer, type FROM questions WHERE quiz_id=$1', [quiz.id]);
    const answers: Record<string, any> = {};
    rows.forEach((r) => { answers[r.id] = r.answer; });
    const perfect = await request(app).post(`/api/quizzes/${quiz.id}/submit`).set(as('student.demo')).send({ answers });
    expect(perfect.body.score).toBe(rows.length);
    const none = await request(app).post(`/api/quizzes/${quiz.id}/submit`).set(as('student.demo')).send({ answers: {} });
    expect(none.body.score).toBe(0);
    expect(none.body.results[0].explanation.length).toBeGreaterThan(0);
  });
  it('lets a teacher build a quiz with all question types', async () => {
    const body = {
      title: 'Teacher test quiz', description: '', subject_id: 1, class_from: 3, class_to: 5, language: 'en', kind: 'quiz', visibility: 'school',
      questions: [
        { type: 'mcq', prompt: 'One plus one?', options: ['1', '2', '3'], answer: 1, explanation: 'Because 1+1=2' },
        { type: 'true_false', prompt: 'The sky is green.', answer: false, explanation: 'It looks blue.' },
        { type: 'match', prompt: 'Match', left: ['a', 'b'], right: ['B', 'A'], answer: [1, 0], explanation: '' },
        { type: 'scramble', prompt: 'Unscramble', word: 'CAT', explanation: '' },
      ],
    };
    const r = await request(app).post('/api/quizzes').set(as('teacher.demo')).send(body);
    expect(r.status).toBe(201);
    const bad = await request(app).post('/api/quizzes').set(as('teacher.demo')).send({ ...body, questions: [{ type: 'mcq', prompt: 'x?', options: ['a', 'b'], answer: 5 }] });
    expect(bad.status).toBe(400);
    expect((await request(app).delete(`/api/quizzes/${r.body.id}`).set(as('teacher.demo'))).status).toBe(200);
  });
});

describe('dashboards', () => {
  it('serves teacher and school analytics', async () => {
    const t = await request(app).get('/api/analytics/teacher').set(as('teacher.demo'));
    expect(t.status).toBe(200);
    expect(t.body).toHaveProperty('pending_moderation');
    const s = await request(app).get('/api/analytics/school').set(as('schooladmin.demo'));
    expect(s.body.students).toBeGreaterThan(5);
    expect(s.body.daily.length).toBe(14);
  });
  it('serves the student home data', async () => {
    for (const p of ['/api/me/continue', '/api/me/recent', '/api/me/recommended', '/api/me/popular', '/api/me/learning', '/api/facts/today', '/api/quizzes/daily', '/api/recommendations']) {
      expect((await request(app).get(p).set(as('student.demo'))).status, p).toBe(200);
    }
  });
});
