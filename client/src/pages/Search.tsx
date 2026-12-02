import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SearchX } from 'lucide-react';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { Badge, Card, CardSkeletons, EmptyState, ErrorBox, Field, PageTitle, Select, Tabs } from '../components/ui';
import { PostCard, ResourceGrid } from '../components/domain';
import { QuizCard } from './Quizzes';

export default function Search() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const { subjects } = useMeta();
  const nameOf = useNameOf();
  const f = { q: sp.get('q') ?? '', type: sp.get('type') ?? 'all', subject: sp.get('subject') ?? '', class: sp.get('class') ?? '', lang: sp.get('lang') ?? '' };
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };
  const r = useApi('search', '/me/search', f, { enabled: f.q.length > 0 });
  const d = r.data;
  const counts = { resources: d?.resources.length ?? 0, stories: d?.stories.length ?? 0, posts: d?.posts.length ?? 0, quizzes: d?.quizzes.length ?? 0 };
  const total = counts.resources + counts.stories + counts.posts + counts.quizzes;
  const show = (k: string) => f.type === 'all' || f.type === k;

  return (
    <div>
      <PageTitle title={t('search.resultsFor', { q: f.q })} sub={d ? t('search.found', { n: total }) : undefined} />
      <div className="grid grid-cols-3 gap-3 mb-4">
        <Field label={t('library.subject')} htmlFor="ss"><Select id="ss" value={f.subject} onChange={(e) => set('subject', e.target.value)}><option value="">{t('common.all')}</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{nameOf(s)}</option>)}</Select></Field>
        <Field label={t('library.class')} htmlFor="sc"><Select id="sc" value={f.class} onChange={(e) => set('class', e.target.value)}><option value="">{t('common.all')}</option>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{t('common.classN', { n: i + 1 })}</option>)}</Select></Field>
        <Field label={t('library.language')} htmlFor="sl"><Select id="sl" value={f.lang} onChange={(e) => set('lang', e.target.value)}><option value="">{t('common.all')}</option><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select></Field>
      </div>
      <div className="mb-6"><Tabs value={f.type} onChange={(v) => set('type', v)} items={[{ id: 'all', label: t('common.all') }, { id: 'resources', label: t('search.books'), count: counts.resources }, { id: 'stories', label: t('search.stories'), count: counts.stories }, { id: 'posts', label: t('search.posts'), count: counts.posts }, { id: 'quizzes', label: t('search.quizzes'), count: counts.quizzes }]} /></div>

      {!f.q ? <EmptyState icon={SearchX} title={t('search.startTitle')} text={t('search.startText')} /> : r.isLoading ? <CardSkeletons n={4} /> : r.error ? <ErrorBox error={r.error} onRetry={() => r.refetch()} /> : total === 0 ? (
        <EmptyState icon={SearchX} title={t('search.noneTitle')} text={t('search.noneText')} action={<Link className="font-bold underline text-brand" to="/library">{t('nav.library')}</Link>} />
      ) : (
        <div className="space-y-8">
          {show('resources') && counts.resources > 0 && <section><h2 className="text-xl font-bold mb-3">{t('search.books')}</h2><ResourceGrid items={d.resources} compact /></section>}
          {show('stories') && counts.stories > 0 && <section><h2 className="text-xl font-bold mb-3">{t('search.stories')}</h2><ResourceGrid items={d.stories} compact /></section>}
          {show('posts') && counts.posts > 0 && <section><h2 className="text-xl font-bold mb-3">{t('search.posts')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">{d.posts.map((p: any) => <Link key={p.id} to={`/knowledge/${p.id}`}><Card className="p-4 hover:shadow-pop"><div className="flex gap-2 mb-1"><Badge tone="leaf">{t(`post.cat.${p.category}`)}</Badge></div><p className="font-bold">{p.title}</p><p className="text-sm text-muted line-clamp-2">{p.excerpt}</p></Card></Link>)}</div></section>}
          {show('quizzes') && counts.quizzes > 0 && <section><h2 className="text-xl font-bold mb-3">{t('search.quizzes')}</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{d.quizzes.map((z: any) => <QuizCard key={z.id} z={{ ...z, question_count: 0 }} />)}</div></section>}
        </div>
      )}
    </div>
  );
}
