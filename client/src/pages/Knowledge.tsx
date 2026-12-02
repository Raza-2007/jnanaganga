import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lightbulb, Plus, SearchX, Star } from 'lucide-react';
import { useApi } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { Button, CardSkeletons, EmptyState, ErrorBox, Input, PageTitle, Pagination, Section, Select } from '../components/ui';
import { PostCard } from '../components/domain';
import { POST_CATEGORIES } from '../lib/util';

export default function Knowledge() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const category = sp.get('category') ?? '', lang = sp.get('lang') ?? '', q = sp.get('q') ?? '';
  const page = Number(sp.get('page') ?? 1);
  const [text, setText] = useState(q);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('page'); setSp(n, { replace: true }); };
  const featured = useApi('posts-featured', '/posts', { featured: 1, pageSize: 3 });
  const feed = useApi('posts', '/posts', { category, lang, q, page, pageSize: 12 });
  const filtered = !!(category || lang || q);

  return (
    <div>
      <PageTitle title={t('knowledge.title')} sub={t('knowledge.sub')} action={<Button icon={Plus} to="/knowledge/new">{t('knowledge.share')}</Button>} />
      <p className="mb-5 rounded-xl bg-leaf-soft text-leaf font-bold text-sm p-3">{t('knowledge.safe')}</p>

      {!filtered && (featured.data?.items ?? []).length > 0 && (
        <Section title={t('knowledge.featured')} icon={Star}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{featured.data.items.map((p: any) => <PostCard key={p.id} p={p} />)}</div>
        </Section>
      )}

      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={t('knowledge.filterCategory')}>
        <button onClick={() => set('category', '')} aria-pressed={!category} className={`min-h-11 px-4 rounded-full border-2 font-bold text-sm ${!category ? 'bg-brand text-brand-ink border-brand' : 'bg-surface border-line'}`}>{t('common.all')}</button>
        {POST_CATEGORIES.map((c) => <button key={c} onClick={() => set('category', c)} aria-pressed={category === c} className={`min-h-11 px-4 rounded-full border-2 font-bold text-sm ${category === c ? 'bg-brand text-brand-ink border-brand' : 'bg-surface border-line'}`}>{t(`post.cat.${c}`)}</button>)}
      </div>
      <form className="flex gap-2 mb-6" onSubmit={(e) => { e.preventDefault(); set('q', text.trim()); }}>
        <Input aria-label={t('knowledge.search')} placeholder={t('knowledge.search')} value={text} onChange={(e) => setText(e.target.value)} />
        <Select aria-label={t('library.language')} value={lang} onChange={(e) => set('lang', e.target.value)} className="!w-40"><option value="">{t('library.language')}</option><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select>
        <Button type="submit" variant="secondary">{t('search.go')}</Button>
      </form>

      <Section title={filtered ? t('knowledge.results') : t('knowledge.recent')} icon={Lightbulb}>
        {feed.isLoading ? <CardSkeletons n={6} /> : feed.error ? <ErrorBox error={feed.error} onRetry={() => feed.refetch()} /> : feed.data.items.length === 0 ? (
          <EmptyState icon={filtered ? SearchX : Lightbulb} title={t('knowledge.emptyTitle')} text={t('knowledge.emptyText')} action={<Button to="/knowledge/new">{t('knowledge.share')}</Button>} />
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{feed.data.items.map((p: any) => <PostCard key={p.id} p={p} />)}</div>
            <Pagination page={feed.data.page} pageSize={feed.data.pageSize} total={feed.data.total} onPage={(p) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n); window.scrollTo(0, 0); }} />
          </>
        )}
      </Section>
      {user?.role === 'student' && <p className="text-sm text-muted">{t('knowledge.mine')} <Link to="/learning" className="font-bold underline text-brand">{t('nav.learning')}</Link></p>}
    </div>
  );
}
