-- Jnanaganga schema (PostgreSQL / Supabase). Idempotent where practical.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('student','teacher','school_admin','platform_admin');
CREATE TYPE resource_type AS ENUM ('pdf_book','pdf_notes','presentation','image','video','audio','worksheet','story');
CREATE TYPE visibility AS ENUM ('public','school','private');
CREATE TYPE post_status AS ENUM ('pending','approved','rejected');
CREATE TYPE post_category AS ENUM ('fact','article','project','drawing','experiment','question','discovery');
CREATE TYPE quiz_kind AS ENUM ('quiz','practice','daily','puzzle');
CREATE TYPE question_type AS ENUM ('mcq','true_false','match','scramble');

-- ===== Schools, classes, sections =====
CREATE TABLE schools (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  code          TEXT UNIQUE NOT NULL,
  district      TEXT,
  block         TEXT,
  contact_email TEXT,
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE classes (
  id         SERIAL PRIMARY KEY,
  school_id  INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  grade      INT NOT NULL CHECK (grade BETWEEN 1 AND 10),
  UNIQUE (school_id, grade)
);

CREATE TABLE sections (
  id        SERIAL PRIMARY KEY,
  class_id  INT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  UNIQUE (class_id, name)
);

-- ===== Users =====
CREATE TABLE users (
  id                   SERIAL PRIMARY KEY,
  role                 user_role NOT NULL,
  school_id            INT REFERENCES schools(id) ON DELETE CASCADE,
  class_id             INT REFERENCES classes(id) ON DELETE SET NULL,
  section_id           INT REFERENCES sections(id) ON DELETE SET NULL,
  username             TEXT NOT NULL UNIQUE,
  email                TEXT,
  password_hash        TEXT NOT NULL,
  full_name            TEXT NOT NULL,
  preferred_language   TEXT NOT NULL DEFAULT 'kn',
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
  active               BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at        TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- every student belongs to a school and class; every teacher / school admin belongs to a school
  CONSTRAINT student_has_class CHECK (role <> 'student' OR (school_id IS NOT NULL AND class_id IS NOT NULL)),
  CONSTRAINT staff_has_school  CHECK (role = 'platform_admin' OR school_id IS NOT NULL)
);
CREATE INDEX users_school_role_idx ON users(school_id, role);
CREATE INDEX users_class_idx ON users(class_id);

CREATE TABLE teacher_classes (
  teacher_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id   INT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  PRIMARY KEY (teacher_id, class_id)
);

CREATE TABLE refresh_tokens (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked    BOOLEAN NOT NULL DEFAULT FALSE,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX refresh_tokens_user_idx ON refresh_tokens(user_id);

-- ===== Platform configuration =====
CREATE TABLE languages (
  code        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  native_name TEXT NOT NULL,
  enabled     BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order  INT NOT NULL DEFAULT 0
);

CREATE TABLE platform_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Subjects = the library's main categories (Mathematics, Science, ...), managed by platform admin
CREATE TABLE subjects (
  id         SERIAL PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name_kn    TEXT NOT NULL,
  name_en    TEXT NOT NULL,
  color      TEXT NOT NULL DEFAULT '#1f3a8a',
  icon       TEXT NOT NULL DEFAULT 'book',
  sort_order INT NOT NULL DEFAULT 0
);

-- Resource categories = themed collections / quick-access learning categories
CREATE TABLE resource_categories (
  id         SERIAL PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name_kn    TEXT NOT NULL,
  name_en    TEXT NOT NULL,
  icon       TEXT NOT NULL DEFAULT 'sparkles',
  sort_order INT NOT NULL DEFAULT 0
);

-- ===== Library =====
CREATE TABLE resources (
  id             SERIAL PRIMARY KEY,
  subject_id     INT NOT NULL REFERENCES subjects(id),
  resource_type  resource_type NOT NULL,
  class_from     INT NOT NULL DEFAULT 1 CHECK (class_from BETWEEN 1 AND 10),
  class_to       INT NOT NULL DEFAULT 10 CHECK (class_to BETWEEN 1 AND 10),
  author_name    TEXT NOT NULL,
  uploaded_by    INT REFERENCES users(id) ON DELETE SET NULL,
  school_id      INT REFERENCES schools(id) ON DELETE CASCADE, -- NULL = platform-wide content
  visibility     visibility NOT NULL DEFAULT 'public',
  allow_download BOOLEAN NOT NULL DEFAULT TRUE,
  cover_path     TEXT,
  license        TEXT NOT NULL DEFAULT 'Original / demo content',
  views          INT NOT NULL DEFAULT 0,
  downloads      INT NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (class_from <= class_to)
);
CREATE INDEX resources_subject_idx ON resources(subject_id);
CREATE INDEX resources_type_idx ON resources(resource_type);
CREATE INDEX resources_created_idx ON resources(created_at DESC);
CREATE INDEX resources_school_idx ON resources(school_id);

-- One row per language version of a resource (title, description, file or text body)
CREATE TABLE resource_languages (
  resource_id INT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  language    TEXT NOT NULL REFERENCES languages(code),
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_path   TEXT,
  mime_type   TEXT,
  size_bytes  INT,
  body        TEXT,           -- story text for in-app reading
  audio_path  TEXT,           -- optional narration file
  PRIMARY KEY (resource_id, language)
);
CREATE INDEX resource_languages_lang_idx ON resource_languages(language);

CREATE TABLE resource_category_map (
  resource_id INT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  category_id INT NOT NULL REFERENCES resource_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (resource_id, category_id)
);

CREATE TABLE bookmarks (
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type  TEXT NOT NULL CHECK (item_type IN ('resource','post')),
  item_id    INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_type, item_id)
);

CREATE TABLE reading_progress (
  user_id        INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id    INT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  language       TEXT NOT NULL DEFAULT 'kn',
  percent        INT NOT NULL DEFAULT 0 CHECK (percent BETWEEN 0 AND 100),
  position       INT NOT NULL DEFAULT 0, -- page number for PDFs, scroll offset (permille) for stories
  last_opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, resource_id)
);
CREATE INDEX reading_progress_recent_idx ON reading_progress(user_id, last_opened_at DESC);

