import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Pause, Play, Square, Volume2, WifiOff } from 'lucide-react';
import { api } from '../lib/api';
import { getOffline, useOnline } from '../lib/offline';
import { BookmarkButton } from '../components/domain';
import { Button, ErrorBox, IconButton, Skeleton } from '../components/ui';
import { LanguageSwitch } from '../components/Shell';
import { usePrefs } from '../lib/prefs';

const PdfViewer = lazy(() => import('../components/PdfViewer'));
const STORY_SIZES = [1, 1.2, 1.45, 1.75, 2.1];

async function loadAccess(id: string, lang: string) {
  const off = await getOffline(Number(id), lang);
  const fromOffline = () => ({ offline: true, type: off!.type, language: lang, title: off!.title, body: off!.body ?? null, blobUrl: off!.blob ? URL.createObjectURL(off!.blob) : null, blob: off!.blob, progress: null, url: null, audio_url: null, languages: [lang], bookmarked: false });
  if (!navigator.onLine && off) return fromOffline();
  try {
    return await api.get(`/resources/${id}/access?lang=${lang}`);
  } catch (e: any) {
    if (off && (e.offline || e.status === 0)) return fromOffline();
    throw e;
  }
}

export default function Reader() {
  const { id } = useParams();
  const [sp, setSp] = useSearchParams();
  const { t, i18n } = useTranslation();
  const online = useOnline();
  const lang = sp.get('lang') ?? i18n.language;
  const q = useQuery({ queryKey: ['access', id, lang], queryFn: () => loadAccess(id!, lang), staleTime: 0, gcTime: 0, retry: 0 });
  const meta = useQuery({ queryKey: ['resource', id, i18n.language], queryFn: () => api.get(`/resources/${id}?ui=${i18n.language}`), enabled: online });
  const a: any = q.data;
  const pending = useRef<{ percent: number; position: number } | null>(null);
  const lastSent = useRef(0);

  const send = useCallback(async (percent: number, position: number) => {
    if (!navigator.onLine) return;
    try { await api.post(`/resources/${id}/progress`, { language: lang, percent, position }); } catch { /* progress is best effort */ }
  }, [id, lang]);
  const report = useCallback((percent: number, position: number) => {
    pending.current = { percent, position };
    if (Date.now() - lastSent.current > 2500 || percent >= 100) { lastSent.current = Date.now(); send(percent, position); pending.current = null; }
  }, [send]);
  useEffect(() => () => { if (pending.current) send(pending.current.percent, pending.current.position); }, [send]);

  const title = meta.data?.variants?.find((v: any) => v.language === lang)?.title ?? a?.title ?? '';

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 h-14 bg-bg/95 backdrop-blur border-b border-line flex items-center gap-2 px-2 sm:px-4 no-print">
        <Link to={`/library/${id}`} className="inline-flex items-center gap-1.5 min-h-11 px-2 font-bold text-brand" aria-label={t('reader.back')}><ArrowLeft size={20} aria-hidden /><span className="hidden sm:inline">{t('reader.back')}</span></Link>
        <h1 className="flex-1 font-bold truncate text-center sm:text-left" lang={lang}>{title}</h1>
        {a?.languages?.length > 1 && (
          <div role="group" aria-label={t('library.chooseLanguage')} className="hidden sm:inline-flex rounded-full border-2 border-line p-0.5">
            {a.languages.map((l: string) => <button key={l} onClick={() => setSp({ lang: l }, { replace: true })} aria-pressed={lang === l} className={`min-h-9 px-3 rounded-full text-sm font-bold ${lang === l ? 'bg-brand text-brand-ink' : ''}`}>{l === 'kn' ? 'ಕನ್ನಡ' : 'English'}</button>)}
          </div>
        )}
        {meta.data && <BookmarkButton type="resource" id={Number(id)} active={meta.data.bookmarked} />}
      </header>
      {a?.offline && <div className="bg-sun-soft text-[#5b3b00] dark:text-sun text-sm font-bold py-2 text-center flex justify-center gap-2 items-center"><WifiOff size={16} aria-hidden />{t('offline.readingSaved')}</div>}

      <main className="max-w-4xl mx-auto px-3 sm:px-6 py-4 pb-16">
        {q.isLoading && <div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-96" /></div>}
        {q.error && <ErrorBox error={q.error} onRetry={() => q.refetch()} />}
        {a && (a.type === 'story' ? <StoryReader a={a} lang={lang} onProgress={report} />
          : a.type === 'image' ? <img src={a.blobUrl ?? a.url} alt={title} className="mx-auto max-h-[80vh] rounded-xl" />
          : a.type === 'video' ? <video controls className="w-full rounded-xl bg-black" src={a.blobUrl ?? a.url} onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) report(Math.round((v.currentTime / v.duration) * 100), Math.round(v.currentTime)); }} />
          : a.type === 'audio' ? <div className="py-16"><audio controls className="w-full" src={a.blobUrl ?? a.url} onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) report(Math.round((v.currentTime / v.duration) * 100), Math.round(v.currentTime)); }} /></div>
          : <PdfBox a={a} onProgress={report} />)}
      </main>
    </div>
  );
}

function PdfBox({ a, onProgress }: { a: any; onProgress: (p: number, pos: number) => void }) {
  const { t } = useTranslation();
  const [buf, setBuf] = useState<ArrayBuffer | null>(null);
  const [failed, setFailed] = useState<Error | null>(null);
  useEffect(() => { a.blob?.arrayBuffer().then(setBuf); }, [a.blob]);
  const start = a.progress && a.progress.percent < 100 ? a.progress.position || 1 : 1;
  if (a.blob && !buf) return <Skeleton className="h-96" />;
  if (failed) return <div className="space-y-3"><ErrorBox error={failed} /><Button variant="secondary" onClick={() => setFailed(null)}>{t('common.retry')}</Button></div>;
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <PdfViewer source={buf ? { data: buf } : { url: a.url }} startPage={start} onError={setFailed} onProgress={(page, total) => onProgress(Math.round((page / total) * 100), page)} />
    </Suspense>
  );
}

