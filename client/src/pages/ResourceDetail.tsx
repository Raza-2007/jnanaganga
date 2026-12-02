import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, CheckCircle2, Download, HardDriveDownload, Pencil, Trash2, WifiOff } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { formatBytes, getOffline, removeOffline, saveOffline, useOnline } from '../lib/offline';
import { fmtDate, gradeRange, saveBlob } from '../lib/util';
import { Badge, Button, Card, ErrorBox, ProgressBar, Skeleton } from '../components/ui';
import { BookmarkButton, Cover, ReportButton, typeIcon } from '../components/domain';

export default function ResourceDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const nav = useNavigate();
  const qc = useQueryClient();
  const online = useOnline();
  const [lang, setLang] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const q = useQuery({ queryKey: ['resource', id, i18n.language], queryFn: () => api.get(`/resources/${id}?ui=${i18n.language}`) });
  const r = q.data;
  const current = lang ?? (r ? (r.variants.find((v: any) => v.language === i18n.language) ?? r.variants[0])?.language : null);
  const variant = r?.variants.find((v: any) => v.language === current);

  useEffect(() => {
    if (!r) return;
    Promise.all(r.variants.map(async (v: any) => [v.language, !!(await getOffline(r.id, v.language))] as const)).then((e) => setSaved(Object.fromEntries(e)));
  }, [r]);

  const download = useMutation({
    mutationFn: async (mode: 'file' | 'offline') => {
      const a = await api.get(`/resources/${id}/access?lang=${current}&download=1`);
      if (a.body !== null && a.body !== undefined && !a.url) {
        if (mode === 'offline') await saveOffline({ id: r.id, lang: a.language, title: a.title, type: r.resource_type, mime: 'text/plain', size: a.body.length, body: a.body, subject_kn: r.subject_kn, subject_en: r.subject_en, color: r.subject_color });
        return mode;
      }
      const res = await fetch(a.url);
      if (!res.ok) throw new Error(t('common.errorText'));
      const blob = await res.blob();
      if (mode === 'offline') await saveOffline({ id: r.id, lang: a.language, title: a.title, type: r.resource_type, mime: a.mime, size: blob.size, blob, subject_kn: r.subject_kn, subject_en: r.subject_en, color: r.subject_color });
      else saveBlob(blob, `${a.title}.${a.mime?.includes('pdf') ? 'pdf' : a.mime?.split('/')[1] ?? 'bin'}`);
      return mode;
    },
    onSuccess: (mode) => { toast.ok(mode === 'offline' ? t('offline.saved') : t('library.downloaded')); setSaved((s) => ({ ...s, [current!]: s[current!] || mode === 'offline' })); },
    onError: (e: any) => toast.err(e.offline || !navigator.onLine ? t('offline.needInternet') : e.message),
  });
  const removeSaved = async () => { await removeOffline(`dl:${r.id}:${current}`); setSaved((s) => ({ ...s, [current!]: false })); toast.ok(t('offline.removed')); qc.invalidateQueries({ queryKey: ['offline-list'] }); };
  const del = useMutation({ mutationFn: () => api.del(`/resources/${id}`), onSuccess: () => { toast.ok(t('manage.deleted')); nav('/manage/resources'); } });

  if (q.isLoading) return <div className="grid md:grid-cols-3 gap-6"><Skeleton className="aspect-[4/5]" /><div className="md:col-span-2 space-y-3"><Skeleton className="h-10" /><Skeleton className="h-6 w-1/2" /><Skeleton className="h-32" /></div></div>;
  if (q.error) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />;
  const Icon = typeIcon(r.resource_type);
  const subject = i18n.language === 'kn' ? r.subject_kn : r.subject_en;
  const canDownload = (r.allow_download || r.can_manage) && r.resource_type !== 'story';
  const canOffline = canDownload || r.resource_type === 'story';
  const hasOffline = saved[current!];

  return (
    <div className="max-w-5xl">
      <Link to="/library" className="inline-flex items-center gap-1.5 min-h-11 font-bold text-brand underline underline-offset-4 mb-3"><ArrowLeft size={18} aria-hidden />{t('library.back')}</Link>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="aspect-[4/5] md:aspect-[3/4] rounded-card overflow-hidden shadow-card border border-line"><Cover r={{ ...r, title: variant?.title ?? r.title }} /></div>
          {r.progress?.percent > 0 && <div><p className="text-sm font-bold mb-1">{t('library.progressLabel', { n: r.progress.percent })}</p><ProgressBar percent={r.progress.percent} label={t('library.progress')} /></div>}
        </div>
        <div className="md:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2"><Badge tone="sun"><Icon size={13} aria-hidden />{t(`type.${r.resource_type}`)}</Badge><Badge>{subject}</Badge><Badge tone="muted">{gradeRange(r.class_from, r.class_to, t)}</Badge>
            {r.visibility !== 'public' && <Badge tone="leaf">{t(`visibility.${r.visibility}`)}</Badge>}</div>
          <h1 className="text-2xl sm:text-4xl font-bold text-brand leading-tight" lang={current ?? undefined}>{variant?.title}</h1>
          <p className="text-lg leading-relaxed" lang={current ?? undefined}>{variant?.description}</p>

          {r.variants.length > 1 && (
            <div role="group" aria-label={t('library.chooseLanguage')} className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold">{t('library.availableIn')}</span>
              {r.variants.map((v: any) => (
                <button key={v.language} onClick={() => setLang(v.language)} aria-pressed={current === v.language}
                  className={`min-h-11 rounded-full border-2 px-4 font-bold ${current === v.language ? 'bg-brand text-brand-ink border-brand' : 'border-line bg-surface hover:border-brand'}`}>{t(`lang.${v.language}`)}</button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 items-center pt-1">
            <Button size="lg" icon={BookOpen} to={`/read/${r.id}?lang=${current}`}>{r.resource_type === 'story' ? t('library.readStory') : r.resource_type === 'video' ? t('library.watch') : r.resource_type === 'audio' ? t('library.listen') : t('library.read')}</Button>
            {!canOffline ? null : hasOffline
              ? <Button variant="secondary" icon={CheckCircle2} onClick={removeSaved}>{t('offline.remove')}</Button>
              : <Button variant="secondary" icon={HardDriveDownload} loading={download.isPending && download.variables === 'offline'} disabled={!online} onClick={() => download.mutate('offline')}>{t('offline.save')}</Button>}
            {canDownload && <Button variant="ghost" icon={Download} loading={download.isPending && download.variables === 'file'} disabled={!online} onClick={() => download.mutate('file')}>{t('library.download')}{variant?.size_bytes ? ` (${formatBytes(variant.size_bytes)})` : ''}</Button>}
            <BookmarkButton type="resource" id={r.id} active={r.bookmarked} queryKeys={[['resource', id!, i18n.language]]} />
          </div>
          {!online && <p className="text-sm text-muted flex items-center gap-2"><WifiOff size={16} aria-hidden />{t('offline.detailNote')}</p>}
          {!r.allow_download && r.resource_type !== 'story' && <p className="text-sm text-muted">{t('library.noDownload')}</p>}

          {r.recommendations?.length > 0 && (
            <Card className="p-4 bg-sun-soft border-sun/40">
              <p className="font-bold mb-1">{t('library.teacherSays')}</p>
              {r.recommendations.map((n: any, i: number) => <p key={i} className="text-sm">{n.teacher}{n.note ? `: "${n.note}"` : ''}</p>)}
            </Card>
          )}

          <Card className="p-4 text-sm grid grid-cols-2 gap-x-4 gap-y-2">
            <span className="text-muted">{t('library.author')}</span><span className="font-bold">{r.author_name}</span>
            <span className="text-muted">{t('library.added')}</span><span className="font-bold">{fmtDate(r.created_at, i18n.language)}</span>
            <span className="text-muted">{t('library.views')}</span><span className="font-bold">{r.views}</span>
            <span className="text-muted">{t('library.license')}</span><span className="font-bold">{r.license}</span>
          </Card>

          <div className="flex flex-wrap gap-2 items-center">
            <ReportButton type="resource" id={r.id} />
            {r.can_manage && <><Button variant="ghost" size="sm" icon={Pencil} to={`/manage/resources?edit=${r.id}`}>{t('common.edit')}</Button>
              <Button variant="ghost" size="sm" icon={Trash2} className="!text-danger" onClick={() => { if (confirm(t('manage.confirmDelete'))) del.mutate(); }}>{t('common.delete')}</Button></>}
          </div>
        </div>
      </div>
    </div>
  );
}
