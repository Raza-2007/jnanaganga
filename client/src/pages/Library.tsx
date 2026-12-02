import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Library as LibraryIcon, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { Button, CardSkeletons, EmptyState, ErrorBox, Field, Input, PageTitle, Pagination, Select } from '../components/ui';
import { ResourceGrid } from '../components/domain';
import { RESOURCE_TYPES } from '../lib/util';

export default function Library() {
  const { t } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const { subjects, collections } = useMeta();
  const nameOf = useNameOf();
  const [showFilters, setShowFilters] = useState(false);
  const f = { q: sp.get('q') ?? '', subject: sp.get('subject') ?? '', class: sp.get('class') ?? '', lang: sp.get('lang') ?? '', type: sp.get('type') ?? '', collection: sp.get('collection') ?? '', sort: sp.get('sort') ?? 'latest' };
  const page = Number(sp.get('page') ?? 1);
  const q = useApi('library', '/resources', { ...f, page, pageSize: 12 });
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('page'); setSp(n, { replace: true }); };
  const active = ['subject', 'class', 'lang', 'type', 'collection', 'q'].filter((k) => (f as any)[k]);

  const filters = (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <Field label={t('library.subject')} htmlFor="f-sub"><Select id="f-sub" value={f.subject} onChange={(e) => set('subject', e.target.value)}><option value="">{t('common.all')}</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{nameOf(s)}</option>)}</Select></Field>
      <Field label={t('library.class')} htmlFor="f-cls"><Select id="f-cls" value={f.class} onChange={(e) => set('class', e.target.value)}><option value="">{t('common.all')}</option>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{t('common.classN', { n: i + 1 })}</option>)}</Select></Field>
      <Field label={t('library.language')} htmlFor="f-lang"><Select id="f-lang" value={f.lang} onChange={(e) => set('lang', e.target.value)}><option value="">{t('common.all')}</option><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select></Field>
      <Field label={t('library.type')} htmlFor="f-type"><Select id="f-type" value={f.type} onChange={(e) => set('type', e.target.value)}><option value="">{t('common.all')}</option>{RESOURCE_TYPES.map((x) => <option key={x} value={x}>{t(`type.${x}`)}</option>)}</Select></Field>
      <Field label={t('library.collection')} htmlFor="f-col"><Select id="f-col" value={f.collection} onChange={(e) => set('collection', e.target.value)}><option value="">{t('common.all')}</option>{collections.map((c) => <option key={c.id} value={c.slug}>{nameOf(c)}</option>)}</Select></Field>
      <Field label={t('library.sort')} htmlFor="f-sort"><Select id="f-sort" value={f.sort} onChange={(e) => set('sort', e.target.value)}><option value="latest">{t('library.latest')}</option><option value="popular">{t('library.popular')}</option></Select></Field>
    </div>
  );

  return (
    <div>
      <PageTitle title={t('library.title')} sub={t('library.sub')} />
      <div className="mb-5 space-y-3">
        <div className="flex gap-2">
          <Input aria-label={t('library.searchTitle')} placeholder={t('library.searchTitle')} defaultValue={f.q} key={f.q}
            onKeyDown={(e) => { if (e.key === 'Enter') set('q', (e.target as HTMLInputElement).value.trim()); }} onBlur={(e) => { if (e.target.value.trim() !== f.q) set('q', e.target.value.trim()); }} />
          <Button variant="secondary" icon={SlidersHorizontal} className="lg:hidden" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>{t('library.filters')}</Button>
        </div>
        <div className={showFilters ? 'block' : 'hidden lg:block'}>{filters}</div>
        {active.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            {active.map((k) => (
              <button key={k} onClick={() => set(k, '')} className="inline-flex items-center gap-1.5 min-h-9 rounded-full bg-brand-soft text-brand font-bold text-sm px-3">
                {k === 'subject' ? nameOf(subjects.find((s) => s.slug === f.subject)) : k === 'class' ? t('common.classN', { n: f.class }) : k === 'type' ? t(`type.${f.type}`) : k === 'lang' ? t(`lang.${f.lang}`) : k === 'collection' ? nameOf(collections.find((c) => c.slug === f.collection)) : `"${f.q}"`}
                <X size={14} aria-label={t('library.removeFilter')} />
              </button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setSp({}, { replace: true })}>{t('library.clear')}</Button>
          </div>
        )}
      </div>

      {q.isLoading ? <CardSkeletons n={8} /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : q.data.items.length === 0 ? (
        <EmptyState icon={active.length ? SearchX : LibraryIcon} title={t('library.emptyTitle')} text={t('library.emptyText')} action={active.length ? <Button onClick={() => setSp({}, { replace: true })}>{t('library.clear')}</Button> : undefined} />
      ) : (
        <>
          <p className="text-sm text-muted mb-3" aria-live="polite">{t('library.count', { n: q.data.total })}</p>
          <ResourceGrid items={q.data.items} />
          <Pagination page={q.data.page} pageSize={q.data.pageSize} total={q.data.total} onPage={(p) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n); window.scrollTo(0, 0); }} />
        </>
      )}
    </div>
  );
}
