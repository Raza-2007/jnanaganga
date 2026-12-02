# Deployment

The server can serve the built client, so one small Node service plus Supabase is enough.

## 1. Supabase
* Create a project. Run `npm run db:migrate` and `npm run db:seed` from `server/` with the production `.env` (skip `db:seed` for real schools, or edit the demo accounts first).
* The private storage bucket (`resources`) is created automatically.
* Keep `SUPABASE_SERVICE_ROLE_KEY` secret. It must never be placed in `client/`.

## 2. Environment (server)
`NODE_ENV=production`, `PORT`, `CLIENT_ORIGIN` (your site URL), `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`,
and two long random secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
Serve over HTTPS (cookies are `Secure` in production and the PWA needs it).

## 3. Build and run (for example on Render, Railway or a VPS)
```
cd client && npm ci && npm run build
cd ../server && npm ci && npm start     # serves ../client/dist and /api on $PORT
```
Run both folders from the repository root layout so `server` can find `../client/dist`. Health check: `GET /api/health`.

## 4. Before real use
* Change all demo passwords or remove demo accounts; replace sample schools.
* Review data-protection obligations for children's data in India (DPDP Act 2023: verifiable parental or school consent, data minimisation, no tracking). The app stores only name, class, username and activity counts.
* Back up the database (Supabase has daily backups on paid plans) and set an upload retention policy.
