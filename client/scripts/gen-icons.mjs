// Generates the PWA PNG icons (no external tools needed).
import zlib from 'node:zlib';
import fs from 'node:fs';
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(size) {
  const px = Buffer.alloc(size * size * 3);
  const set = (x, y, c) => { if (x < 0 || y < 0 || x >= size || y >= size) return; const i = (y * size + x) * 3; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; };
  const u = size / 64;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const X = x / u, Y = y / u;
    let c = [22, 40, 95];
    // open book (two pages)
    const page = (X >= 10 && X <= 54 && Y >= 22 + Math.abs(X - 32) * 0.0 && Y <= 48 + Math.sin((X - 10) / 44 * Math.PI * 2) * 2 - 0) && Math.abs(X - 32) > 1;
    if (page) c = [255, 253, 248];
    // river wave
    const wave = 54 + Math.sin(X / 64 * Math.PI * 3) * 3;
    if (Math.abs(Y - wave) < 2.2) c = [47, 158, 91];
    // sun
    if ((X - 48) ** 2 + (Y - 14) ** 2 < 25) c = [245, 158, 11];
    set(x, y, c);
  }
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 3 + 1)] = 0; px.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(size, 0); ih.writeUInt32BE(size, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
fs.writeFileSync('public/icon-192.png', png(192));
fs.writeFileSync('public/icon-512.png', png(512));
console.log('icons written');
