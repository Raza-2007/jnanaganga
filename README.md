# ಜ್ಞಾನಗಂಗಾ · Jnanaganga

A digital library and knowledge-sharing platform for government school students (Classes 1-10) in Karnataka.
Kannada by default, English one tap away. Built as a college project; all content is original or public domain demo material.

**Modules:** Digital Library (PDF reader, filters, bookmarks, continue reading, offline copies) · Knowledge Corner (teacher-moderated student posts) ·
Quizzes and puzzles · Reading Zone (stories with text size and read-aloud) · Student, Teacher, School and Platform dashboards · PWA.

## Stack
React + TypeScript + Tailwind v4 + React Router + React Query + i18next (client) · Node + Express + Zod (server) ·
PostgreSQL and Storage on Supabase · bcrypt + JWT access token with rotating httpOnly refresh cookie.

```
client/   React app (Vite, PWA)          server/   Express API, SQL migrations, seed, tests
docs/     API, deployment, testing        server/db/migrations/001_init.sql   database schema
```

## Setup

Requirements: Node 20+ (tested on 26).

1. **Supabase.** In your project copy these into `server/.env` (see `server/.env.example`):
   * `DATABASE_URL` - Project Settings > Database > Connection string > **URI** (Session pooler). It must start with `postgresql://`.
   * `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` - Project Settings > API. The service key stays on the server only.
2. Install and prepare:
   ```powershell
   cd server; npm install; npm run db:migrate; npm run db:seed
   cd ../client; npm install
   ```
   `db:migrate` creates the tables and the private storage bucket; `db:seed` loads demo schools, accounts, PDFs, stories, quizzes and posts (re-running it resets demo data).
3. Run (two terminals):
   ```powershell
   cd server; npm run dev      # API on http://localhost:4000
   cd client; npm run dev      # app on http://localhost:5173
   ```
4. Check storage keys any time: `cd server; npx tsx scripts/check-storage.ts`.

**No Supabase yet?** `cd server; npm run db:local` starts a local PostgreSQL (no Docker). Use
`DATABASE_URL=postgresql://postgres:postgres@localhost:54329/jnanaganga` and `STORAGE_DRIVER=local` (files go to `server/uploads`).

## Demo accounts (password `Demo@1234`)
| Username | Role |
|---|---|
| `student.demo` | Student, Class 6 (middle layout) |
| `student.primary` | Student, Class 2 (big-tile primary layout) |
| `student.senior` | Student, Class 9 |
| `teacher.demo` | Teacher (classes 5-9) |
| `schooladmin.demo` | School administrator |
| `admin.demo` | Platform administrator |

## Design decisions worth knowing
* **No self sign-up.** Teachers create student accounts (one by one or a whole class with printable credentials); school admins manage teachers; the platform admin creates schools. Temporary passwords must be changed.
* **Moderation.** Student posts and comments stay invisible to others until a teacher approves them; reports go to teachers and admins. No direct messages exist.
* **Privacy.** Students store name, class and username only. Public pages show no student names. Analytics are aggregated, with no rankings of individual children.
* **Files.** Allow-listed types (PDF, PNG/JPG/WEBP, MP3/OGG, MP4), size caps, magic-byte checks, private bucket and short-lived signed URLs.
* **Offline.** App shell and last-seen data are cached by the service worker; books are saved on request (IndexedDB), not automatically.
* **Sample content.** Presentations are provided as PDF slides; no sample video or audio files are bundled (upload supports them).

See [docs/API.md](docs/API.md), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/TESTING.md](docs/TESTING.md).
