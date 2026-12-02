import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Heart, MessageCircle, Send, Star, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { fmtDate } from '../lib/util';
import { Badge, Button, Card, ErrorBox, Skeleton, Textarea } from '../components/ui';
import { BookmarkButton, ReportButton } from '../components/domain';

export default function PostDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const nav = useNavigate();
  const [comment, setComment] = useState('');
  const post = useQuery({ queryKey: ['post', id], queryFn: () => api.get(`/posts/${id}`) });
  const comments = useQuery({ queryKey: ['comments', id], queryFn: () => api.get(`/posts/${id}/comments`), enabled: post.data?.status === 'approved' });
  const p = post.data;

  const like = useMutation({ mutationFn: () => api.post(`/posts/${id}/react`), onSuccess: (r) => qc.setQueryData(['post', id], { ...p, liked: r.liked, likes: r.likes }), onError: (e: any) => toast.err(e.message) });
  const send = useMutation({
    mutationFn: () => api.post(`/posts/${id}/comments`, { body: comment }),
    onSuccess: (r) => { setComment(''); toast.ok(r.status === 'pending' ? t('post.commentPending') : t('post.commentAdded')); qc.invalidateQueries({ queryKey: ['comments', id] }); },
    onError: (e: any) => toast.err(e.message),
  });
  const delComment = useMutation({ mutationFn: (cid: number) => api.del(`/posts/comments/${cid}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', id] }) });
  const feature = useMutation({ mutationFn: (v: boolean) => api.patch(`/posts/${id}/feature`, { featured: v }), onSuccess: () => qc.invalidateQueries({ queryKey: ['post', id] }) });
  const del = useMutation({ mutationFn: () => api.del(`/posts/${id}`), onSuccess: () => { toast.ok(t('manage.deleted')); nav('/knowledge'); } });

  if (post.isLoading) return <div className="max-w-3xl space-y-3"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>;
  if (post.error) return <ErrorBox error={post.error} onRetry={() => post.refetch()} />;
  const mine = p.author_id === user!.id;

  return (
    <article className="max-w-3xl">
      <Link to="/knowledge" className="inline-flex items-center gap-1.5 min-h-11 font-bold text-brand underline underline-offset-4 mb-3"><ArrowLeft size={18} aria-hidden />{t('knowledge.back')}</Link>
      {p.status !== 'approved' && (
        <div className={`mb-4 rounded-2xl p-4 font-bold ${p.status === 'pending' ? 'bg-sun-soft text-[#5b3b00] dark:text-sun' : 'bg-danger-soft text-danger'}`} role="status">
          {p.status === 'pending' ? t('post.pendingNote') : t('post.rejectedNote')}{p.review_note ? `: ${p.review_note}` : ''}
        </div>
      )}
      <div className="flex flex-wrap gap-2 mb-2"><Badge tone="leaf">{t(`post.cat.${p.category}`)}</Badge><Badge tone="muted">{t(`lang.${p.language}`)}</Badge>{p.featured && <Badge tone="sun"><Star size={12} aria-hidden />{t('post.featured')}</Badge>}</div>
      <h1 className="text-3xl font-bold text-brand leading-tight" lang={p.language}>{p.title}</h1>
      <p className="text-muted mt-1">{p.author_first}{p.author_grade ? ` · ${t('common.classN', { n: p.author_grade })}` : ''} · {fmtDate(p.published_at ?? p.created_at, i18n.language)}</p>
      {p.image_url && <img src={p.image_url} alt={p.image_alt || p.title} className="mt-5 rounded-2xl w-full max-h-[28rem] object-contain bg-soft border border-line" />}
      <p className="mt-5 text-lg leading-relaxed whitespace-pre-line" lang={p.language}>{p.body}</p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {p.status === 'approved' && <>
          <Button variant={p.liked ? 'sun' : 'secondary'} icon={Heart} aria-pressed={p.liked} onClick={() => like.mutate()}>{p.liked ? t('post.liked') : t('post.like')} · {p.likes}</Button>
          <BookmarkButton type="post" id={p.id} active={p.bookmarked} queryKeys={[['post', id!]]} />
          <ReportButton type="post" id={p.id} />
        </>}
        {p.can_moderate && p.status === 'approved' && <Button variant="ghost" size="sm" icon={Star} onClick={() => feature.mutate(!p.featured)}>{p.featured ? t('post.unfeature') : t('post.makeFeatured')}</Button>}
        {(mine || p.can_moderate) && <Button variant="ghost" size="sm" icon={Trash2} className="!text-danger" onClick={() => { if (confirm(t('manage.confirmDelete'))) del.mutate(); }}>{t('common.delete')}</Button>}
      </div>

      {p.status === 'approved' && (
        <section className="mt-10" aria-labelledby="cm">
          <h2 id="cm" className="text-xl font-bold flex items-center gap-2 mb-3"><MessageCircle aria-hidden />{t('post.comments')}</h2>
          <div className="space-y-3 mb-5">
            {(comments.data?.items ?? []).length === 0 && <p className="text-muted">{t('post.noComments')}</p>}
            {(comments.data?.items ?? []).map((c: any) => (
              <Card key={c.id} className="p-4">
                <p className="text-sm font-bold">{c.author_first}{c.author_role !== 'student' && <Badge tone="brand" className="ml-2">{t(`role.${c.author_role}`)}</Badge>}{c.status === 'pending' && <Badge tone="sun" className="ml-2">{t('status.pending')}</Badge>}</p>
                <p className="mt-1">{c.body}</p>
                <div className="flex gap-1 mt-1">{!c.mine && <ReportButton type="comment" id={c.id} />}{(c.mine || p.can_moderate) && <Button variant="ghost" size="sm" icon={Trash2} className="!text-danger" onClick={() => delComment.mutate(c.id)}>{t('common.delete')}</Button>}</div>
              </Card>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (comment.trim().length > 1) send.mutate(); }} className="space-y-2">
            <label htmlFor="cmt" className="font-bold text-sm">{t('post.addComment')}</label>
            <Textarea id="cmt" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} className="!min-h-20" placeholder={t('post.commentPlaceholder')} />
            <p className="text-xs text-muted">{user!.role === 'student' ? t('post.commentRule') : ''}</p>
            <Button type="submit" icon={Send} loading={send.isPending} disabled={comment.trim().length < 2}>{t('post.send')}</Button>
          </form>
        </section>
      )}
    </article>
  );
}
