import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3, Bell, BookMarked, BookOpen, Building2, ClipboardList, Clock, Globe, GraduationCap, Home, Languages, Library, LogOut, Menu, Moon, School, Search, Settings2,
  ShieldCheck, Sparkles, Sun, Trophy, Users, X, Lightbulb, Type, WifiOff, PenSquare, type LucideIcon,
} from 'lucide-react';
import { useAuth, type Role } from '../lib/auth';
import { api, qs } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { useMeta } from '../lib/hooks';
import { useOnline } from '../lib/offline';
import { Button, IconButton, cx } from './ui';

interface NavItem { to: string; icon: LucideIcon; key: string }
interface NavGroup { title?: string; items: NavItem[] }

const EXPLORE: NavItem[] = [
  { to: '/library', icon: Library, key: 'nav.library' },
  { to: '/knowledge', icon: Lightbulb, key: 'nav.knowledge' },
  { to: '/reading', icon: BookOpen, key: 'nav.reading' },
  { to: '/quizzes', icon: Trophy, key: 'nav.quizzes' },
];

function navFor(role: Role): NavGroup[] {
  if (role === 'student') {
    return [{ items: [
      { to: '/home', icon: Home, key: 'nav.home' }, ...EXPLORE,
      { to: '/bookmarks', icon: BookMarked, key: 'nav.bookmarks' }, { to: '/learning', icon: Sparkles, key: 'nav.learning' },
    ] }];
  }
  const explore: NavGroup = { title: 'nav.explore', items: [...EXPLORE, { to: '/bookmarks', icon: BookMarked, key: 'nav.bookmarks' }] };
  if (role === 'teacher') return [
    { title: 'nav.teaching', items: [
      { to: '/teacher', icon: BarChart3, key: 'nav.dashboard' }, { to: '/manage/resources', icon: Library, key: 'nav.myResources' },
      { to: '/manage/quizzes', icon: ClipboardList, key: 'nav.manageQuizzes' }, { to: '/manage/moderation', icon: ShieldCheck, key: 'nav.moderation' },
      { to: '/teacher/students', icon: GraduationCap, key: 'nav.students' },
    ] }, explore];
  if (role === 'school_admin') return [
    { title: 'nav.school', items: [
      { to: '/school', icon: BarChart3, key: 'nav.dashboard' }, { to: '/school/people', icon: Users, key: 'nav.people' }, { to: '/school/info', icon: School, key: 'nav.schoolInfo' },
      { to: '/manage/resources', icon: Library, key: 'nav.manageResources' }, { to: '/manage/quizzes', icon: ClipboardList, key: 'nav.manageQuizzes' },
      { to: '/manage/moderation', icon: ShieldCheck, key: 'nav.moderation' },
    ] }, explore];
  return [
    { title: 'nav.platform', items: [
      { to: '/platform', icon: BarChart3, key: 'nav.dashboard' }, { to: '/platform/schools', icon: Building2, key: 'nav.schools' }, { to: '/platform/content', icon: Settings2, key: 'nav.content' },
      { to: '/manage/resources', icon: Library, key: 'nav.manageResources' }, { to: '/manage/moderation', icon: ShieldCheck, key: 'nav.moderation' },
    ] }, explore];
}

export function Logo({ small, light }: { small?: boolean; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-bold">
      <img src="/favicon.svg" alt="" width={small ? 32 : 40} height={small ? 32 : 40} className="rounded-xl" />
      <span className={cx('leading-tight', light ? 'text-white' : 'text-brand')}>
        <span className={small ? 'text-lg' : 'text-xl'}>ಜ್ಞಾನಗಂಗಾ</span>
        <span className={cx('block text-xs font-bold tracking-wide', light ? 'text-white/80' : 'text-muted')}>JNANAGANGA</span>
      </span>
    </span>
  );
}

