import { get, set, del, keys, getMany } from 'idb-keyval';
import { useEffect, useState } from 'react';

export interface OfflineItem {
  key: string; id: number; lang: string; title: string; type: string; mime: string; size: number; savedAt: number; blob?: Blob; body?: string;
  subject_kn?: string; subject_en?: string; color?: string;
}
const k = (id: number, lang: string) => `dl:${id}:${lang}`;

export const saveOffline = (item: Omit<OfflineItem, 'key' | 'savedAt'>) =>
  set(k(item.id, item.lang), { ...item, key: k(item.id, item.lang), savedAt: Date.now() });
export const getOffline = (id: number, lang: string) => get<OfflineItem>(k(id, lang));
export const removeOffline = (key: string) => del(key);
export async function listOffline(): Promise<OfflineItem[]> {
  const ks = (await keys()).filter((x) => String(x).startsWith('dl:'));
  const items = (await getMany(ks)) as OfflineItem[];
  return items.filter(Boolean).sort((a, b) => b.savedAt - a.savedAt);
}

export function useOnline() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const u = () => setOn(true), d = () => setOn(false);
    window.addEventListener('online', u); window.addEventListener('offline', d);
    return () => { window.removeEventListener('online', u); window.removeEventListener('offline', d); };
  }, []);
  return on;
}

export function formatBytes(n?: number | null) {
  if (!n) return '';
  return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
}
