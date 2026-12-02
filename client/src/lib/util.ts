import type { TFunction } from 'i18next';

export function fmtDate(d: string | Date | null | undefined, lang: string) {
  if (!d) return '';
  return new Date(d).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const gradeRange = (from: number, to: number, t: TFunction) =>
  from === to ? t('common.classN', { n: from }) : t('common.classRange', { from, to });

export const POST_CATEGORIES = ['fact', 'article', 'project', 'drawing', 'experiment', 'question', 'discovery'] as const;
export const RESOURCE_TYPES = ['pdf_book', 'pdf_notes', 'presentation', 'image', 'video', 'audio', 'worksheet', 'story'] as const;

/** A stable number from a string, used for generated covers. */
export function hashNum(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const subjectName = (s: { name_kn: string; name_en: string } | undefined, lang: string) => (s ? (lang === 'kn' ? s.name_kn : s.name_en) : '');