function StoryReader({ a, lang, onProgress }: { a: any; lang: string; onProgress: (p: number, pos: number) => void }) {
  const { t } = useTranslation();
  const [size, setSize] = useState(() => Number(localStorage.getItem('jg_story_size') ?? 1));
  const [speaking, setSpeaking] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [cur, setCur] = useState(-1);
  const paragraphs = useMemo(() => String(a.body ?? '').split(/\n\s*\n/).map((p: string) => p.trim()).filter(Boolean), [a.body]);
  const { dark } = usePrefs();
  const voiceOk = useMemo(() => 'speechSynthesis' in window && speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith(lang)), [lang, speaking]);
  const [voicesReady, setVoicesReady] = useState(false);
  useEffect(() => { if ('speechSynthesis' in window) { const f = () => setVoicesReady(true); speechSynthesis.addEventListener('voiceschanged', f); return () => speechSynthesis.removeEventListener('voiceschanged', f); } }, []);
  void voicesReady;

  useEffect(() => { localStorage.setItem('jg_story_size', String(size)); }, [size]);

  // resume + report reading progress (position = permille of the page)
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current || !paragraphs.length) return;
    resumed.current = true;
    const pos = a.progress?.position ?? 0;
    if (a.progress && a.progress.percent < 100 && pos > 0) setTimeout(() => window.scrollTo({ top: ((document.documentElement.scrollHeight - window.innerHeight) * pos) / 1000 }), 100);
  }, [paragraphs, a.progress]);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) { onProgress(100, 0); return; }
      const ratio = Math.min(1, window.scrollY / max);
      onProgress(ratio > 0.97 ? 100 : Math.max(1, Math.round(ratio * 100)), Math.round(ratio * 1000));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [onProgress]);

  // audio narration through the browser's speech engine (works offline when a voice is installed)
  const stop = () => { speechSynthesis.cancel(); setSpeaking('idle'); setCur(-1); };
  const speak = (from = 0) => {
    speechSynthesis.cancel();
    setSpeaking('playing');
    const voices = speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
    const run = (i: number) => {
      if (i >= paragraphs.length) { stop(); return; }
      setCur(i);
      document.getElementById(`para-${i}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const u = new SpeechSynthesisUtterance(paragraphs[i]);
      u.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
      if (voice) u.voice = voice;
      u.rate = 0.9;
      u.onend = () => run(i + 1);
      u.onerror = () => setSpeaking('idle');
      speechSynthesis.speak(u);
    };
    run(from);
  };
  useEffect(() => () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); }, [a.id, lang]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print rounded-2xl bg-surface border border-line p-2">
        <div className="inline-flex items-center gap-1" role="group" aria-label={t('prefs.textSize')}>
          <button className="h-11 min-w-11 rounded-xl font-bold hover:bg-soft disabled:opacity-40" disabled={size <= 0} onClick={() => setSize((s) => Math.max(0, s - 1))} aria-label={t('prefs.smaller')}>A-</button>
          <span className="text-xs text-muted w-10 text-center">{Math.round(STORY_SIZES[size] * 100)}%</span>
          <button className="h-11 min-w-11 rounded-xl font-bold text-xl hover:bg-soft disabled:opacity-40" disabled={size >= STORY_SIZES.length - 1} onClick={() => setSize((s) => Math.min(STORY_SIZES.length - 1, s + 1))} aria-label={t('prefs.bigger')}>A+</button>
        </div>
        <div className="flex items-center gap-1">
          {a.audio_url && <audio controls src={a.audio_url} className="h-10 max-w-48" aria-label={t('reader.narration')} />}
          {'speechSynthesis' in window && (
            speaking === 'idle'
              ? <Button size="sm" variant="leaf" icon={Volume2} onClick={() => speak(0)}>{t('reader.listen')}</Button>
              : <>
                <IconButton label={speaking === 'playing' ? t('reader.pause') : t('reader.resume')} icon={speaking === 'playing' ? Pause : Play} onClick={() => { if (speaking === 'playing') { speechSynthesis.pause(); setSpeaking('paused'); } else { speechSynthesis.resume(); setSpeaking('playing'); } }} />
                <IconButton label={t('reader.stop')} icon={Square} onClick={stop} />
              </>
          )}
        </div>
      </div>
      {'speechSynthesis' in window && !voiceOk && speaking === 'idle' && <p className="text-xs text-muted mb-4 -mt-3">{t('reader.noVoice')}</p>}

      <article className={`story-text mx-auto rounded-3xl px-5 sm:px-10 py-8 ${dark ? 'bg-surface' : 'bg-[#fffdf8]'} border border-line`} lang={lang} style={{ fontSize: `${STORY_SIZES[size]}rem`, lineHeight: 1.85 }}>
        <h2 className="font-bold text-brand mb-6 leading-tight" style={{ fontSize: '1.35em' }}>{a.title}</h2>
        {paragraphs.map((p, i) => (
          <p key={i} id={`para-${i}`} onClick={() => speaking !== 'idle' && speak(i)} className={`rounded-lg transition ${cur === i ? 'bg-sun-soft' : ''}`}>{p}</p>
        ))}
        <p className="mt-8 text-center text-leaf font-bold" style={{ fontSize: '0.8em' }}>★ {t('reader.theEnd')} ★</p>
      </article>
    </div>
  );
}
