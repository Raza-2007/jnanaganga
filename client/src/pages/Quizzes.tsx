import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Brain, CheckCircle2, Puzzle, Trophy } from 'lucide-react';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { Badge, Button, Card, CardSkeletons, EmptyState, ErrorBox, Field, PageTitle, Select, Skeleton } from '../components/ui';
import { gradeRange } from '../lib/util';

export function QuizCard({ z }: { z: any }) {
  const { t, i18n } = useTranslation();
  const Icon = z.kind === 'puzzle' ? Puzzle : z.kind === 'daily' ? Brain : Trophy;
  return (
    <Link to={`/quizzes/${z.id}`} className="block rise">
      <Card className="p-4 h-full flex flex-col gap-3 hover:-translate-y-0.5 hover:shadow-pop transition">
        <div className="flex items-start gap-3">
          <span className="h-12 w-12 rounded-2xl grid place-items-center text-white shrink-0" style={{ background: z.subject_color }}><Icon size={24} aria-hidden /></span>
          <div className="min-w-0"><h3 className="font-bold leading-snug line-clamp-2">{z.title}</h3><p className="text-sm text-muted line-clamp-2">{z.description}</p></div>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-auto">
          <Badge>{i18n.language === 'kn' ? z.subject_kn : z.subject_en}</Badge><Badge tone="muted">{gradeRange(z.class_from, z.class_to, t)}</Badge>
          <Badge tone="muted">{t(`lang.short.${z.language}`)}</Badge><Badge tone="sun">{t(`quiz.kind.${z.kind}`)}</Badge>{z.question_count > 0 && <Badge tone="muted">{t("quiz.nQuestions", { n: z.question_count })}</Badge>}
        </div>
        {z.best_percent !== null && z.best_percent !== undefined && <p className="text-sm font-bold text-leaf flex items-center gap-1.5"><CheckCircle2 size={16} aria-hidden />{t('quiz.best', { n: z.best_percent })}</p>}
      </Card>
    </Link>
  );
}

export default function Quizzes() {
  const { t, i18n } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const { subjects } = useMeta();
  const nameOf = useNameOf();
  const f = { subject: sp.get('subject') ?? '', class: sp.get('class') ?? '', lang: sp.get('lang') ?? '', kind: sp.get('kind') ?? '' };
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };
  const list = useApi('quizzes', '/quizzes', f);
  const daily = useApi('daily', '/quizzes/daily', { lang: i18n.language });

  return (
    <div>
      <PageTitle title={t('quiz.title')} sub={t('quiz.sub')} />
      <Card className="p-5 mb-6 bg-sun-soft border-sun/40 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="h-14 w-14 rounded-2xl bg-sun text-[#2a1c00] grid place-items-center"><Brain size={30} aria-hidden /></span>
          <div>
            <h2 className="font-bold text-xl">{t('quiz.dailyTitle')}</h2>
            {daily.isLoading ? <Skeleton className="h-5 w-48 mt-1" /> : <p className="text-sm">{daily.data?.quiz ? daily.data.quiz.title : t('home.noDaily')}</p>}
          </div>
        </div>
        {daily.data?.quiz && (daily.data.quiz.done_today ? <Badge tone="leaf">{t('home.dailyDone')}</Badge> : <Button variant="leaf" icon={Trophy} to={`/quizzes/${daily.data.quiz.id}`}>{t('home.dailyStart')}</Button>)}
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Field label={t('library.subject')} htmlFor="qs"><Select id="qs" value={f.subject} onChange={(e) => set('subject', e.target.value)}><option value="">{t('common.all')}</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{nameOf(s)}</option>)}</Select></Field>
        <Field label={t('library.class')} htmlFor="qc"><Select id="qc" value={f.class} onChange={(e) => set('class', e.target.value)}><option value="">{t('common.all')}</option>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{t('common.classN', { n: i + 1 })}</option>)}</Select></Field>
        <Field label={t('library.language')} htmlFor="ql"><Select id="ql" value={f.lang} onChange={(e) => set('lang', e.target.value)}><option value="">{t('common.all')}</option><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select></Field>
        <Field label={t('quiz.kindLabel')} htmlFor="qk"><Select id="qk" value={f.kind} onChange={(e) => set('kind', e.target.value)}><option value="">{t('common.all')}</option>{['quiz', 'practice', 'daily', 'puzzle'].map((k) => <option key={k} value={k}>{t(`quiz.kind.${k}`)}</option>)}</Select></Field>
      </div>

      {list.isLoading ? <CardSkeletons n={6} /> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? (
        <EmptyState icon={Trophy} title={t('quiz.emptyTitle')} text={t('quiz.emptyText')} />
      ) : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.data.items.map((z: any) => <QuizCard key={z.id} z={z} />)}</div>}
    </div>
  );
}
