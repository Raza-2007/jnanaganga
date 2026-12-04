import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api, qs } from './api';

export interface Subject { id: number; slug: string; name_kn: string; name_en: string; color: string; icon: string }
export interface Collection { id: number; slug: string; name_kn: string; name_en: string; icon: string }

export function useMeta() {
  const q = useQuery({ queryKey: ['meta'], queryFn: () => api.get('/meta'), staleTime: 10 * 60_000 });
  return { subjects: (q.data?.subjects ?? []) as Subject[], collections: (q.data?.collections ?? []) as Collection[], languages: (q.data?.languages ?? []) as any[], settings: q.data?.settings ?? {}, directUploads: !!q.data?.direct_uploads, isLoading: q.isLoading };
}

/** GET with the UI language attached so titles come back in the reader's language. */
export function useApi<T = any>(key: string, path: string, params: Record<string, any> = {}, opts: { enabled?: boolean } = {}) {
  const { i18n } = useTranslation();
  const url = path + qs({ ...params, ui: i18n.language });
  return useQuery<T>({ queryKey: [key, url], queryFn: () => api.get<T>(url), enabled: opts.enabled ?? true });
}

export function useNameOf() {
  const { i18n } = useTranslation();
  return (o: { name_kn: string; name_en: string } | undefined | null) => (o ? (i18n.language === 'kn' ? o.name_kn : o.name_en) : '');
}
