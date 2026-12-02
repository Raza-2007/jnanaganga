import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Flag, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { fmtDate } from '../lib/util';
import { Badge, Button, Card, Check as Checkbox, EmptyState, ErrorBox, Input, PageTitle, Skeleton, Tabs } from '../components/ui';

function QueueItem({ m }: { m: any }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const [feature, setFeature] = useState(false);
  const decide = useMutation({
    mutationFn: (decision: 'approve' | 'reject') => api.post(`/moderation/${m.id}/decision`, { decision, note: note || undefined, featured: decision === 'approve' && feature }),
    onSuccess: (_r, d) => { toast.ok(d === 'approve' ? t('mod.approved') : t('mod.rejected')); qc.invalidateQueries({ queryKey: ['moderation'] }); qc.invalidateQueries({ queryKey: ['an-teacher'] }); },
    onError: (e: any) => toast.err(e.message),
  });
  const isPost = m.entity_type === 'post';
  return (
    <Card className="p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={isPost ? 'leaf' : 'brand'}>{isPost ? t('mod.post') : t('mod.comment')}</Badge>
        {isPost && <><Badge tone="muted">{t(`post.cat.${m.category}`)}</Badge><Badge tone="muted">{t(`lang.short.${m.language}`)}</Badge></>}
        <span className="text-sm text-muted">{m.author_name}{m.author_grade ? ` · ${t('common.classN', { n: m.author_grade })}` : ''} · {fmtDate(m.created_at, i18n.language)}</span>
      </div>
      {isPost ? (
        <>
          <h3 className="font-bold text-lg" lang={m.language}>{m.post_title}</h3>
          <p className="whitespace-pre-line" lang={m.language}>{m.post_body}</p>
          {m.image_url && <img src={m.image_url} alt={m.image_alt ?? ''} className="max-h-64 rounded-xl border border-line" />}
        </>
      ) : (
        <>
          <p className="text-sm text-muted">{t('mod.onPost')} <Link className="underline font-bold" to={`/knowledge/${m.comment_post_id}`}>{m.comment_post_title}</Link></p>
          <p className="text-lg">"{m.comment_body}"</p>
        </>
      )}
      {m.status === 'pending' ? (
        <div className="space-y-3 pt-1">
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder={t('mod.notePlaceholder')} aria-label={t('mod.note')} />
          <div className="flex flex-wrap items-center gap-3 justify-between">
            {isPost ? <Checkbox label={t('mod.feature')} checked={feature} onChange={(e) => setFeature(e.target.checked)} /> : <span />}
            <div className="flex gap-2">
              <Button variant="danger" icon={X} loading={decide.isPending && decide.variables === 'reject'} onClick={() => decide.mutate('reject')}>{t('mod.reject')}</Button>
              <Button variant="leaf" icon={Check} loading={decide.isPending && decide.variables === 'approve'} onClick={() => decide.mutate('approve')}>{t('mod.approve')}</Button>
            </div>
          </div>
        </div>
      ) : <Badge tone={m.status === 'approved' ? 'leaf' : 'danger'}>{t(`status.${m.status}`)}{m.note ? ` · ${m.note}` : ''}</Badge>}
    </Card>
  );
}

function ReportItem({ r }: { r: any }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const resolve = useMutation({
    mutationFn: (action: 'remove' | 'dismiss' | 'resolve') => api.post(`/reports/${r.id}/resolve`, { action, note }),
    onSuccess: () => { toast.ok(t('mod.reportClosed')); qc.invalidateQueries({ queryKey: ['reports'] }); },
    onError: (e: any) => toast.err(e.message),
  });
  const link = r.entity_type === 'resource' ? `/library/${r.entity_id}` : r.entity_type === 'post' ? `/knowledge/${r.entity_id}` : null;
  return (
    <Card className="p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2"><Badge tone="danger"><Flag size={12} aria-hidden />{t(`report.r.${r.reason}`)}</Badge><Badge tone="muted">{t(`mod.${r.entity_type}`)}</Badge>
        <span className="text-sm text-muted">{t('mod.reportedBy', { name: r.reporter_first })} · {fmtDate(r.created_at, i18n.language)}</span></div>
      <p className="font-bold">{link ? <Link to={link} className="underline">{r.summary}</Link> : r.summary}</p>
      {r.details && <p className="text-sm">"{r.details}"</p>}
      {r.status === 'open' ? (
        <div className="space-y-2 pt-1"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('mod.notePlaceholder')} aria-label={t('mod.note')} maxLength={300} />
          <div className="flex flex-wrap gap-2 justify-end">
            <Button size="sm" variant="ghost" onClick={() => resolve.mutate('dismiss')}>{t('mod.dismiss')}</Button>
            <Button size="sm" variant="secondary" onClick={() => resolve.mutate('resolve')}>{t('mod.markResolved')}</Button>
            <Button size="sm" variant="danger" onClick={() => resolve.mutate('remove')}>{t('mod.removeContent')}</Button></div></div>
      ) : <Badge tone="muted">{t(`mod.rs.${r.status}`)}</Badge>}
    </Card>
  );
}

export default function Moderation() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') ?? 'posts') as 'posts' | 'comments' | 'reports' | 'history';
  const posts = useQuery({ queryKey: ['moderation', 'post'], queryFn: () => api.get('/moderation?type=post&status=pending') });
  const comments = useQuery({ queryKey: ['moderation', 'comment'], queryFn: () => api.get('/moderation?type=comment&status=pending') });
  const reports = useQuery({ queryKey: ['reports', 'open'], queryFn: () => api.get('/reports') });
  const history = useQuery({ queryKey: ['moderation', 'history'], queryFn: async () => { const [a, b] = await Promise.all([api.get('/moderation?status=approved'), api.get('/moderation?status=rejected')]); return [...a.items, ...b.items].sort((x: any, y: any) => +new Date(y.decided_at) - +new Date(x.decided_at)).slice(0, 30); }, enabled: tab === 'history' });
  const cur = tab === 'posts' ? posts : tab === 'comments' ? comments : tab === 'reports' ? reports : history;
  const items = tab === 'history' ? history.data ?? [] : cur.data?.items ?? [];
  return (
    <div>
      <PageTitle title={t('mod.title')} sub={t('mod.sub')} />
      <Tabs value={tab} onChange={(v) => setSp({ tab: v })} items={[
        { id: 'posts', label: t('mod.tabPosts'), count: posts.data?.items.length }, { id: 'comments', label: t('mod.tabComments'), count: comments.data?.items.length },
        { id: 'reports', label: t('mod.tabReports'), count: reports.data?.items.length }, { id: 'history', label: t('mod.tabHistory') }]} />
      <div className="mt-5 space-y-4">
        {cur.isLoading ? <Skeleton className="h-40" /> : cur.error ? <ErrorBox error={cur.error} onRetry={() => cur.refetch()} /> : items.length === 0 ? (
          <EmptyState icon={tab === 'comments' ? MessageCircle : ShieldCheck} title={t('mod.emptyTitle')} text={t('mod.emptyText')} />
        ) : items.map((m: any) => tab === 'reports' ? <ReportItem key={m.id} r={m} /> : <QueueItem key={m.id} m={m} />)}
      </div>
    </div>
  );
}
