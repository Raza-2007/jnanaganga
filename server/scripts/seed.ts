/* Seeds demo schools, accounts, library, stories, quizzes and student posts.
   Everything here is original or public-domain demo content. Safe to re-run: it wipes and reloads app data. */
import bcrypt from 'bcryptjs';
import { getPool, closePool } from '../src/db';
import { ensureBucket, uploadFile } from '../src/lib/storage';
import { normalise } from '../src/routes/quizzes';
import { makePdf } from './lib/pdf';
import { rangoliPng } from './lib/png';
import { documents } from './content/documents';
import { stories } from './content/stories';
import { quizzes, facts } from './content/quizzes';

const PASSWORD = 'Demo@1234';
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000);

const SUBJECTS = [
  ['mathematics', 'ಗಣಿತ', 'Mathematics', '#2563eb', 'calculator'],
  ['science', 'ವಿಜ್ಞಾನ', 'Science', '#16a34a', 'flask'],
  ['social-science', 'ಸಮಾಜ ವಿಜ್ಞಾನ', 'Social Science', '#d97706', 'globe'],
  ['kannada', 'ಕನ್ನಡ', 'Kannada', '#dc2626', 'languages'],
  ['english', 'ಇಂಗ್ಲಿಷ್', 'English', '#7c3aed', 'book-a'],
  ['environmental-studies', 'ಪರಿಸರ ಅಧ್ಯಯನ', 'Environmental Studies', '#0d9488', 'leaf'],
  ['general-knowledge', 'ಸಾಮಾನ್ಯ ಜ್ಞಾನ', 'General Knowledge', '#ea580c', 'lightbulb'],
  ['stories-literature', 'ಕಥೆ ಮತ್ತು ಸಾಹಿತ್ಯ', 'Stories and Literature', '#db2777', 'book-open'],
  ['history-culture', 'ಇತಿಹಾಸ ಮತ್ತು ಸಂಸ್ಕೃತಿ', 'History and Culture', '#92400e', 'landmark'],
  ['art-creativity', 'ಕಲೆ ಮತ್ತು ಸೃಜನಶೀಲತೆ', 'Art and Creativity', '#c026d3', 'palette'],
  ['computer-science', 'ಕಂಪ್ಯೂಟರ್ ವಿಜ್ಞಾನ', 'Computer Science', '#0891b2', 'monitor'],
];

const COLLECTIONS = [
  ['moral-stories', 'ನೀತಿ ಕಥೆಗಳು', 'Moral Stories', 'heart'],
  ['folk-tales', 'ಜನಪದ ಕಥೆಗಳು', 'Folk Tales', 'scroll'],
  ['science-stories', 'ವಿಜ್ಞಾನ ಕಥೆಗಳು', 'Science Stories', 'rocket'],
  ['history-stories', 'ಇತಿಹಾಸ ಕಥೆಗಳು', 'Historical Stories', 'castle'],
  ['biographies', 'ಜೀವನ ಚರಿತ್ರೆ', 'Short Biographies', 'user'],
  ['illustrated', 'ಚಿತ್ರ ಕಥೆಗಳು', 'Illustrated Reads', 'image'],
  ['exam-awareness', 'ಪರೀಕ್ಷಾ ಮಾಹಿತಿ', 'Exam Awareness', 'graduation-cap'],
  ['project-help', 'ಯೋಜನಾ ನೆರವು', 'Project Help', 'folder'],
  ['environment', 'ಪರಿಸರ', 'Environment', 'trees'],
  ['festivals', 'ಹಬ್ಬಗಳು', 'Festivals', 'party-popper'],
];

const STUDENTS: [string, string, number, string][] = [
  // username, full name, grade, section
  ['student.demo', 'Ananya R', 6, 'A'], ['student.primary', 'Chandan M', 2, 'A'], ['student.senior', 'Harsha V', 9, 'A'],
  ['kiran.s', 'Kiran S', 7, 'A'], ['meena.k', 'Meena K', 5, 'A'], ['rahul.p', 'Rahul P', 8, 'A'], ['sneha.m', 'Sneha M', 9, 'A'],
  ['vikram.g', 'Vikram G', 8, 'A'], ['divya.h', 'Divya H', 6, 'A'], ['arjun.b', 'Arjun B', 9, 'A'], ['lakshmi.n', 'Lakshmi N', 3, 'A'],
  ['pooja.d', 'Pooja D', 10, 'A'], ['imran.a', 'Imran A', 4, 'A'], ['ravi.t', 'Ravi T', 6, 'A'], ['asha.c', 'Asha C', 7, 'A'],
];

