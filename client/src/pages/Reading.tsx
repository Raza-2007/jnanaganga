import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen } from 'lucide-react';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { CardSkeletons, EmptyState, ErrorBox, PageTitle, Pagination, Section, Select, Tabs } from '../components/ui';
import { HScroll, ResourceCard, ResourceGrid } from '../components/domain';

const SHELVES = ['moral-stories', 'folk-tales', 'science-stories', 'history-stories', 'biographies', 'illustrated'];

export default function Reading() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const { collections } = useMeta();
  const nameOf = useNameOf();
  const shelf = sp.get('shelf') ?? '', lang = sp.get('lang') ?? '';
  const page = Number(sp.get('page') ?? 1);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('page'); setSp(n, { replace: true }); };
  const stories = useApi('stories', '/resources', { type: 'story', collection: shelf, lang, page, pageSize: 12 });
  const cont = useApi('continue', '/me/continue');
  const reading = (cont.data?.items ?? []).filter((r: any) => r.resource_type === 'story');

  return (
    <div>
      <PageTitle title={t('reading.title')} sub={t('reading.sub')} />
      {reading.length > 0 && !shelf && (
        <Section title={t('home.continue')} icon={BookOpen}><HScroll>{reading.map((r: any) => <ResourceCard key={r.id} r={r} compact />)}</HScroll></Section>
      )}
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <Tabs value={shelf} onChange={(v) => set('shelf', v)} items={[{ id: '', label: t('common.all') }, ...SHELVES.map((s) => ({ id: s, label: nameOf(collections.find((c) => c.slug === s)) || s }))]} />
        <Select aria-label={t('library.language')} value={lang} onChange={(e) => set('lang', e.target.value)} className="!w-44"><option value="">{t('reading.anyLanguage')}</option><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select>
      </div>
      {stories.isLoading ? <CardSkeletons n={8} /> : stories.error ? <ErrorBox error={stories.error} onRetry={() => stories.refetch()} /> : stories.data.items.length === 0 ? (
        <EmptyState icon={BookOpen} title={t('reading.emptyTitle')} text={t('reading.emptyText')} />
      ) : (
        <>
          <ResourceGrid items={stories.data.items} />
          <Pagination page={stories.data.page} pageSize={stories.data.pageSize} total={stories.data.total} onPage={(p) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n); window.scrollTo(0, 0); }} />
        </>
      )}
    </div>
  );
}
