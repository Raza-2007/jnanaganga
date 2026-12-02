import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Flame, HardDrive, KeyRound, Lightbulb, Trash2, Trophy } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { formatBytes, listOffline, removeOffline } from '../lib/offline';
import { fmtDate } from '../lib/util';
import { Badge, Button, Card, EmptyState, PageTitle, Section, StatCard, TextField, ProgressBar } from '../components/ui';
import { HScroll, ResourceCard } from '../components/domain';
import { LanguageSwitch } from '../components/Shell';
import { usePrefs } from '../lib/prefs';

export default function Learning() {
  const { t, i18n } = useTranslation();
  const { user, reload } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const { bigger, smaller, dark, toggleDark } = usePrefs();
  const learn = useApi('learning', '/me/learning');
  const cont = useApi('continue', '/me/continue');
  const off = useQuery({ queryKey: ['offline-list'], queryFn: listOffline });
  const l = learn.data;
  const [cur, setCur] = useState(''); const [next, setNext] = useState(''); const [msg, setMsg] = useState('');
  const pw = useMutation({
    mutationFn: () => api.post('/auth/change-password', { current: cur, next }),
    onSuccess: async () => { toast.ok(t('learning.pwChanged')); setCur(''); setNext(''); setMsg(''); await reload(); },
    onError: (e: any) => setMsg(e.message),
  });
  const submitPw = (e: FormEvent) => { e.preventDefault(); setMsg(''); pw.mutate(); };

  return (
    <div>
      <PageTitle title={t('learning.title')} sub={t('learning.sub', { name: user!.full_name.split(' ')[0] })} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <StatCard icon={Flame} tone="sun" value={l?.streak ?? '-'} label={t('learning.streak')} />
        <StatCard icon={BookOpen} value={l?.opened ?? '-'} label={t('learning.opened')} />
        <StatCard icon={Trophy} tone="leaf" value={l?.quizzes ?? '-'} label={t('learning.quizzes')} />
        <StatCard icon={Lightbulb} tone="leaf" value={l?.shared ?? '-'} label={t('learning.shared')} />
      </div>
      {l && l.quizzes > 0 && <Card className="p-4 mb-8"><p className="font-bold mb-2">{t('learning.avg', { n: l.avg_score })}</p><ProgressBar percent={l.avg_score} label={t('learning.avg', { n: l.avg_score })} /></Card>}

      {(cont.data?.items ?? []).length > 0 && <Section title={t('home.continue')} icon={BookOpen}><HScroll>{cont.data.items.map((r: any) => <ResourceCard key={r.id} r={r} compact />)}</HScroll></Section>}

      <Section title={t('learning.myPosts')} icon={Lightbulb} link="/knowledge/new" linkText={t('knowledge.share')}>
        {(l?.my_posts ?? []).length === 0 ? <EmptyState icon={Lightbulb} title={t('learning.noPosts')} text={t('learning.noPostsText')} action={<Button to="/knowledge/new">{t('knowledge.share')}</Button>} /> : (
          <div className="space-y-2">
            {l.my_posts.map((p: any) => (
              <Link key={p.id} to={`/knowledge/${p.id}`}>
                <Card className="p-4 flex items-center justify-between gap-3 hover:shadow-pop transition">
                  <div className="min-w-0"><p className="font-bold line-clamp-1">{p.title}</p><p className="text-xs text-muted">{t(`post.cat.${p.category}`)} · {fmtDate(p.created_at, i18n.language)}{p.review_note ? ` · ${p.review_note}` : ''}</p></div>
                  <Badge tone={p.status === 'approved' ? 'leaf' : p.status === 'pending' ? 'sun' : 'danger'}>{t(`status.${p.status}`)}</Badge>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {(l?.attempts ?? []).length > 0 && (
        <Section title={t('learning.attempts')} icon={Trophy}>
          <div className="grid sm:grid-cols-2 gap-2">
            {l.attempts.map((a: any) => (
              <Link key={a.id} to={`/quizzes/${a.quiz_id}`}><Card className="p-3 flex justify-between items-center gap-3 hover:shadow-pop"><span className="font-bold line-clamp-1">{a.title}</span><Badge tone={a.score / a.total >= 0.5 ? 'leaf' : 'sun'}>{a.score}/{a.total}</Badge></Card></Link>
            ))}
          </div>
        </Section>
      )}

      <Section title={t('offline.listTitle')} icon={HardDrive}>
        {(off.data ?? []).length === 0 ? <p className="text-muted">{t('offline.listEmpty')}</p> : (
          <div className="space-y-2">
            {off.data!.map((o) => (
              <Card key={o.key} className="p-3 flex items-center gap-3 justify-between">
                <Link to={`/read/${o.id}?lang=${o.lang}`} className="min-w-0 flex-1"><p className="font-bold line-clamp-1">{o.title}</p><p className="text-xs text-muted">{t(`lang.${o.lang}`)} · {formatBytes(o.size)} · {fmtDate(new Date(o.savedAt), i18n.language)}</p></Link>
                <Button size="sm" variant="ghost" icon={Trash2} className="!text-danger" aria-label={t('offline.remove')} onClick={async () => { await removeOffline(o.key); qc.invalidateQueries({ queryKey: ['offline-list'] }); }}>{t('common.delete')}</Button>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section title={t('learning.settings')}>
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3"><span className="font-bold w-40">{t('lang.switch')}</span><LanguageSwitch /></div>
          <div className="flex flex-wrap items-center gap-3"><span className="font-bold w-40">{t('prefs.textSize')}</span><Button size="sm" variant="secondary" onClick={smaller}>A-</Button><Button size="sm" variant="secondary" onClick={bigger}>A+</Button></div>
          <div className="flex flex-wrap items-center gap-3"><span className="font-bold w-40">{t('prefs.theme')}</span><Button size="sm" variant="secondary" onClick={toggleDark}>{dark ? t('prefs.light') : t('prefs.dark')}</Button></div>
        </Card>
      </Section>

      <section id="password" className="mb-8 scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2 mb-3"><KeyRound className="text-leaf" aria-hidden />{t('learning.changePw')}</h2>
        <Card className="p-5 max-w-md">
          <form onSubmit={submitPw} className="space-y-4">
            <TextField label={t('learning.currentPw')} type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" required />
            <TextField label={t('learning.newPw')} hint={t('learning.pwHint')} type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required minLength={8} />
            {msg && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 text-sm font-bold">{msg}</p>}
            <Button type="submit" loading={pw.isPending} disabled={!cur || next.length < 8}>{t('common.save')}</Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
