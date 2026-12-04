import { config, assertDatabaseUrl, assertProductionSecrets } from './config';
import { createApp } from './app';
import { ensureBucket } from './lib/storage';
import { one } from './db';

async function main() {
  assertProductionSecrets();
  assertDatabaseUrl();
  await one('SELECT 1');
  await ensureBucket();
  createApp().listen(config.port, () => console.log(`Jnanaganga API on http://localhost:${config.port}`));
}
main().catch((e) => { console.error('Startup failed:', e.message ?? e); process.exit(1); });