export function LanguageSwitch({ className, light }: { className?: string; light?: boolean }) {
  const { i18n, t } = useTranslation();
  const { setLanguage } = useAuth();
  return (
    <div role="group" aria-label={t('lang.switch')} className={cx('inline-flex rounded-full p-1 border-2', light ? 'border-white/40' : 'border-line bg-surface', className)}>
      {(['kn', 'en'] as const).map((l) => (
        <button key={l} lang={l} onClick={() => setLanguage(l)} aria-pressed={i18n.language === l}
          className={cx('min-h-9 px-3 rounded-full text-sm font-bold transition', i18n.language === l ? 'bg-brand text-brand-ink' : light ? 'text-white' : 'text-ink hover:bg-soft')}>
          {l === 'kn' ? 'ಕನ್ನಡ' : 'English'}
        </button>
      ))}
    </div>
  );
}

// ---------- Search box with suggestions and recent searches ----------
const RECENT = 'jg_recent_searches';
const readRecent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT) ?? '[]'); } catch { return []; } };
export function rememberSearch(q: string) {
  const list = [q, ...readRecent().filter((x) => x !== q)].slice(0, 6);
  localStorage.setItem(RECENT, JSON.stringify(list));
}

export function SearchBox({ big, autoFocus }: { big?: boolean; autoFocus?: boolean }) {
  const { t, i18n } = useTranslation();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>(readRecent());
  const [debounced, setDebounced] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const h = setTimeout(() => setDebounced(q.trim()), 250); return () => clearTimeout(h); }, [q]);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);
  const sug = useQuery({ queryKey: ['suggest', debounced, i18n.language], queryFn: () => api.get(`/me/search/suggest${qs({ q: debounced, ui: i18n.language })}`), enabled: debounced.length >= 2, staleTime: 60000 });
  const go = (text: string) => {
    const v = text.trim();
    if (!v) return;
    rememberSearch(v); setRecent(readRecent()); setOpen(false); setQ(v);
    nav(`/search?q=${encodeURIComponent(v)}`);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); go(q); };
  const items: { text: string; recent?: boolean }[] = debounced.length >= 2 ? (sug.data?.items ?? []).map((text: string) => ({ text })) : recent.map((text) => ({ text, recent: true }));
  return (
    <div ref={box} className="relative w-full">
      <form onSubmit={submit} role="search" className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={big ? 24 : 20} aria-hidden />
        <input autoFocus={autoFocus} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          aria-label={t('search.label')} placeholder={t('search.placeholder')} autoComplete="off" enterKeyHint="search"
          className={cx('w-full rounded-full border-2 border-line bg-surface pl-12 pr-24 focus:border-brand', big ? 'min-h-14 text-lg' : 'min-h-11')} />
        <button type="submit" className={cx('absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-brand text-brand-ink font-bold px-4', big ? 'min-h-11' : 'min-h-9 text-sm')}>{t('search.go')}</button>
      </form>
      {open && items.length > 0 && (
        <ul className="absolute z-40 mt-2 w-full rounded-2xl border border-line bg-surface shadow-pop p-2" role="listbox" aria-label={t('search.suggestions')}>
          {debounced.length < 2 && <li className="px-3 py-1 text-xs font-bold text-muted flex justify-between items-center">{t('search.recent')}
            <button type="button" className="underline" onClick={() => { localStorage.removeItem(RECENT); setRecent([]); }}>{t('search.clear')}</button></li>}
          {items.map((i) => (
            <li key={i.text} role="option" aria-selected="false">
              <button type="button" onClick={() => go(i.text)} className="w-full text-left min-h-11 px-3 rounded-xl hover:bg-soft flex items-center gap-3">
                {i.recent ? <Clock size={16} className="text-muted" aria-hidden /> : <Search size={16} className="text-muted" aria-hidden />}<span className="line-clamp-1">{i.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------- Notifications ----------
function Notifications() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const online = useOnline();
  const q = useQuery({ queryKey: ['notifications'], queryFn: () => api.get('/me/notifications'), refetchInterval: online ? 60000 : false, retry: false });
  const unread = q.data?.unread ?? 0;
  const toggle = async () => {
    const next = !open; setOpen(next);
    if (next && unread > 0) { await api.post('/me/notifications/read', {}).catch(() => {}); setTimeout(() => qc.invalidateQueries({ queryKey: ['notifications'] }), 1500); }
  };
  return (
    <div className="relative">
      <button onClick={toggle} aria-label={t('notif.title') + (unread ? ` (${unread})` : '')} aria-expanded={open} className="relative h-11 w-11 grid place-items-center rounded-full hover:bg-soft">
        <Bell size={22} aria-hidden />
        {unread > 0 && <span className="absolute top-1 right-1 min-w-5 h-5 rounded-full bg-danger text-white text-xs font-bold grid place-items-center px-1">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-[min(92vw,22rem)] max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-surface shadow-pop z-50 p-2">
          <p className="px-3 py-2 font-bold">{t('notif.title')}</p>
          {(q.data?.items ?? []).length === 0 && <p className="px-3 py-6 text-center text-muted">{t('notif.none')}</p>}
          {(q.data?.items ?? []).map((n: any) => (
            <button key={n.id} onClick={() => { setOpen(false); if (n.link) nav(n.link); }} className={cx('w-full text-left px-3 py-2.5 rounded-xl hover:bg-soft', !n.is_read && 'bg-brand-soft')}>
              <span className="block text-sm font-bold">{t(`notif.k.${n.kind}`, { ...n.payload }) as string}</span>
              {n.payload?.note && <span className="block text-xs text-muted">{n.payload.note}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextSize() {
  const { t } = useTranslation();
  const { bigger, smaller, font } = usePrefs();
  return (
    <div className="inline-flex items-center rounded-full border-2 border-line bg-surface" role="group" aria-label={t('prefs.textSize')}>
      <button onClick={smaller} disabled={font === 'sm'} aria-label={t('prefs.smaller')} className="h-9 w-9 rounded-full text-sm font-bold disabled:opacity-40 hover:bg-soft">A-</button>
      <Type size={14} className="text-muted" aria-hidden />
      <button onClick={bigger} disabled={font === 'xl'} aria-label={t('prefs.bigger')} className="h-9 w-9 rounded-full text-lg font-bold disabled:opacity-40 hover:bg-soft">A+</button>
    </div>
  );
}

export function AppShell() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { dark, toggleDark } = usePrefs();
  const online = useOnline();
  const loc = useLocation();
  const nav = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const showSearch = loc.pathname !== '/home';
  const { settings } = useMeta();
  const groups = useMemo(() => navFor(user!.role), [user]);
  const flat = groups.flatMap((g) => g.items);
  const bottom = user!.role === 'student'
    ? flat.slice(0, 5)
    : [...groups[0].items.slice(0, 4), flat.find((i) => i.to === '/library')!];
  useEffect(() => { setDrawer(false); window.scrollTo(0, 0); }, [loc.pathname]);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cx('flex items-center gap-3 min-h-12 px-4 rounded-xl font-bold transition', isActive ? 'bg-brand text-brand-ink' : 'text-ink hover:bg-soft');

  const sidebar = (
    <nav aria-label={t('nav.main')} className="flex flex-col gap-1">
      {groups.map((g, i) => (
        <div key={i} className="mb-2">
          {g.title && <p className="px-4 pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-muted">{t(g.title)}</p>}
          {g.items.map((it) => <NavLink key={it.to} to={it.to} className={linkCls} end={it.to === '/teacher' || it.to === '/school' || it.to === '/platform'}><it.icon size={22} aria-hidden />{t(it.key)}</NavLink>)}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="skip-link">{t('common.skip')}</a>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-72 shrink-0 border-r border-line bg-surface sticky top-0 h-screen overflow-y-auto p-4 no-print">
        <Link to="/" className="px-3 py-3 mb-3" aria-label="Jnanaganga"><Logo /></Link>
        {sidebar}
        <div className="mt-auto pt-4 text-xs text-muted px-3">{t('app.demoNote')}</div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-line no-print">
          <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-2">
            <IconButton label={t('nav.menu')} icon={Menu} className="lg:hidden" onClick={() => setDrawer(true)} />
            <Link to="/" className="lg:hidden" aria-label="Jnanaganga"><Logo small /></Link>
            <div className="hidden md:block flex-1 max-w-xl">{showSearch && <SearchBox />}</div>
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <span className="hidden sm:block"><TextSize /></span>
              <IconButton label={dark ? t('prefs.light') : t('prefs.dark')} icon={dark ? Sun : Moon} onClick={toggleDark} />
              <span className="hidden sm:block"><LanguageSwitch /></span>
              <Notifications />
              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-line ml-1">
                <div className="text-right leading-tight">
                  <div className="text-sm font-bold line-clamp-1 max-w-36">{user!.full_name}</div>
                  <div className="text-xs text-muted">{t(`role.${user!.role}`)}{user!.grade ? ` · ${t('common.classN', { n: user!.grade })}` : ''}</div>
                </div>
                <IconButton label={t('auth.logout')} icon={LogOut} onClick={async () => { await logout(); nav('/'); }} />
              </div>
            </div>
          </div>
          {showSearch && <div className="md:hidden px-3 pb-2"><SearchBox /></div>}
          {settings.announcement && (
            <div className="bg-brand-soft text-brand px-4 py-1.5 text-sm font-bold text-center" role="note">{settings.announcement}</div>
          )}
          {!online && (
            <div className="bg-sun-soft text-[#5b3b00] dark:text-sun px-4 py-2 text-sm font-bold flex items-center gap-2 justify-center" role="status">
              <WifiOff size={16} aria-hidden />{t('offline.banner')}
            </div>
          )}
        </header>

        <main id="main" tabIndex={-1} className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-28 lg:pb-10">
          {user!.must_change_password && <PasswordBanner />}
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label={t('nav.main')} className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-line grid grid-cols-5 no-print">
        {bottom.map((it) => (
          <NavLink key={it.to} to={it.to} className={({ isActive }) => cx('flex flex-col items-center justify-center gap-0.5 min-h-16 text-[0.7rem] font-bold px-0.5 text-center', isActive ? 'text-brand' : 'text-muted')} end>
            {({ isActive }) => (<><span className={cx('px-4 py-1 rounded-full', isActive && 'bg-brand-soft')}><it.icon size={22} aria-hidden /></span><span className="line-clamp-1">{t(it.key)}</span></>)}
          </NavLink>
        ))}
      </nav>

      {/* Mobile drawer */}
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
          <div className="w-80 max-w-[85vw] bg-surface h-full overflow-y-auto p-4 rise">
            <div className="flex items-center justify-between mb-3"><Logo /><IconButton label={t('common.close')} icon={X} onClick={() => setDrawer(false)} /></div>
            <div className="mb-4 rounded-2xl bg-brand-soft p-3 text-sm"><b>{user!.full_name}</b><br />{t(`role.${user!.role}`)}{user!.school_name ? ` · ${user!.school_name}` : ''}</div>
            {sidebar}
            <div className="mt-4 flex flex-wrap gap-3 items-center"><LanguageSwitch /><TextSize /></div>
            <Button variant="secondary" full icon={LogOut} className="mt-4" onClick={async () => { await logout(); nav('/'); }}>{t('auth.logout')}</Button>
          </div>
          <button className="flex-1 bg-black/50" aria-label={t('common.close')} onClick={() => setDrawer(false)} />
        </div>
      )}
    </div>
  );
}

function PasswordBanner() {
  const { t } = useTranslation();
  return (
    <div className="mb-5 rounded-2xl bg-sun-soft border border-sun p-4 flex flex-wrap items-center gap-3 justify-between">
      <p className="font-bold text-[#5b3b00] dark:text-sun">{t('auth.changeBanner')}</p>
      <Button size="sm" variant="sun" to="/learning#password" icon={PenSquare}>{t('auth.changeNow')}</Button>
    </div>
  );
}
