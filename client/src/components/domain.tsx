import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  BookA, BookOpen, Bookmark, Calculator, Castle, Clock, FileText, Flag, FlaskConical, Folder, GraduationCap, Globe, Headphones, Heart, Image as ImageIcon,
  Landmark, Languages, Leaf, Lightbulb, MessageCircle, Monitor, Palette, PartyPopper, PlayCircle, Rocket, Scroll, Sparkles, Trees, User, Video, ClipboardList, Presentation, type LucideIcon,
} from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { fmtDate, gradeRange, hashNum } from '../lib/util';
import { Badge, Button, Field, Modal, ProgressBar, Select, Textarea, cx } from './ui';

const ICONS: Record<string, LucideIcon> = {
  calculator: Calculator, flask: FlaskConical, globe: Globe, languages: Languages, 'book-a': BookA, leaf: Leaf, lightbulb: Lightbulb, 'book-open': BookOpen,
  landmark: Landmark, palette: Palette, monitor: Monitor, heart: Heart, scroll: Scroll, rocket: Rocket, castle: Castle, user: User, image: ImageIcon,
  'graduation-cap': GraduationCap, folder: Folder, trees: Trees, 'party-popper': PartyPopper, sparkles: Sparkles, book: BookOpen,
};
export const iconFor = (name?: string) => ICONS[name ?? ''] ?? Sparkles;

const TYPE_ICONS: Record<string, LucideIcon> = {
  pdf_book: BookOpen, pdf_notes: FileText, presentation: Presentation, image: ImageIcon, video: Video, audio: Headphones, worksheet: ClipboardList, story: BookOpen,
};
export const typeIcon = (t: string) => TYPE_ICONS[t] ?? FileText;

export function langName(code: string, t: (k: string) => string) { return t(`lang.${code}`); }

/** Cover image, or a clean generated cover from the subject colour (no network needed). */
export function Cover({ r, className }: { r: any; className?: string }) {
  const { i18n } = useTranslation();
  const [bad, setBad] = useState(false);
  const Icon = iconFor(r.subject_icon);
  if (r.cover_url && !bad) {
    return <img src={r.cover_url} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} className={cx('w-full h-full object-cover', className)} />;
  }
  const color = r.subject_color ?? r.color ?? '#16285f';
  const seed = hashNum(String(r.title ?? r.id));
  const TypeIcon = typeIcon(r.resource_type);
  return (
    <div className={cx('relative w-full h-full overflow-hidden grid place-items-center', className)} style={{ background: color }} aria-hidden>
      <div className="absolute rounded-full bg-white/15" style={{ width: '70%', aspectRatio: '1', left: `${-15 + (seed % 20)}%`, top: `${-25 + (seed % 15)}%` }} />
      <div className="absolute rounded-full bg-white/10" style={{ width: '55%', aspectRatio: '1', right: `${-12 + (seed % 10)}%`, bottom: `${-20 + (seed % 12)}%` }} />
      <div className="absolute bottom-0 inset-x-0 h-1/4 bg-black/10" />
      <TypeIcon className="relative text-white drop-shadow" size={48} strokeWidth={1.6} />
      <span className="sr-only">{i18n.language}</span>
      <span className="absolute left-0 top-0 bottom-0 w-2 bg-black/20" />
      <Icon className="absolute right-2 top-2 text-white/70" size={18} />
    </div>
  );
}

export function LangChips({ languages }: { languages: string[] }) {
  const { t } = useTranslation();
  return <>{languages.map((l) => <Badge key={l} tone="muted">{t(`lang.short.${l}`)}</Badge>)}</>;
}

export function BookmarkButton({ type, id, active, queryKeys = [] }: { type: 'resource' | 'post'; id: number; active: boolean; queryKeys?: unknown[][] }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const toast = useToast();
  const [on, setOn] = useState(active);
  const m = useMutation({
    mutationFn: () => (on ? api.del(`/me/bookmarks/${type}/${id}`) : api.post('/me/bookmarks', { item_type: type, item_id: id })),
    onSuccess: () => {
      setOn(!on);
      toast.ok(on ? t('bookmarks.removed') : t('bookmarks.added'));
      qc.invalidateQueries({ queryKey: ['bookmarks'] });
      queryKeys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
    },
    onError: (e: any) => toast.err(e.offline ? t('offline.needInternet') : e.message),
  });
  return (
    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); m.mutate(); }} disabled={m.isPending}
      aria-pressed={on} aria-label={on ? t('bookmarks.remove') : t('bookmarks.add')} title={on ? t('bookmarks.remove') : t('bookmarks.add')}
      className={cx('h-11 w-11 grid place-items-center rounded-full bg-surface/95 shadow-card border border-line', on ? 'text-sun' : 'text-muted')}>
      <Bookmark size={20} fill={on ? 'currentColor' : 'none'} aria-hidden />
    </button>
  );
}