async function main() {
  const pool = getPool();
  const q = (sql: string, p: any[] = []) => pool.query(sql, p);
  await ensureBucket();
  console.log('Clearing existing demo data...');
  await q(`TRUNCATE notifications, reports, moderation_requests, post_reactions, post_comments, knowledge_posts, quiz_attempts, questions, quizzes,
    recommendations, resource_views, reading_progress, bookmarks, resource_category_map, resource_languages, resources, facts,
    refresh_tokens, teacher_classes, users, sections, classes, schools, resource_categories, subjects, platform_settings, languages RESTART IDENTITY CASCADE`);

  await q(`INSERT INTO languages(code,name,native_name,sort_order) VALUES ('kn','Kannada','ಕನ್ನಡ',1),('en','English','English',2)`);
  await q(`INSERT INTO platform_settings(key,value) VALUES ('platform_name','Jnanaganga'),('announcement','Welcome to Jnanaganga - a demo platform with sample content.')`);
  for (const [i, s] of SUBJECTS.entries())
    await q('INSERT INTO subjects(slug,name_kn,name_en,color,icon,sort_order) VALUES ($1,$2,$3,$4,$5,$6)', [s[0], s[1], s[2], s[3], s[4], i]);
  for (const [i, c] of COLLECTIONS.entries())
    await q('INSERT INTO resource_categories(slug,name_kn,name_en,icon,sort_order) VALUES ($1,$2,$3,$4,$5)', [c[0], c[1], c[2], c[3], i]);
  const subj: Record<string, number> = Object.fromEntries((await q('SELECT id, slug FROM subjects')).rows.map((r) => [r.slug, r.id]));
  const coll: Record<string, number> = Object.fromEntries((await q('SELECT id, slug FROM resource_categories')).rows.map((r) => [r.slug, r.id]));

  // ---------- schools, classes, sections ----------
  const school = async (name: string, code: string, district: string) => {
    const s = (await q('INSERT INTO schools(name,code,district,block,contact_email) VALUES ($1,$2,$3,$4,$5) RETURNING id', [name, code, district, 'Demo Block', 'demo@example.org'])).rows[0].id;
    const classIds: Record<number, number> = {}; const sectionIds: Record<string, number> = {};
    for (let g = 1; g <= 10; g++) {
      const c = (await q('INSERT INTO classes(school_id,grade) VALUES ($1,$2) RETURNING id', [s, g])).rows[0].id;
      classIds[g] = c;
      for (const n of g >= 6 && g <= 8 ? ['A', 'B'] : ['A']) sectionIds[`${g}${n}`] = (await q('INSERT INTO sections(class_id,name) VALUES ($1,$2) RETURNING id', [c, n])).rows[0].id;
    }
    return { id: s as number, classIds, sectionIds };
  };
  const s1 = await school('Sample Government High School (Demo)', 'DEMO-001', 'Mysuru');
  const s2 = await school('Sample Government Model School (Demo 2)', 'DEMO-002', 'Dharwad');

  // ---------- users ----------
  const hash = await bcrypt.hash(PASSWORD, 10);
  const user = async (role: string, username: string, name: string, schoolId: number | null, grade?: number, section = 'A', email?: string) => {
    const sc = schoolId === s1.id ? s1 : s2;
    const r = await q(
      `INSERT INTO users(role,school_id,class_id,section_id,username,email,password_hash,full_name,preferred_language,last_login_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'kn', now() - ($9 || ' days')::interval) RETURNING id`,
      [role, schoolId, grade ? sc.classIds[grade] : null, grade ? sc.sectionIds[`${grade}${section}`] : null, username, email ?? null, hash, name, rnd(0, 6)]);
    return r.rows[0].id as number;
  };
  const admin = await user('platform_admin', 'admin.demo', 'Platform Admin', null);
  const sadmin = await user('school_admin', 'schooladmin.demo', 'Prakash Hegde', s1.id, undefined, 'A', 'prakash.demo@example.org');
  const teacher = await user('teacher', 'teacher.demo', 'Savitha Rao', s1.id, undefined, 'A', 'savitha.demo@example.org');
  const teacher2 = await user('teacher', 'teacher2.demo', 'Mahesh Gowda', s1.id);
  const sadmin2 = await user('school_admin', 'school2.admin', 'Nagaraj Patil', s2.id);
  const teacher3 = await user('teacher', 'school2.teacher', 'Geetha Kulkarni', s2.id);
  const stu: Record<string, number> = {};
  for (const [u, n, g, sec] of STUDENTS) stu[u] = await user('student', u, n, s1.id, g, sec);
  const stu2: number[] = [];
  for (const [u, n, g] of [['school2.student1', 'Basavaraj K', 6], ['school2.student2', 'Kavya S', 8]] as [string, string, number][]) stu2.push(await user('student', u, n, s2.id, g));
  for (const g of [5, 6, 7, 8, 9]) await q('INSERT INTO teacher_classes VALUES ($1,$2)', [teacher, s1.classIds[g]]);
  for (const g of [1, 2, 3, 4, 10]) await q('INSERT INTO teacher_classes VALUES ($1,$2)', [teacher2, s1.classIds[g]]);

  // ---------- library documents (generated PDFs) ----------
  console.log('Generating and uploading sample PDFs...');
  const teacherOwned: Record<string, number> = { geometry: teacher, 'simple-machines': teacher, grammar: teacher };
  let day = 1;
  const resIds: Record<string, number> = {};
  for (const d of documents) {
    const owner = teacherOwned[d.slug];
    const created = daysAgo(day++);
    const rid = (await q(
      `INSERT INTO resources(subject_id,resource_type,class_from,class_to,author_name,uploaded_by,school_id,visibility,allow_download,views,downloads,created_at,license)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE,$9,$10,$11,$12) RETURNING id`,
      [subj[d.subject], d.type, d.from, d.to, owner ? 'Savitha Rao' : d.author, owner ?? admin, owner ? s1.id : null, owner ? 'school' : 'public',
        rnd(40, 320), rnd(2, 60), created, 'Original demo content (CC BY 4.0)'])).rows[0].id;
    resIds[d.slug] = rid;
    for (const v of d.variants) {
      const buf = await makePdf({ title: v.title, subtitle: v.subtitle, lang: v.lang, blocks: v.blocks, landscape: d.landscape, color: d.color });
      const p = `seed/${d.slug}-${v.lang}.pdf`;
      await uploadFile(p, buf, 'application/pdf');
      await q(
        `INSERT INTO resource_languages(resource_id,language,title,description,file_path,mime_type,size_bytes) VALUES ($1,$2,$3,$4,$5,'application/pdf',$6)`,
        [rid, v.lang, v.title, v.description, p, buf.length]);
    }
    for (const c of d.collections) await q('INSERT INTO resource_category_map VALUES ($1,$2)', [rid, coll[c]]);
  }

  // ---------- stories ----------
  for (const s of stories) {
    const rid = (await q(
      `INSERT INTO resources(subject_id,resource_type,class_from,class_to,author_name,uploaded_by,school_id,visibility,allow_download,views,created_at,license)
       VALUES ($1,'story',$2,$3,$4,$5,NULL,'public',FALSE,$6,$7,$8) RETURNING id`,
      [subj[s.subject], s.from, s.to, s.author, admin, rnd(60, 400), daysAgo(day++), 'Original or public-domain retelling'])).rows[0].id;
    resIds[s.slug] = rid;
    for (const v of s.variants)
      await q('INSERT INTO resource_languages(resource_id,language,title,description,body) VALUES ($1,$2,$3,$4,$5)', [rid, v.lang, v.title, v.description, v.body]);
    for (const c of s.collections) await q('INSERT INTO resource_category_map VALUES ($1,$2)', [rid, coll[c]]);
  }

  // ---------- facts ----------
  for (const f of facts) await q('INSERT INTO facts(text_kn,text_en,topic) VALUES ($1,$2,$3)', [f.text_kn, f.text_en, f.topic]);

  // ---------- quizzes ----------
  const quizIds: number[] = []; const quizQuestions: Record<number, number[]> = {};
  for (const [qi, z] of quizzes.entries()) {
    const owner = qi === 8 ? teacher : admin; // the algebra practice is a teacher-made, school-only quiz
    const id = (await q(
      `INSERT INTO quizzes(title,description,subject_id,class_from,class_to,language,kind,created_by,school_id,visibility,created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [z.title, z.description, subj[z.subject], z.from, z.to, z.language, z.kind, owner, qi === 8 ? s1.id : null, qi === 8 ? 'school' : 'public', daysAgo(qi)])).rows[0].id;
    quizIds.push(id); quizQuestions[id] = [];
    for (const [i, qq] of z.questions.entries()) {
      const n: any = normalise(qq as any, i);
      const r = await q(
        'INSERT INTO questions(quiz_id,position,type,prompt,options,answer,explanation) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id',
        [id, i, n.type, n.prompt, JSON.stringify(n.options), JSON.stringify(n.answer), n.explanation]);
      quizQuestions[id].push(r.rows[0].id);
    }
  }

  // ---------- knowledge posts ----------
  console.log('Creating student posts...');
  const rangoli = rangoliPng();
  await uploadFile('seed/rangoli-drawing.png', rangoli, 'image/png');
  const post = async (author: number, grade: number | null, title: string, body: string, category: string, language: string, status: 'approved' | 'pending',
    opts: { featured?: boolean; image?: string; alt?: string; ago?: number } = {}) => {
    const r = await q(
      `INSERT INTO knowledge_posts(author_id,school_id,title,body,category,language,image_path,image_alt,status,featured,reviewed_by,created_at,published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [author, s1.id, title, body, category, language, opts.image ?? null, opts.alt ?? null, status, !!opts.featured, status === 'approved' ? teacher : null,
        daysAgo(opts.ago ?? 1), status === 'approved' ? daysAgo(opts.ago ?? 1) : null]);
    if (status === 'pending' && grade) await q(`INSERT INTO moderation_requests(entity_type,entity_id,school_id,class_id) VALUES ('post',$1,$2,$3)`, [r.rows[0].id, s1.id, s1.classIds[grade]]);
    return r.rows[0].id as number;
  };
  const p1 = await post(stu['student.demo'], 6, 'Honey never goes bad!', 'I read that honey can stay fresh for thousands of years. Bees add a special enzyme and the honey has very little water, so germs cannot grow in it. My grandmother keeps honey at home and it is always good.', 'fact', 'en', 'approved', { ago: 2 });
  const p2 = await post(stu['kiran.s'], 7, 'ಮಳೆ ಹನಿ ಹೇಗೆ ಆಗುತ್ತದೆ?', 'ಸೂರ್ಯನ ಬಿಸಿಲಿಗೆ ಸಮುದ್ರದ ನೀರು ಆವಿಯಾಗಿ ಮೇಲೆ ಹೋಗುತ್ತದೆ. ಮೇಲೆ ತಂಪಾದಾಗ ಆವಿ ಮೋಡವಾಗುತ್ತದೆ. ಮೋಡದಲ್ಲಿ ಹನಿಗಳು ದೊಡ್ಡದಾದಾಗ ಅವು ಮಳೆಯಾಗಿ ಬೀಳುತ್ತವೆ. ಇದನ್ನು ನಾನು ವಿಜ್ಞಾನ ಪಾಠದಲ್ಲಿ ಕಲಿತೆ.', 'article', 'kn', 'approved', { ago: 3 });
  const p3 = await post(stu['meena.k'], 5, 'My rangoli for Deepavali', 'I drew this rangoli with coloured chalk powder in front of our house. I used a dot grid and joined the dots in a circle. The petals have six colours. My mother helped me to fill the colours.', 'drawing', 'en', 'approved',
    { featured: true, image: 'seed/rangoli-drawing.png', alt: 'A round rangoli with colourful petals', ago: 4 });
  const p4 = await post(stu['rahul.p'], 8, 'Do seeds grow in the dark?', 'I put 5 green gram seeds in two boxes. One box was in the sunlight and the other was in a dark cupboard. After one week both had sprouted, but the seedlings in the dark were thin and pale yellow. The ones in light were green and strong. So seeds can sprout in the dark, but plants need light to become healthy.', 'experiment', 'en', 'approved', { featured: true, ago: 5 });
  const p5 = await post(stu['sneha.m'], 9, 'Rainwater harvesting for our school', 'Our school roof is big, and during rain a lot of water flows away. My idea is to attach a pipe to the roof gutter and store the water in a tank. We can use the water for the school garden and for cleaning. I have drawn a simple plan and the teacher helped me check the cost. We need a tank, pipes and a filter made of sand and stones.', 'project', 'en', 'approved', { featured: true, ago: 6 });
  const p6 = await post(stu['divya.h'], 6, 'ಹಗಲಿನಲ್ಲಿ ನಕ್ಷತ್ರಗಳು ಏಕೆ ಕಾಣುವುದಿಲ್ಲ?', 'ರಾತ್ರಿ ಆಕಾಶದಲ್ಲಿ ಸಾವಿರಾರು ನಕ್ಷತ್ರಗಳು ಕಾಣುತ್ತವೆ. ಆದರೆ ಹಗಲಿನಲ್ಲಿ ಒಂದೂ ಕಾಣುವುದಿಲ್ಲ. ಇದಕ್ಕೆ ಕಾರಣ ಏನು? ಯಾರಾದರೂ ಹೇಳುತ್ತೀರಾ?', 'question', 'kn', 'approved', { ago: 1 });
  const p7 = await post(teacher, null, 'How to write a good science project report', 'A good report has a clear title, a question you want to answer, a list of materials, the steps you followed, what you observed and a short conclusion. Draw neat diagrams and write in your own words. Remember to thank those who helped you.', 'article', 'en', 'approved', { ago: 7 });
  const p8 = await post(stu['arjun.b'], 9, 'My discovery: shadows are shortest at noon', 'I measured the shadow of a one metre stick every hour from 9 am to 3 pm. The shadow was long in the morning, shortest around noon, and long again in the evening. This is because the Sun is highest in the sky at midday.', 'discovery', 'en', 'approved', { ago: 8 });
  await post(stu['vikram.g'], 8, 'An octopus has three hearts', 'I found this fact in a library book. Two hearts pump blood to the gills and one pumps blood to the rest of the body. I want to learn more about sea animals.', 'fact', 'en', 'pending', { ago: 0 });
  await post(stu['divya.h'], 6, 'ನನ್ನ ಊರಿನ ಕೆರೆ', 'ನಮ್ಮ ಊರಿನಲ್ಲಿ ಒಂದು ದೊಡ್ಡ ಕೆರೆ ಇದೆ. ಅಲ್ಲಿ ಬೆಳಿಗ್ಗೆ ಹಕ್ಕಿಗಳು ಬರುತ್ತವೆ. ನಾನು ಅಲ್ಲಿ ಬೆಳ್ಳಕ್ಕಿ ಮತ್ತು ಮೀನುಗಳನ್ನು ನೋಡಿದ್ದೇನೆ. ಕೆರೆಯನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಬೇಕು.', 'article', 'kn', 'pending', { ago: 0 });
  const approvedPosts = [p1, p2, p3, p4, p5, p6, p7, p8];
  const likers = Object.values(stu);
  for (const pid of approvedPosts) for (const uid of likers.sort(() => Math.random() - 0.5).slice(0, rnd(2, 9))) await q('INSERT INTO post_reactions VALUES ($1,$2) ON CONFLICT DO NOTHING', [pid, uid]);
  await q(`INSERT INTO post_comments(post_id,author_id,school_id,body,status) VALUES
    ($1,$2,$3,'Great experiment! Did you try other seeds too?','approved'), ($4,$5,$3,'ಚೆನ್ನಾಗಿ ವಿವರಿಸಿದ್ದೀಯ ಕಿರಣ್!','approved'),
    ($6,$7,$3,'ನಕ್ಷತ್ರಗಳು ಹಗಲಿನಲ್ಲೂ ಇರುತ್ತವೆ, ಆದರೆ ಸೂರ್ಯನ ಬೆಳಕು ತುಂಬಾ ಪ್ರಕಾಶಮಾನ.','approved')`,
    [p4, teacher, s1.id, p2, teacher, p6, teacher]);
  const pc = (await q(`INSERT INTO post_comments(post_id,author_id,school_id,body,status) VALUES ($1,$2,$3,'Can you tell how you made the colours?','pending') RETURNING id`, [p3, stu['kiran.s'], s1.id])).rows[0].id;
  await q(`INSERT INTO moderation_requests(entity_type,entity_id,school_id,class_id) VALUES ('comment',$1,$2,$3)`, [pc, s1.id, s1.classIds[7]]);
  await q(`INSERT INTO reports(reporter_id,school_id,entity_type,entity_id,reason,details) VALUES ($1,$2,'post',$3,'wrong_info','I think the bees do not add the enzyme, please check.')`, [stu['rahul.p'], s1.id, p1]);

  // ---------- learning activity for the demo student + analytics ----------
  const demo = stu['student.demo'];
  const prog = async (user_: number, slug: string, lang: string, percent: number, position: number, ago = 0) =>
    q(`INSERT INTO reading_progress(user_id,resource_id,language,percent,position,last_opened_at) VALUES ($1,$2,$3,$4,$5, now() - ($6 || ' days')::interval)
       ON CONFLICT DO NOTHING`, [user_, resIds[slug], lang, percent, position, ago]);
  await prog(demo, 'fractions', 'en', 40, 2);
  await prog(demo, 'little-seed', 'en', 65, 450, 1);
  await prog(demo, 'solar-system', 'en', 100, 2, 2);
  await prog(demo, 'tenali-answer', 'kn', 30, 250, 3);
  await q(`INSERT INTO bookmarks(user_id,item_type,item_id) VALUES ($1,'resource',$2),($1,'resource',$3),($1,'post',$4)`, [demo, resIds['solar-system'], resIds['thirsty-crow'], p4]);
  await q(`INSERT INTO recommendations(resource_id,teacher_id,school_id,class_id,note) VALUES ($1,$2,$3,$4,$5),($6,$2,$3,NULL,$7)`,
    [resIds['fractions'], teacher, s1.id, s1.classIds[6], 'Please read this before our next maths class.', resIds['save-water'], 'World Water Day reading for everyone.']);
  await q(`INSERT INTO notifications(user_id,kind,payload,link) VALUES
    ($1,'recommended','{"teacher":"Savitha Rao"}','/library/${resIds['fractions']}'),
    ($1,'post_approved','{"title":"Honey never goes bad!"}','/knowledge/${p1}')`, [demo]);

  // simulated usage: views and quiz attempts over the last 30 days (aggregated analytics only)
  const slugs = Object.keys(resIds);
  const allStudents = Object.values(stu);
  const viewRows: any[] = [];
  for (let i = 0; i < 260; i++) {
    const slug = slugs[rnd(0, slugs.length - 1)];
    viewRows.push([allStudents[rnd(0, allStudents.length - 1)], s1.id, resIds[slug], Math.random() < 0.6 ? 'kn' : 'en', daysAgo(rnd(0, 29))]);
  }
  for (const r of viewRows) await q('INSERT INTO resource_views(user_id,school_id,resource_id,language,viewed_at) VALUES ($1,$2,$3,$4,$5)', r);
  for (let i = 0; i < 90; i++) {
    const z = quizIds[rnd(0, quizIds.length - 1)];
    const qs = quizQuestions[z]; const answers: Record<string, any> = {}; let score = 0;
    for (const id of qs) { const ok = Math.random() < 0.68; if (ok) score++; answers[id] = { given: null, correct: ok }; }
    await q('INSERT INTO quiz_attempts(quiz_id,user_id,school_id,score,total,answers,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [z, allStudents[rnd(0, allStudents.length - 1)], s1.id, score, qs.length, JSON.stringify(answers), daysAgo(rnd(0, 29))]);
  }
  for (let i = 0; i < 30; i++) await q('INSERT INTO resource_views(user_id,school_id,resource_id,language,viewed_at) VALUES ($1,$2,$3,$4,$5)', [stu2[rnd(0, 1)], s2.id, resIds[slugs[rnd(0, 5)]], 'kn', daysAgo(rnd(0, 20))]);

  console.log('\nSeed complete.');
  console.log(`Demo accounts (password: ${PASSWORD})`);
  console.log('  student.demo       Student (Class 6)\n  student.primary    Student (Class 2)\n  student.senior     Student (Class 9)');
  console.log('  teacher.demo       Teacher\n  schooladmin.demo   School administrator\n  admin.demo         Platform administrator');
  await closePool();
}
main().catch((e) => { console.error(e); process.exit(1); });
