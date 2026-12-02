import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';
import { api } from '../lib/api';
import { Button, CardSkeletons, EmptyState, ErrorBox, PageTitle, Tabs } from '../components/ui';
import { PostCard, ResourceGrid } from '../components/domain';

export default function Bookmarks() {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState<'resources' | 'posts'>('resources');
  const q = useQuery({ queryKey: ['bookmarks', i18n.language], queryFn: () => api.get(`/me/bookmarks?ui=${i18n.language}`) });
  const res = q.data?.resources ?? [], posts = q.data?.posts ?? [];
  return (
    <div>
      <PageTitle title={t('bookmarks.title')} sub={t('bookmarks.sub')} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'resources', label: t('bookmarks.books'), count: res.length }, { id: 'posts', label: t('bookmarks.posts'), count: posts.length }]} />
      <div className="mt-5">
        {q.isLoading ? <CardSkeletons n={4} /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : tab === 'resources' ? (
          res.length ? <ResourceGrid items={res} /> : <EmptyState icon={Bookmark} title={t('bookmarks.emptyTitle')} text={t('bookmarks.emptyText')} action={<Button to="/library">{t('nav.library')}</Button>} />
        ) : posts.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{posts.map((p: any) => <PostCard key={p.id} p={{ ...p, comments: 0 }} />)}</div>
          : <EmptyState icon={Bookmark} title={t('bookmarks.emptyTitle')} text={t('bookmarks.emptyPosts')} action={<Button to="/knowledge">{t('nav.knowledge')}</Button>} />}
      </div>
    </div>
  );
}
