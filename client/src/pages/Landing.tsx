import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Download, Globe2, GraduationCap, HeartHandshake, Languages, Lightbulb, Library, Puzzle, ShieldCheck, Trophy, Users, WifiOff } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth, homeFor } from '../lib/auth';
import { Logo, LanguageSwitch } from '../components/Shell';
import { Badge, Button, Card, Skeleton, cx } from '../components/ui';
import { Cover, iconFor } from '../components/domain';
import { fmtDate, gradeRange } from '../lib/util';

function HeroArt() {
  return (
    <svg viewBox="0 0 420 320" role="img" aria-label="Open books beside a flowing river under the sun" className="w-full max-w-md mx-auto">
      <circle cx="330" cy="62" r="34" fill="#f59e0b" />
      <g stroke="#f59e0b" strokeWidth="5" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={330 + Math.cos((a * Math.PI) / 180) * 44} y1={62 + Math.sin((a * Math.PI) / 180) * 44} x2={330 + Math.cos((a * Math.PI) / 180) * 56} y2={62 + Math.sin((a * Math.PI) / 180) * 56} />)}</g>
      <path d="M0 250c50-34 100-34 150 0s100 34 150 0 80-24 120-6v76H0z" fill="#2f9e5b" opacity=".9" />
      <path d="M0 278c50-28 100-28 150 0s100 28 150 0 80-20 120-5v47H0z" fill="#237a46" />
      <rect x="62" y="196" width="190" height="34" rx="6" fill="#f59e0b" />
      <rect x="78" y="164" width="170" height="32" rx="6" fill="#ec4899" />
      <rect x="54" y="134" width="180" height="30" rx="6" fill="#0ea5e9" />
      <path d="M118 132c-22-18-52-18-76-8v-74c24-10 54-10 76 8 22-18 52-18 76-8v74c-24-10-54-10-76 8z" fill="#fffdf8" stroke="#16285f" strokeWidth="4" strokeLinejoin="round" />
      <path d="M118 58v74" stroke="#16285f" strokeWidth="4" />
      <g stroke="#9aa6c8" strokeWidth="3" strokeLinecap="round"><path d="M52 76c14-4 28-3 48 6M52 94c14-4 28-3 48 6M136 82c20-9 34-10 48-6M136 100c20-9 34-10 48-6" /></g>
      <circle cx="300" cy="170" r="22" fill="#16285f" /><path d="M300 150l5 14h14l-11 9 4 14-12-8-12 8 4-14-11-9h14z" fill="#fbbf24" />
    </svg>
  );
}

