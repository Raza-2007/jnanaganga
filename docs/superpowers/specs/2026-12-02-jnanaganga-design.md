# ಜ್ಞಾನಗಂಗಾ (Jnanaganga) — Design

## Intent
Multilingual (Kannada default, English) digital library and moderated knowledge-sharing platform for Karnataka government school students (Classes 1–10) and their teachers. Purpose: a polished, fully working **college demo**, built so a real school pilot would be plausible.

## Goals
- Digital library (search, filter, PDF reader, bookmarks, continue reading, offline download).
- Knowledge Corner (student posts -> teacher approval -> public), reactions, moderated comments, reporting.
- Learning Zone (MCQ, true/false, match, daily quiz, puzzles), Reading Corner (font size, progress, audio).
- Four roles with backend-enforced RBAC; student/teacher/school/platform dashboards.
- PWA, low-bandwidth friendly, WCAG-aligned, child-safe.

## Non-goals
Real government partnerships, public leaderboards, direct messaging, enterprise features, copyrighted textbooks.

## Anti-goals
Dummy buttons; childish look; stats overload; student self-signup; unmoderated student content.

## Approaches
- **A (chosen):** Express API + Supabase as Postgres and Storage; own bcrypt + JWT (access + rotating refresh) auth; role checks in middleware. Rules visible in code.
- B: Supabase Auth + RLS, thin Express. Rejected: policies in SQL are harder to demo/test; email signup mismatches school-managed child accounts.

## Decisions
- Monorepo: `client/` (React, TS, Vite, Tailwind, React Router, React Query, i18next, Lucide, vite-plugin-pwa) and `server/` (Express, TS, Zod, pg, bcryptjs, jsonwebtoken, multer, helmet, rate-limit, @supabase/supabase-js for Storage only).
- Schema: the 19 listed entities plus join tables; SQL migrations in `server/db/migrations`, seed script creating demo accounts and openly licensed/original content.
- Accounts created by teachers/admins only; minimal student data (name, class, section, username).
- Uploads: allow-listed MIME + extension + size cap, stored in Supabase Storage, metadata in Postgres.
- Sample content: original/public-domain only; generated sample PDFs.
- UI: cream background, navy primary, green secondary, amber highlight; Noto Sans Kannada; mobile-first.

## Calls made by me (builder)
Name Jnanaganga; Supabase pooler connection string; refresh tokens in httpOnly cookie; Vite instead of Next; seed passwords are demo-only and documented.

## Phases
1 Foundation -> 2 Library -> 3 Knowledge Corner -> 4 Learning/Reading -> 5 Dashboards -> 6 PWA, a11y, tests, docs.
