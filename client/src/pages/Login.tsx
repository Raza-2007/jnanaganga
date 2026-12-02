import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth, homeFor } from '../lib/auth';
import { LanguageSwitch, Logo } from '../components/Shell';
import { Button, Card, Field, Input } from '../components/ui';

const DEMO = [
  { u: 'student.demo', k: 'student' }, { u: 'student.primary', k: 'studentPrimary' }, { u: 'student.senior', k: 'studentSenior' },
  { u: 'teacher.demo', k: 'teacher' }, { u: 'schooladmin.demo', k: 'school_admin' }, { u: 'admin.demo', k: 'platform_admin' },
];

export default function Login() {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as any;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const u = await login(username.trim(), password);
      nav(loc.state?.from ?? homeFor(u.role), { replace: true });
    } catch (e: any) {
      setErr(e.offline ? t('offline.needInternet') : e.code === 'rate_limited' ? t('auth.tooMany') : t('auth.wrong'));
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-bg grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-brand text-white p-10">
        <Link to="/"><Logo light /></Link>
        <div>
          <h1 className="text-4xl font-bold leading-tight">{t('landing.tagline')}</h1>
          <p className="mt-3 text-white/80 text-lg" lang={i18n.language === 'kn' ? 'en' : 'kn'}>{t('landing.taglineOther')}</p>
        </div>
        <p className="text-sm text-white/70">{t('auth.schoolOnly')}</p>
      </div>
      <div className="flex flex-col p-4 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="lg:hidden"><Logo small /></Link>
          <Link to="/" className="hidden lg:block text-sm font-bold underline text-brand">{t('auth.back')}</Link>
          <LanguageSwitch />
        </div>
        <div className="m-auto w-full max-w-md">
          <h1 className="text-3xl font-bold text-brand mb-1">{t('auth.welcome')}</h1>
          <p className="text-muted mb-6">{t('auth.subtitle')}</p>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label={t('auth.username')} htmlFor="u"><Input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required /></Field>
            <Field label={t('auth.password')} htmlFor="p">
              <div className="relative">
                <Input id="p" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="pr-14" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t('auth.hide') : t('auth.show')} className="absolute right-1 top-1/2 -translate-y-1/2 h-11 w-11 grid place-items-center text-muted">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
              </div>
            </Field>
            {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
            <Button type="submit" size="lg" full icon={LogIn} loading={busy} disabled={!username || !password}>{t('auth.login')}</Button>
          </form>
          <p className="mt-4 text-sm text-muted">{t('auth.noSignup')}</p>

          <Card className="mt-8 p-4">
            <h2 className="font-bold mb-1">{t('auth.demoTitle')}</h2>
            <p className="text-sm text-muted mb-3">{t('auth.demoText')}</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map((d) => (
                <button key={d.u} type="button" onClick={() => { setUsername(d.u); setPassword('Demo@1234'); }} className="min-h-11 rounded-xl border-2 border-line px-3 text-left text-sm font-bold hover:border-brand hover:bg-brand-soft">
                  {t(`auth.demo.${d.k}`)}<span className="block text-xs font-normal text-muted">{d.u}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