export default function Landing() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kn' | 'en';
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['landing'], queryFn: () => api.get('/public/landing'), retry: 1 });
  const d = q.data;
  const pick = (o: Record<string, string> | null | undefined) => o?.[lang] ?? o?.kn ?? o?.en ?? '';

  return (
    <div className="min-h-screen bg-bg">
      <a href="#content" className="skip-link">{t('common.skip')}</a>
      <header className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-3">
          <Link to="/" aria-label="Jnanaganga"><Logo /></Link>
          <nav className="hidden md:flex items-center gap-1 ml-6 text-sm font-bold" aria-label="Sections">
            <a className="px-3 min-h-11 inline-flex items-center rounded-lg hover:bg-soft" href="#library">{t('landing.navLibrary')}</a>
            <a className="px-3 min-h-11 inline-flex items-center rounded-lg hover:bg-soft" href="#corner">{t('landing.navCorner')}</a>
            <a className="px-3 min-h-11 inline-flex items-center rounded-lg hover:bg-soft" href="#learn">{t('landing.navLearn')}</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitch />
            {user ? <Button size="sm" to={homeFor(user.role)}>{t('landing.myDashboard')}</Button> : <Button size="sm" to="/login">{t('auth.login')}</Button>}
          </div>
        </div>
      </header>

      <main id="content">
        {/* 1. Hero */}
        <section className="bg-brand text-white overflow-hidden">
          <div className="max-w-6xl mx-auto px-4 py-10 sm:py-16 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge tone="sun" className="mb-4"><Globe2 size={14} aria-hidden />{t('landing.badge')}</Badge>
              <h1 className="text-3xl sm:text-5xl font-bold leading-tight">{t('landing.tagline')}</h1>
              <p className="mt-2 text-lg sm:text-xl text-white/80" lang={lang === 'kn' ? 'en' : 'kn'}>{t('landing.taglineOther')}</p>
              <p className="mt-5 text-lg text-white/90 max-w-xl">{t('landing.intro')}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" variant="sun" icon={Library} to={user ? '/library' : '/login'}>{t('landing.explore')}</Button>
                <Button size="lg" variant="secondary" className="!bg-transparent !text-white !border-white hover:!bg-white/10" icon={ArrowRight} to={user ? homeFor(user.role) : '/login'}>{t('landing.start')}</Button>
              </div>
              <p className="mt-4 text-sm text-white/70">{t('landing.demoLine')}</p>
            </div>
            <HeroArt />
          </div>
        </section>

        {/* 2. Featured categories */}
        <section className="max-w-6xl mx-auto px-4 py-12" aria-labelledby="cats">
          <h2 id="cats" className="text-2xl sm:text-3xl font-bold text-brand mb-1">{t('landing.categories')}</h2>
          <p className="text-muted mb-6">{t('landing.categoriesSub')}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {q.isLoading ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24" />) : (d?.subjects ?? []).map((s: any) => {
              const Icon = iconFor(s.icon);
              return (
                <Link key={s.id} to={user ? `/library?subject=${s.slug}` : '/login'} className="group">
                  <Card className="p-4 flex items-center gap-3 h-full transition group-hover:-translate-y-0.5 group-hover:shadow-pop">
                    <span className="h-12 w-12 rounded-2xl grid place-items-center text-white shrink-0" style={{ background: s.color }}><Icon size={24} aria-hidden /></span>
                    <span className="font-bold leading-snug">{lang === 'kn' ? s.name_kn : s.name_en}</span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Recently added */}
        <section id="library" className="bg-soft py-12" aria-labelledby="recent">
          <div className="max-w-6xl mx-auto px-4">
            <h2 id="recent" className="text-2xl sm:text-3xl font-bold text-brand mb-6">{t('landing.recent')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {q.isLoading ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[4/5]" />) : (d?.resources ?? []).slice(0, 4).map((r: any) => (
                <Link key={r.id} to={user ? `/library/${r.id}` : '/login'}>
                  <article className="bg-surface border border-line rounded-card shadow-card overflow-hidden h-full">
                    <div className="aspect-[4/3]"><Cover r={{ ...r, title: pick(r.titles), subject_color: r.color }} /></div>
                    <div className="p-3 sm:p-4 space-y-2">
                      <h3 className="font-bold leading-snug line-clamp-2">{pick(r.titles)}</h3>
                      <div className="flex flex-wrap gap-1.5"><Badge>{lang === 'kn' ? r.subject_kn : r.subject_en}</Badge><Badge tone="muted">{gradeRange(r.class_from, r.class_to, t)}</Badge></div>
                      <p className="text-xs text-muted">{fmtDate(r.created_at, lang)}</p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
            <div className="mt-6 text-center"><Button variant="secondary" to={user ? '/library' : '/login'} icon={ArrowRight}>{t('landing.seeAll')}</Button></div>
          </div>
        </section>

        {/* 4. Knowledge Corner */}
        <section id="corner" className="max-w-6xl mx-auto px-4 py-12" aria-labelledby="kc">
          <div className="grid md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2">
              <h2 id="kc" className="text-2xl sm:text-3xl font-bold text-brand">{t('landing.cornerTitle')}</h2>
              <p className="mt-3 text-muted">{t('landing.cornerText')}</p>
              <ul className="mt-4 space-y-2 text-sm font-bold">
                {['cornerA', 'cornerB', 'cornerC'].map((k) => <li key={k} className="flex gap-2 items-start"><ShieldCheck size={20} className="text-leaf shrink-0" aria-hidden />{t(`landing.${k}`)}</li>)}
              </ul>
              <Button className="mt-5" to={user ? '/knowledge' : '/login'} icon={Lightbulb}>{t('landing.cornerCta')}</Button>
            </div>
            <div className="md:col-span-3 grid sm:grid-cols-2 gap-4">
              {q.isLoading ? <Skeleton className="h-32" /> : (d?.posts ?? []).map((p: any) => (
                <Card key={p.id} className="p-4 space-y-2">
                  <div className="flex gap-2 flex-wrap"><Badge tone="leaf">{t(`post.cat.${p.category}`)}</Badge><Badge tone="muted">{t(`lang.short.${p.language}`)}</Badge></div>
                  <h3 className="font-bold leading-snug">{p.title}</h3>
                  <p className="text-sm text-muted">{t('landing.byStudent')} · ♥ {p.likes}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Stories */}
        <section className="bg-soft py-12" aria-labelledby="stories">
          <div className="max-w-6xl mx-auto px-4">
            <h2 id="stories" className="text-2xl sm:text-3xl font-bold text-brand mb-6">{t('landing.stories')}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {q.isLoading ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28" />) : (d?.stories ?? []).slice(0, 6).map((s: any) => (
                <Link key={s.id} to={user ? `/read/${s.id}` : '/login'}>
                  <Card className="p-4 flex gap-4 h-full hover:shadow-pop transition">
                    <div className="h-20 w-16 rounded-lg shrink-0 overflow-hidden"><Cover r={{ ...s, title: pick(s.titles), resource_type: 'story', subject_color: s.color }} /></div>
                    <div className="min-w-0"><h3 className="font-bold leading-snug line-clamp-2">{pick(s.titles)}</h3><p className="text-sm text-muted line-clamp-2 mt-1">{pick(s.descriptions)}</p></div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Interactive learning */}
        <section id="learn" className="max-w-6xl mx-auto px-4 py-12" aria-labelledby="il">
          <h2 id="il" className="text-2xl sm:text-3xl font-bold text-brand mb-6">{t('landing.learnTitle')}</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {[{ i: Trophy, k: 'learnA', c: 'bg-sun-soft' }, { i: Puzzle, k: 'learnB', c: 'bg-leaf-soft' }, { i: BookOpen, k: 'learnC', c: 'bg-brand-soft' }].map(({ i: I, k, c }) => (
              <Card key={k} className={cx('p-5 space-y-2', c)}><I size={30} className="text-brand" aria-hidden /><h3 className="font-bold text-lg">{t(`landing.${k}`)}</h3><p className="text-sm">{t(`landing.${k}Text`)}</p></Card>
            ))}
          </div>
        </section>

        {/* 7. Languages */}
        <section className="bg-brand text-white py-12" aria-labelledby="langs">
          <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 id="langs" className="text-2xl sm:text-3xl font-bold flex items-center gap-3"><Languages aria-hidden />{t('landing.langTitle')}</h2>
              <p className="mt-3 text-white/90">{t('landing.langText')}</p>
              <div className="mt-5"><LanguageSwitch light /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-5 text-center"><div className="text-4xl font-bold" lang="kn">ಕನ್ನಡ</div><div className="text-sm text-white/80 mt-1" lang="kn">ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಕಲಿಯಿರಿ</div></div>
              <div className="rounded-2xl bg-white/10 p-5 text-center"><div className="text-4xl font-bold" lang="en">English</div><div className="text-sm text-white/80 mt-1" lang="en">Learn in your language</div></div>
            </div>
          </div>
        </section>

        {/* 8. Impact */}
        <section className="max-w-6xl mx-auto px-4 py-12" aria-labelledby="impact">
          <h2 id="impact" className="text-2xl sm:text-3xl font-bold text-brand mb-6">{t('landing.impact')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[{ i: BookOpen, v: d?.stats.resources, k: 'impactRes' }, { i: GraduationCap, v: d?.stats.students, k: 'impactStu' }, { i: Users, v: d?.stats.schools, k: 'impactSchools' }, { i: Lightbulb, v: d?.stats.posts, k: 'impactPosts' }].map(({ i: I, v, k }) => (
              <Card key={k} className="p-5 text-center"><I className="mx-auto text-leaf" size={28} aria-hidden /><div className="text-4xl font-bold mt-2 text-brand">{v ?? '-'}</div><div className="text-sm text-muted">{t(`landing.${k}`)}</div></Card>
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            {[{ i: WifiOff, k: 'feat1' }, { i: Download, k: 'feat2' }, { i: HeartHandshake, k: 'feat3' }].map(({ i: I, k }) => (
              <div key={k} className="flex gap-3 items-start"><I className="text-brand shrink-0 mt-1" aria-hidden /><p className="text-sm"><b>{t(`landing.${k}`)}</b><br /><span className="text-muted">{t(`landing.${k}Text`)}</span></p></div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted">{t('landing.honesty')}</p>
        </section>
      </main>

      {/* 9. Footer */}
      <footer className="bg-navy-800 text-white/90">
        <div className="max-w-6xl mx-auto px-4 py-10 grid sm:grid-cols-4 gap-8 text-sm">
          <div className="sm:col-span-1"><Logo light /><p className="mt-3 text-white/70">{t('landing.footAbout')}</p></div>
          <div><h3 className="font-bold mb-2">{t('landing.about')}</h3><p className="text-white/70">{t('landing.aboutText')}</p></div>
          <div><h3 className="font-bold mb-2">{t('landing.help')}</h3><p className="text-white/70">{t('landing.helpText')}</p></div>
          <div><h3 className="font-bold mb-2">{t('landing.access')}</h3><p className="text-white/70">{t('landing.accessText')}</p><p className="mt-3 text-white/70">{t('landing.contact')}: contact@jnanaganga.example</p></div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} Jnanaganga · {t('landing.footNote')}</div>
      </footer>
    </div>
  );
}
