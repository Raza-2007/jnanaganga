// Builds the app in Vercel's Build Output API v3 format:
//   .vercel/output/static      -> the React PWA (client/dist)
//   .vercel/output/functions/api.func -> the Express API bundled into one file
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const out = path.join(root, '.vercel/output');
fs.rmSync(out, { recursive: true, force: true });

console.log('> building client');
execSync('npm run build', { cwd: path.join(root, 'client'), stdio: 'inherit' });
fs.cpSync(path.join(root, 'client/dist'), path.join(out, 'static'), { recursive: true });

console.log('> bundling API');
const require = createRequire(path.join(root, 'server/package.json'));
const esbuild = require('esbuild');
const fn = path.join(out, 'functions/api.func');
await esbuild.build({
  entryPoints: [path.join(root, 'server/src/vercel.ts')],
  bundle: true, platform: 'node', target: 'node22', format: 'cjs',
  outfile: path.join(fn, 'index.js'),
  external: ['pg-native'],
  logLevel: 'info',
});
fs.writeFileSync(path.join(fn, '.vc-config.json'), JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs', shouldAddHelpers: false, maxDuration: 30, regions: ['sin1'] }, null, 2));

fs.writeFileSync(path.join(out, 'config.json'), JSON.stringify({
  version: 3,
  routes: [
    { src: '/sw\.js', headers: { 'Cache-Control': 'no-cache' }, continue: true },
    { src: '/assets/(.*)', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true },
    { src: '/(.*)', headers: { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN' }, continue: true },
    { src: '/api/(.*)', dest: '/api' },
    { handle: 'filesystem' },
    { src: '/(.*)', dest: '/index.html' },
  ],
}, null, 2));
console.log('> Vercel output ready');
