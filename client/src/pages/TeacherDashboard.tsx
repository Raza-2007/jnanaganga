import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ClipboardList, Flag, GraduationCap, Library, ShieldCheck, Trophy, Users } from 'lucide-react';
import { useApi } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { Badge, Button, Card, EmptyState, ErrorBox, PageTitle, Section, Skeleton, StatCard } from '../components/ui';
import { BarList } from '../components/charts';
import { fmtDate } from '../lib/util';

export default function TeacherDashboard() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const q = useApi('an-teacher', '/analytics/teacher');
  const d = q.data;
  if (q.error) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />;
  return (
    <div>
      <PageTitle title={t('teacher.title')} sub={t('teacher.sub', { name: user!.full_name })} action={<div className="flex flex-wrap gap-2"><Button size="sm" icon={Library} to="/manage/resources?new=1">{t('teacher.upload')}</Button><Button size="sm" variant="secondary" icon={ClipboardList} to="/manage/quizzes?new=1">{t('teacher.newQuiz')}</Button></div>} />
      {d?.scoped && <p className="mb-4 text-sm rounded-xl bg-brand-soft text-brand font-bold p-3">{t('teacher.scoped')}</p>}
      {!d ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            <StatCard icon={Users} value={`${d.active_students}/${d.students}`} label={t('teacher.activeStudents')} />
            <StatCard icon={Trophy} tone="leaf" value={d.quiz_attempts} label={t('teacher.quizAttempts')} />
            <StatCard icon={GraduationCap} tone="leaf" value={d.quiz_students} label={t('teacher.quizStudents')} />
            <Link to="/manage/moderation"><StatCard icon={ShieldCheck} tone="sun" value={d.pending_moderation} label={t('teacher.pending')} /></Link>
          </div>
          {d.open_reports > 0 && <Link to="/manage/moderation?tab=reports" className="mb-6 flex items-center gap-3 rounded-2xl bg-danger-soft text-danger p-4 font-bold"><Flag aria-hidden />{t('teacher.openReports', { n: d.open_reports })}</Link>}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title={t('teacher.topResources')} icon={Library}>
              <Card className="p-5"><BarList items={d.top_resources.map((r: any) => ({ label: r.title, value: r.views }))} /></Card>
            </Section>
            <Section title={t('teacher.recentPosts')} link="/manage/moderation" linkText={t('teacher.review')} icon={ShieldCheck}>
              {d.recent_posts.length === 0 ? <EmptyState icon={ShieldCheck} title={t('teacher.noPosts')} /> : (
                <div className="space-y-2">{d.recent_posts.map((p: any) => (
                  <Card key={p.id} className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0"><p className="font-bold line-clamp-1">{p.title}</p><p className="text-xs text-muted">{p.author_first}{p.grade ? ` · ${t('common.classN', { n: p.grade })}` : ''} · {fmtDate(p.created_at, i18n.language)}</p></div>
                    <Badge tone={p.status === 'approved' ? 'leaf' : p.status === 'pending' ? 'sun' : 'danger'}>{t(`status.${p.status}`)}</Badge>
                  </Card>))}</div>
              )}
            </Section>
          </div>
          <p className="text-xs text-muted mt-2">{t('teacher.privacy')}</p>
        </>
      )}
    </div>
  );
}
