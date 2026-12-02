import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Flag, GraduationCap, Library, ShieldCheck, Trophy, Users } from 'lucide-react';
import { useApi } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { Button, Card, ErrorBox, PageTitle, Section, Skeleton, StatCard } from '../components/ui';
import { BarList, MiniBars } from '../components/charts';

export default function SchoolDashboard() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const q = useApi('an-school', '/analytics/school');
  const d = q.data;
  if (q.error) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />;
  return (
    <div>
      <PageTitle title={t('school.title')} sub={user!.school_name ?? ''} action={<div className="flex gap-2"><Button size="sm" to="/school/people" icon={Users}>{t('nav.people')}</Button><Button size="sm" variant="secondary" to="/manage/moderation" icon={ShieldCheck}>{t('nav.moderation')}</Button></div>} />
      {!d ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            <StatCard icon={GraduationCap} value={d.students} label={t('school.students')} />
            <StatCard icon={Users} tone="leaf" value={d.teachers} label={t('school.teachers')} />
            <StatCard icon={BookOpen} value={`${d.active_students}/${d.students}`} label={t('school.active')} />
            <StatCard icon={Library} tone="leaf" value={d.views_30d} label={t('school.views')} />
            <StatCard icon={Trophy} tone="sun" value={d.quiz_attempts_30d} label={t('school.quizAttempts')} />
            <StatCard icon={Library} value={d.school_resources} label={t('school.ownResources')} />
            <Link to="/manage/moderation"><StatCard icon={ShieldCheck} tone="sun" value={d.pending_moderation} label={t('teacher.pending')} /></Link>
            <Link to="/manage/moderation?tab=reports"><StatCard icon={Flag} tone={d.open_reports ? 'sun' : 'leaf'} value={d.open_reports} label={t('school.reports')} /></Link>
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title={t('school.usage14')}><Card className="p-5"><MiniBars items={d.daily.map((x: any) => ({ label: x.label, value: x.views }))} /></Card></Section>
            <Section title={t('school.popularSubjects')}><Card className="p-5"><BarList items={d.popular_subjects.map((s: any) => ({ label: i18n.language === 'kn' ? s.name_kn : s.name_en, value: s.views, color: s.color }))} /></Card></Section>
            <Section title={t('school.langUsage')}><Card className="p-5"><BarList items={d.language_usage.map((l: any) => ({ label: t(`lang.${l.language}`), value: l.views }))} /></Card></Section>
            <Section title={t('teacher.topResources')}><Card className="p-5"><BarList items={d.top_resources.map((r: any) => ({ label: r.title, value: r.views }))} /></Card></Section>
          </div>
          <p className="text-xs text-muted">{t('teacher.privacy')}</p>
        </>
      )}
    </div>
  );
}