export function ResourceCard({ r, compact }: { r: any; compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const subject = lang === 'kn' ? r.subject_kn : r.subject_en;
  const Icon = typeIcon(r.resource_type);
  return (
    <Link to={`/library/${r.id}`} className="group block rise">
      <article className="bg-surface border border-line rounded-card shadow-card overflow-hidden h-full flex flex-col transition group-hover:-translate-y-0.5 group-hover:shadow-pop">
        <div className="relative aspect-[4/3] bg-soft">
          <Cover r={r} />
          <div className="absolute top-2 right-2"><BookmarkButton type="resource" id={r.id} active={r.bookmarked} /></div>
          <div className="absolute bottom-2 left-2"><Badge tone="sun" className="shadow"><Icon size={13} aria-hidden />{t(`type.${r.resource_type}`)}</Badge></div>
        </div>
        <div className="p-3 sm:p-4 flex flex-col gap-2 flex-1">
          <h3 className="font-bold leading-snug line-clamp-2">{r.title}</h3>
          {!compact && <p className="text-sm text-muted line-clamp-2">{r.description}</p>}
          <div className="flex flex-wrap items-center gap-1.5 mt-auto pt-1">
            <Badge tone="brand">{subject}</Badge>
            <Badge tone="muted">{gradeRange(r.class_from, r.class_to, t)}</Badge>
            <LangChips languages={r.languages ?? []} />
          </div>
          {r.progress && r.progress.percent > 0 && <ProgressBar percent={r.progress.percent} label={t('library.progress')} />}
          {!compact && <p className="text-xs text-muted">{r.author_name} · {fmtDate(r.created_at, lang)}</p>}
        </div>
      </article>
    </Link>
  );
}

export function ResourceGrid({ items, compact }: { items: any[]; compact?: boolean }) {
  return <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">{items.map((r) => <ResourceCard key={r.id} r={r} compact={compact} />)}</div>;
}

export function HScroll({ children }: { children: ReactNode }) {
  return <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-3 -mx-4 px-4 snap-x [&>*]:w-44 sm:[&>*]:w-52 [&>*]:shrink-0 [&>*]:snap-start">{children}</div>;
}

const CAT_STYLE: Record<string, string> = {
  fact: 'bg-sun-soft', article: 'bg-brand-soft', project: 'bg-leaf-soft', drawing: 'bg-[#fde7f3] dark:bg-[#3b1a2c]',
  experiment: 'bg-[#e0f4f8] dark:bg-[#12323a]', question: 'bg-[#efe7fb] dark:bg-[#2c2146]', discovery: 'bg-[#fff0e0] dark:bg-[#3a2610]',
};

export function PostCard({ p }: { p: any }) {
  const { t, i18n } = useTranslation();
  return (
    <Link to={`/knowledge/${p.id}`} className="block rise">
      <article className="bg-surface border border-line rounded-card shadow-card overflow-hidden h-full flex flex-col transition hover:-translate-y-0.5 hover:shadow-pop">
        {p.image_url ? (
          <div className="aspect-[16/10] bg-soft"><img src={p.image_url} alt={p.image_alt ?? ''} loading="lazy" decoding="async" className="w-full h-full object-cover" /></div>
        ) : (
          <div className={cx('aspect-[16/6] grid place-items-center', CAT_STYLE[p.category])}><Lightbulb size={34} className="text-sun" aria-hidden /></div>
        )}
        <div className="p-4 flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge tone="leaf">{t(`post.cat.${p.category}`)}</Badge>
            <Badge tone="muted">{t(`lang.short.${p.language}`)}</Badge>
            {p.featured && <Badge tone="sun">{t('post.featured')}</Badge>}
            {p.status && p.status !== 'approved' && <Badge tone={p.status === 'pending' ? 'sun' : 'danger'}>{t(`status.${p.status}`)}</Badge>}
          </div>
          <h3 className="font-bold text-lg leading-snug line-clamp-2">{p.title}</h3>
          {p.body && <p className="text-sm text-muted line-clamp-3">{p.body}</p>}
          <div className="mt-auto pt-2 flex items-center justify-between text-sm text-muted">
            <span>{p.author_first}{p.author_grade ? ` · ${t('common.classN', { n: p.author_grade })}` : p.author_role !== 'student' ? ` · ${t('role.teacher')}` : ''}</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1"><Heart size={15} aria-hidden />{p.likes}</span>
              <span className="flex items-center gap-1"><MessageCircle size={15} aria-hidden />{p.comments}</span>
            </span>
          </div>
          <span className="text-xs text-muted flex items-center gap-1"><Clock size={12} aria-hidden />{fmtDate(p.published_at ?? p.created_at, i18n.language)}</span>
        </div>
      </article>
    </Link>
  );
}

export function ReportButton({ type, id }: { type: 'post' | 'comment' | 'resource'; id: number }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('inappropriate');
  const [details, setDetails] = useState('');
  const m = useMutation({
    mutationFn: () => api.post('/reports', { entity_type: type, entity_id: id, reason, details }),
    onSuccess: () => { toast.ok(t('report.sent')); setOpen(false); setDetails(''); },
    onError: (e: any) => toast.err(e.message),
  });
  return (
    <>
      <Button variant="ghost" size="sm" icon={Flag} onClick={() => setOpen(true)}>{t('report.button')}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={t('report.title')}>
        <p className="text-muted mb-4">{t('report.help')}</p>
        <div className="space-y-4">
          <Field label={t('report.reason')}>
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {['inappropriate', 'wrong_info', 'copyright', 'bullying', 'other'].map((r) => <option key={r} value={r}>{t(`report.r.${r}`)}</option>)}
            </Select>
          </Field>
          <Field label={t('report.details')}><Textarea maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} /></Field>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>{t('common.cancel')}</Button>
            <Button variant="danger" loading={m.isPending} onClick={() => m.mutate()}>{t('report.send')}</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function PlayBadge() { return <PlayCircle aria-hidden />; }