-- Lightweight usage log used for simple analytics (no content, no free text)
CREATE TABLE resource_views (
  id          BIGSERIAL PRIMARY KEY,
  user_id     INT REFERENCES users(id) ON DELETE SET NULL,
  school_id   INT REFERENCES schools(id) ON DELETE CASCADE,
  resource_id INT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  language    TEXT,
  viewed_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX resource_views_school_idx ON resource_views(school_id, viewed_at DESC);
CREATE INDEX resource_views_resource_idx ON resource_views(resource_id);

CREATE TABLE recommendations (
  id          SERIAL PRIMARY KEY,
  resource_id INT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  teacher_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id   INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  class_id    INT REFERENCES classes(id) ON DELETE CASCADE, -- NULL = whole school
  note        TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX recommendations_school_idx ON recommendations(school_id, class_id);

CREATE TABLE facts (
  id       SERIAL PRIMARY KEY,
  text_kn  TEXT NOT NULL,
  text_en  TEXT NOT NULL,
  topic    TEXT NOT NULL DEFAULT 'general'
);

-- ===== Knowledge Corner =====
CREATE TABLE knowledge_posts (
  id           SERIAL PRIMARY KEY,
  author_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id    INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,
  category     post_category NOT NULL,
  language     TEXT NOT NULL REFERENCES languages(code),
  image_path   TEXT,
  image_alt    TEXT,
  status       post_status NOT NULL DEFAULT 'pending',
  featured     BOOLEAN NOT NULL DEFAULT FALSE,
  review_note  TEXT,
  reviewed_by  INT REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ
);
CREATE INDEX posts_status_idx ON knowledge_posts(status, published_at DESC);
CREATE INDEX posts_school_idx ON knowledge_posts(school_id, status);
CREATE INDEX posts_author_idx ON knowledge_posts(author_id);

CREATE TABLE post_comments (
  id         SERIAL PRIMARY KEY,
  post_id    INT NOT NULL REFERENCES knowledge_posts(id) ON DELETE CASCADE,
  author_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id  INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  body       TEXT NOT NULL,
  status     post_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX comments_post_idx ON post_comments(post_id, status);

CREATE TABLE post_reactions (
  post_id    INT NOT NULL REFERENCES knowledge_posts(id) ON DELETE CASCADE,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE moderation_requests (
  id          SERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('post','comment')),
  entity_id   INT NOT NULL,
  school_id   INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  class_id    INT REFERENCES classes(id) ON DELETE SET NULL,
  status      post_status NOT NULL DEFAULT 'pending',
  reviewer_id INT REFERENCES users(id) ON DELETE SET NULL,
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at  TIMESTAMPTZ,
  UNIQUE (entity_type, entity_id)
);
CREATE INDEX moderation_school_idx ON moderation_requests(school_id, status);

CREATE TABLE reports (
  id          SERIAL PRIMARY KEY,
  reporter_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id   INT REFERENCES schools(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('post','comment','resource')),
  entity_id   INT NOT NULL,
  reason      TEXT NOT NULL,
  details     TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
  resolved_by INT REFERENCES users(id) ON DELETE SET NULL,
  resolution  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX reports_status_idx ON reports(status, school_id);

-- ===== Quizzes =====
CREATE TABLE quizzes (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  subject_id  INT NOT NULL REFERENCES subjects(id),
  class_from  INT NOT NULL DEFAULT 1 CHECK (class_from BETWEEN 1 AND 10),
  class_to    INT NOT NULL DEFAULT 10 CHECK (class_to BETWEEN 1 AND 10),
  language    TEXT NOT NULL REFERENCES languages(code),
  kind        quiz_kind NOT NULL DEFAULT 'quiz',
  created_by  INT REFERENCES users(id) ON DELETE SET NULL,
  school_id   INT REFERENCES schools(id) ON DELETE CASCADE,
  visibility  visibility NOT NULL DEFAULT 'public',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (class_from <= class_to)
);
CREATE INDEX quizzes_subject_idx ON quizzes(subject_id);

CREATE TABLE questions (
  id          SERIAL PRIMARY KEY,
  quiz_id     INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  position    INT NOT NULL DEFAULT 0,
  type        question_type NOT NULL,
  prompt      TEXT NOT NULL,
  options     JSONB NOT NULL DEFAULT '[]',  -- mcq: [text]; match: {left:[..],right:[..]}; scramble: []
  answer      JSONB NOT NULL,               -- mcq: index; true_false: bool; match: [rightIndexForEachLeft]; scramble: "word"
  explanation TEXT NOT NULL DEFAULT ''
);
CREATE INDEX questions_quiz_idx ON questions(quiz_id, position);

CREATE TABLE quiz_attempts (
  id         SERIAL PRIMARY KEY,
  quiz_id    INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id  INT REFERENCES schools(id) ON DELETE CASCADE,
  score      INT NOT NULL,
  total      INT NOT NULL,
  answers    JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX attempts_user_idx ON quiz_attempts(user_id, created_at DESC);
CREATE INDEX attempts_quiz_idx ON quiz_attempts(quiz_id);

-- ===== Notifications =====
CREATE TABLE notifications (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,         -- translated on the client by key
  payload    JSONB NOT NULL DEFAULT '{}',
  link       TEXT,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON notifications(user_id, is_read, created_at DESC);

-- Supabase exposes the public schema through PostgREST. This app only uses the
-- server connection, so lock the tables down for the anon / authenticated API roles.
DO $$
DECLARE t RECORD;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
