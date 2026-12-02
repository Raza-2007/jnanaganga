import { useTranslation } from 'react-i18next';
import { Building2, Flag, GraduationCap, Library, Trophy, Users } from 'lucide-react';
import { useApi } from '../lib/hooks';
import { Button, Card, ErrorBox, PageTitle, Section, Skeleton, StatCard } from '../components/ui';
import { BarList } from '../components/charts';

export default function PlatformDashboard() {
  const { t, i18n } = useTranslation();
  const q = useApi('an-platform', '/analytics/platform');
  const d = q.data;
  if (q.error) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />;
  return (
    <div>
      <PageTitle title={t('platform.title')} sub={t('platform.sub')} action={<Button size="sm" to="/platform/schools" icon={Building2}>{t('nav.schools')}</Button>} />
      {!d ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            <StatCard icon={Building2} value={d.schools} label={t('platform.schools')} />
            <StatCard icon={GraduationCap} tone="leaf" value={d.students} label={t('school.students')} />
            <StatCard icon={Users} value={d.teachers} label={t('school.teachers')} />
            <StatCard icon={Library} tone="leaf" value={d.resources} label={t('platform.resources')} />
            <StatCard icon={Trophy} tone="sun" value={d.quizzes} label={t('platform.quizzes')} />
            <StatCard icon={Library} value={d.posts} label={t('platform.posts')} />
            <StatCard icon={Library} tone="leaf" value={d.views_30d} label={t('school.views')} />
            <StatCard icon={Flag} tone="sun" value={d.open_reports} label={t('school.reports')} />
          </div>
          <Section title={t('platform.perSchool')}>
            <Card className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-soft text-sm"><tr><th className="p-3">{t('schools.name')}</th><th className="p-3">{t('school.students')}</th><th className="p-3">{t('school.views')}</th><th className="p-3">{t('school.quizAttempts')}</th></tr></thead>
                <tbody>{d.schools_activity.map((s: any) => <tr key={s.id} className="border-t border-line"><td className="p-3 font-bold">{s.name}</td><td className="p-3">{s.students}</td><td className="p-3">{s.views_30d}</td><td className="p-3">{s.quiz_attempts_30d}</td></tr>)}</tbody>
              </table>
            </Card>
          </Section>
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title={t('school.popularSubjects')}><Card className="p-5"><BarList items={d.popular_subjects.map((s: any) => ({ label: i18n.language === 'kn' ? s.name_kn : s.name_en, value: s.views, color: s.color }))} /></Card></Section>
            <Section title={t('school.langUsage')}><Card className="p-5"><BarList items={d.language_usage.map((l: any) => ({ label: t(`lang.${l.language}`), value: l.views }))} /></Card></Section>
          </div>
        </>
      )}
    </div>
  );
}
