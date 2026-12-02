import PDFDocument from 'pdfkit';
import path from 'node:path';

const fontDir = (pkg: string) => path.resolve(process.cwd(), 'node_modules/@fontsource', pkg, 'files');
const KN = fontDir('noto-sans-kannada');
const LT = fontDir('atkinson-hyperlegible');

export interface Block {
  h?: string;                 // heading
  p?: string;                 // paragraph
  list?: string[];            // bullet list
  table?: string[][];         // first row = header
  note?: string;              // highlighted tip box
}
export interface DocSpec {
  title: string;
  subtitle: string;
  lang: 'kn' | 'en';
  blocks: Block[];
  landscape?: boolean;
  color?: string;             // accent hex
}

const NAVY = '#16285f';

/** Render a small, attractive, original educational PDF (works for Kannada and English). */
export function makePdf(spec: DocSpec): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: spec.landscape ? 'landscape' : 'portrait', margin: 48, info: { Title: spec.title, Author: 'Jnanaganga demo content' } });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('kn4', path.join(KN, 'noto-sans-kannada-kannada-400-normal.woff'));
    doc.registerFont('kn7', path.join(KN, 'noto-sans-kannada-kannada-700-normal.woff'));
    doc.registerFont('kl4', path.join(KN, 'noto-sans-kannada-latin-400-normal.woff'));
    doc.registerFont('kl7', path.join(KN, 'noto-sans-kannada-latin-700-normal.woff'));
    doc.registerFont('l4', path.join(LT, 'atkinson-hyperlegible-latin-400-normal.woff'));
    doc.registerFont('l7', path.join(LT, 'atkinson-hyperlegible-latin-700-normal.woff'));

    const accent = spec.color ?? '#2f9e5b';
    const W = doc.page.width, H = doc.page.height, M = 48;
    const contentW = W - M * 2;

    function write(text: string, o: { size: number; bold?: boolean; color?: string; width?: number; x?: number; gap?: number; align?: 'left' | 'center' }) {
      const runs = text.split(/([ಀ-೿]+)/).filter(Boolean);
      doc.fillColor(o.color ?? '#1d2433').fontSize(o.size);
      const x = o.x ?? doc.x;
      runs.forEach((r, i) => {
        const kan = /[ಀ-೿]/.test(r);
        const f = kan ? (o.bold ? 'kn7' : 'kn4') : spec.lang === 'kn' ? (o.bold ? 'kl7' : 'kl4') : o.bold ? 'l7' : 'l4';
        doc.font(f);
        const opts: any = { width: o.width ?? contentW, lineGap: o.gap ?? 3, continued: i < runs.length - 1, align: o.align ?? 'left' };
        if (i === 0) doc.text(r, x, doc.y, opts); else doc.text(r, opts);
      });
    }
    const height = (text: string, size: number, width: number, bold = false) => {
      doc.font(/[ಀ-೿]/.test(text) ? (bold ? 'kn7' : 'kn4') : spec.lang === 'kn' ? (bold ? 'kl7' : 'kl4') : bold ? 'l7' : 'l4').fontSize(size);
      return doc.heightOfString(text, { width, lineGap: 3 });
    };
    const ensure = (h: number) => { if (doc.y + h > H - 70) doc.addPage(); };

    // footer on every page
    const footer = () => {
      const { x, y } = doc;
      const bm = doc.page.margins.bottom;
      doc.page.margins.bottom = 0; // otherwise writing near the bottom triggers another page
      doc.font('l4').fontSize(8).fillColor('#7a8499');
      doc.text('Jnanaganga - sample learning material (original content)', M, H - 36, { width: contentW, align: 'center', lineBreak: false });
      doc.page.margins.bottom = bm;
      doc.x = x; doc.y = y;
    };
    doc.on('pageAdded', footer);
    footer();

    // cover band
    doc.rect(0, 0, W, 130).fill(NAVY);
    doc.rect(0, 130, W, 6).fill(accent);
    doc.x = M; doc.y = 36;
    write(spec.title, { size: 26, bold: true, color: '#ffffff', gap: 4 });
    doc.moveDown(0.3);
    write(spec.subtitle, { size: 12, color: '#d6def7' });
    doc.x = M; doc.y = 160;

    for (const b of spec.blocks) {
      doc.x = M;
      if (b.h) {
        ensure(60);
        doc.moveDown(0.4);
        write(b.h, { size: 16, bold: true, color: NAVY });
        doc.moveDown(0.25);
      }
      if (b.p) {
        ensure(height(b.p, 12, contentW) + 8);
        doc.x = M; write(b.p, { size: 12, gap: 4 });
        doc.moveDown(0.5);
      }
      if (b.list) {
        for (const item of b.list) {
          ensure(height(item, 12, contentW - 18) + 6);
          const y0 = doc.y;
          doc.circle(M + 5, y0 + 8, 2.6).fill(accent);
          doc.y = y0; write(item, { size: 12, x: M + 18, width: contentW - 18, gap: 4 });
          doc.moveDown(0.25);
        }
        doc.moveDown(0.3);
      }
      if (b.table) {
        const cols = b.table[0].length;
        const cw = contentW / cols;
        b.table.forEach((row, ri) => {
          const h = Math.max(...row.map((c) => height(c, 11, cw - 12, ri === 0))) + 12;
          ensure(h + 4);
          const y0 = doc.y;
          if (ri === 0) doc.rect(M, y0, contentW, h).fill(NAVY);
          else if (ri % 2 === 0) doc.rect(M, y0, contentW, h).fill('#f1f5f2');
          row.forEach((cell, ci) => {
            doc.y = y0 + 6;
            write(cell, { size: 11, bold: ri === 0, color: ri === 0 ? '#ffffff' : '#1d2433', x: M + ci * cw + 6, width: cw - 12 });
          });
          doc.y = y0 + h;
        });
        doc.x = M; doc.moveDown(0.8);
      }
      if (b.note) {
        const h = height(b.note, 12, contentW - 28) + 24;
        ensure(h + 6);
        const y0 = doc.y;
        doc.roundedRect(M, y0, contentW, h, 8).fill('#fff4d6');
        doc.rect(M, y0, 5, h).fill('#f59e0b');
        doc.y = y0 + 12; write(b.note, { size: 12, x: M + 18, width: contentW - 28, color: '#5b4300' });
        doc.y = y0 + h; doc.x = M; doc.moveDown(0.8);
      }
    }
    doc.end();
  });
}
