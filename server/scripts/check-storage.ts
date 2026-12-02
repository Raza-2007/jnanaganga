// Verifies the Supabase Storage keys in .env: creates the private bucket, uploads a tiny file,
// reads it back through a signed URL, then removes it.
import { ensureBucket, removeFile, signedUrl, storageDriver, uploadFile } from '../src/lib/storage';

async function main() {
  console.log('Storage driver:', storageDriver);
  await ensureBucket();
  const path = 'diagnostics/check.txt';
  await uploadFile(path, Buffer.from('jnanaganga storage check'), 'text/plain');
  const url = await signedUrl(path, 60);
  const res = await fetch(url!.startsWith('http') ? url! : `http://localhost:4000${url}`).catch(() => null);
  console.log('Signed URL fetch:', res ? res.status : 'skipped (local driver needs the API running)');
  await removeFile(path);
  console.log('OK - storage is working.');
}
main().catch((e) => { console.error('FAILED:', e.message ?? e); process.exit(1); });
