import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Clock, Flame, GraduationCap, Heart, Lightbulb, Library, Sparkles, Star, Trophy, TrendingUp, UserCheck } from 'lucide-react';
import { useAuth, levelFor } from '../lib/auth';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { Badge, Button, Card, CardSkeletons, ErrorBox, ProgressBar, Section, Skeleton } from '../components/ui';
import { HScroll, ResourceCard, iconFor } from '../components/domain';
import { SearchBox } from '../components/Shell';

function Row({ q, empty }: { q: { data?: any; isLoading: boolean; error: any; refetch: () => void }; empty?: string }) {
  if (q.isLoading) return <HScroll>{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-56" />)}</HScroll>;
  if (q.error) return <ErrorBox error={q.error} onRetry={q.refetch} />;
  const items = q.data?.items ?? [];
  if (!items.length) return empty ? <p className="text-muted">{empty}</p> : null;
  return <HScroll>{items.map((r: any) => <ResourceCard key={r.id} r={r} compact />)}</HScroll>;
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const nameOf = useNameOf();
  const { subjects, collections } = useMeta();
  const level = levelFor(user);
  const first = user!.full_name.split(' ')[0];

  const cont = useApi('continue', '/me/continue');
  const recent = useApi('latest', '/resources', { sort: 'latest', pageSize: 8 });
  const recommended = useApi('recommended', '/me/recommended');
  const popular = useApi('popular', '/me/popular');
  const viewed = useApi('recent', '/me/recent');
  const teacherRecs = useApi('recs', '/recommendations');
  const fact = useApi('fact', '/facts/today');
  const daily = useApi('daily', '/quizzes/daily', { lang: i18n.language });
  const learn = useApi('learning', '/me/learning');
  const l = learn.data;

  const factText = fact.data?.fact ? (i18n.language === 'kn' ? fact.data.fact.text_kn : fact.data.fact.text_en) : '';

  return (
    <div>
      <div className="rounded-3xl bg-brand text-white p-5 sm:p-8 mb-6 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" aria-hidden />
        <div className="absolute right-16 bottom-[-3rem] h-32 w-32 rounded-full bg-leaf/40" aria-hidden />
        <h1 className="relative text-2xl sm:text-4xl font-bold">{t('home.hello', { name: first })} 👋</h1>
        <p className="relative mt-1 text-white/85 text-lg">{t('home.sub')}</p>
        <div className="relative mt-5 max-w-2xl text-ink"><SearchBox big /></div>
      </div>

      {level === 'primary' && (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 mb-8" aria-label={t('home.bigTiles')}>
          {[{ to: '/library', i: Library, k: 'nav.library', c: 'bg-brand text-white' }, { to: '/reading', i: BookOpen, k: 'nav.reading', c: 'bg-leaf text-white' },
            { to: '/quizzes', i: Trophy, k: 'nav.quizzes', c: 'bg-sun text-[#2a1c00]' }, { to: '/knowledge', i: Lightbulb, k: 'nav.knowledge', c: 'bg-[#ec4899] text-white' }].map(({ to, i: I, k, c }) => (
            <Link key={to} to={to} className={`${c} rounded-3xl p-5 sm:p-8 flex flex-col items-center justify-center gap-3 min-h-36 shadow-card active:scale-95 transition text-center`}>
              <I size={56} aria-hidden /><span className="text-xl font-bold">{t(k)}</span>
            </Link>
          ))}
        </div>
      )}

      {(teacherRecs.data?.items ?? []).length > 0 && (
        <Section title={t('home.teacherPicks')} icon={UserCheck}>
          <div className="grid sm:grid-cols-2 gap-3">
            {teacherRecs.data.items.slice(0, 2).map((r: any) => (
              <Link key={r.rec_id} to={`/library/${r.id}`}>
                <Card className="p-4 flex gap-3 items-start hover:shadow-pop transition">
                  <span className="h-11 w-11 shrink-0 rounded-full bg-sun-soft grid place-items-center text-[#7a4a00] dark:text-sun"><Star aria-hidden /></span>
                  <div className="min-w-0"><p className="font-bold line-clamp-1">{r.title}</p><p className="text-sm text-muted">{t('home.recommendedBy', { name: r.teacher_name })}{r.note ? ` - "${r.note}"` : ''}</p></div>
                </Card>
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section title={t('home.continue')} icon={BookOpen}><Row q={cont} empty={t('home.continueEmpty')} /></Section>

      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <Card className="p-5 bg-sun-soft border-sun/40">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-2"><Sparkles className="text-sun" aria-hidden />{t('home.fact')}</h2>
          {fact.isLoading ? <Skeleton className="h-16" /> : <p className="text-lg leading-relaxed">{factText}</p>}
        </Card>
        <Card className="p-5">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-2"><Trophy className="text-leaf" aria-hidden />{t('home.daily')}</h2>
          {daily.isLoading ? <Skeleton className="h-16" /> : daily.data?.quiz ? (
            <>
              <p className="font-bold">{daily.data.quiz.title}</p>
              <p className="text-sm text-muted mb-3">{t('quiz.nQuestions', { n: daily.data.quiz.question_count })}</p>
              {daily.data.quiz.done_today ? <Badge tone="leaf">{t('home.dailyDone')}</Badge> : <Button to={`/quizzes/${daily.data.quiz.id}`} icon={Trophy} variant="leaf">{t('home.dailyStart')}</Button>}
            </>
          ) : <p className="text-muted">{t('home.noDaily')}</p>}
        </Card>
      </div>

      {l && (
        <Card className="p-5 mb-8">
          <h2 className="font-bold text-lg mb-3">{t('home.progress')}</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><Flame className="mx-auto text-sun" aria-hidden /><div className="text-2xl font-bold">{l.streak}</div><div className="text-xs text-muted">{t('learning.streak')}</div></div>
            <div><BookOpen className="mx-auto text-brand" aria-hidden /><div className="text-2xl font-bold">{l.opened}</div><div className="text-xs text-muted">{t('learning.opened')}</div></div>
            <div><Trophy className="mx-auto text-leaf" aria-hidden /><div className="text-2xl font-bold">{l.quizzes}</div><div className="text-xs text-muted">{t('learning.quizzes')}</div></div>
          </div>
          <p className="mt-3 text-center font-bold text-leaf">{l.streak > 1 ? t('home.cheerStreak', { n: l.streak }) : t('home.cheer')}</p>
        </Card>
      )}

      <Section title={t('home.recent')} link="/library?sort=latest" linkText={t('common.seeAll')} icon={Clock}><Row q={recent} /></Section>
      <Section title={t('home.recommended')} icon={Heart}><Row q={recommended} empty={t('home.recommendedEmpty')} /></Section>

      <Section title={t('home.bySubject')} link="/library" linkText={t('common.seeAll')} icon={GraduationCap}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {subjects.map((s) => {
            const Icon = iconFor(s.icon);
            return (
              <Link key={s.id} to={`/library?subject=${s.slug}`}>
                <Card className="p-3.5 flex items-center gap-3 hover:shadow-pop transition h-full">
                  <span className="h-11 w-11 rounded-xl grid place-items-center text-white shrink-0" style={{ background: s.color }}><Icon size={22} aria-hidden /></span>
                  <span className="font-bold leading-snug">{nameOf(s)}</span>
                </Card>
              </Link>
            );
          })}
        </div>
      </Section>

      {level !== 'primary' && collections.length > 0 && (
        <Section title={t('home.quick')} icon={Sparkles}>
          <div className="flex flex-wrap gap-2">
            {collections.map((c) => {
              const Icon = iconFor(c.icon);
              return <Link key={c.id} to={`/library?collection=${c.slug}`} className="inline-flex items-center gap-2 min-h-11 rounded-full border-2 border-line bg-surface px-4 font-bold hover:border-brand"><Icon size={18} className="text-leaf" aria-hidden />{nameOf(c)}</Link>;
            })}
          </div>
        </Section>
      )}

      <Section title={t('home.popular')} icon={TrendingUp}><Row q={popular} /></Section>
      {(viewed.data?.items ?? []).length > 0 && <Section title={t('home.viewed')} icon={Clock}><Row q={viewed} /></Section>}
    </div>
  );
}
