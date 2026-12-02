// Starts a throwaway local PostgreSQL (no Docker needed) for development & tests.
// Connection: postgresql://postgres:postgres@localhost:54329/jnanaganga
import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), '.pgdata');
const pg = new EmbeddedPostgres({ databaseDir: dataDir, user: 'postgres', password: 'postgres', port: 54329, persistent: true, initdbFlags: ['--encoding=UTF8', '--locale=C'] });
const fresh = !fs.existsSync(path.join(dataDir, 'PG_VERSION'));
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase('jnanaganga');
console.log('Local Postgres ready: postgresql://postgres:postgres@localhost:54329/jnanaganga');
process.on('SIGINT', async () => { await pg.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);
