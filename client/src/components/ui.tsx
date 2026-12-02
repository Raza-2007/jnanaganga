import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, X, type LucideIcon } from 'lucide-react';

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ');
export { cx };

// ---------- Button ----------
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'sun' | 'leaf';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-brand-ink hover:opacity-90',
  secondary: 'bg-surface text-brand border-2 border-brand hover:bg-brand-soft',
  ghost: 'bg-transparent text-ink hover:bg-soft',
  danger: 'bg-danger text-white hover:opacity-90',
  sun: 'bg-sun text-[#2a1c00] hover:opacity-90',
  leaf: 'bg-leaf text-white hover:opacity-90',
};
const SIZES = { sm: 'min-h-10 px-3 text-sm', md: 'min-h-12 px-5 text-base', lg: 'min-h-14 px-7 text-lg' };
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; size?: keyof typeof SIZES; loading?: boolean; icon?: LucideIcon; to?: string; full?: boolean }

export function Button({ variant = 'primary', size = 'md', loading, icon: Icon, to, full, className, children, disabled, ...rest }: BtnProps) {
  const cls = cx('inline-flex items-center justify-center gap-2 rounded-xl font-bold transition select-none disabled:opacity-50 disabled:cursor-not-allowed', VARIANTS[variant], SIZES[size], full && 'w-full', className);
  const body = <>{loading ? <Loader2 className="animate-spin" size={18} aria-hidden /> : Icon ? <Icon size={size === 'lg' ? 22 : 18} aria-hidden /> : null}{children}</>;
  if (to) return <Link to={to} className={cls}>{body}</Link>;
  return <button className={cls} disabled={disabled || loading} {...rest}>{body}</button>;
}

export function IconButton({ label, icon: Icon, active, className, ...rest }: { label: string; icon: LucideIcon; active?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button aria-label={label} title={label} aria-pressed={active} className={cx('inline-flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-soft', active && 'text-sun', className)} {...rest}>
      <Icon size={22} aria-hidden fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}

// ---------- Card ----------
export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('bg-surface border border-line rounded-card shadow-card', className)} {...rest}>{children}</div>;
}

export function Badge({ children, tone = 'brand', className }: { children: ReactNode; tone?: 'brand' | 'leaf' | 'sun' | 'danger' | 'muted'; className?: string }) {
  const tones = { brand: 'bg-brand-soft text-brand', leaf: 'bg-leaf-soft text-leaf', sun: 'bg-sun-soft text-[#7a4a00] dark:text-sun', danger: 'bg-danger-soft text-danger', muted: 'bg-soft text-muted' };
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap', tones[tone], className)}>{children}</span>;
}

// ---------- Form fields ----------
export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-bold">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
const fieldCls = 'w-full min-h-12 rounded-xl border-2 border-line bg-surface px-3.5 py-2 text-base placeholder:text-muted focus:border-brand';
export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) { return <input className={cx(fieldCls, className)} {...rest} />; }
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) { return <select className={cx(fieldCls, 'pr-8', className)} {...rest}>{children}</select>; }
export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={cx(fieldCls, 'min-h-28 leading-relaxed', className)} {...rest} />; }

export function TextField({ label, hint, ...rest }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <Field label={label} hint={hint} htmlFor={id}><Input id={id} {...rest} /></Field>;
}

export function Check({ label, ...rest }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-3 min-h-11 cursor-pointer">
      <input type="checkbox" className="h-5 w-5 accent-[var(--c-leaf)]" {...rest} />
      <span className="text-sm font-bold">{label}</span>
    </label>
  );
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={cx('rise bg-surface w-full max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-pop', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-surface px-5 py-4 border-b border-line">
          <h2 className="text-xl font-bold">{title}</h2>
          <IconButton label={t('common.close')} icon={X} onClick={onClose} />
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ---------- states ----------
export function Skeleton({ className }: { className?: string }) { return <div className={cx('skeleton', className)} aria-hidden />; }
export function CardSkeletons({ n = 8 }: { n?: number }) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5" role="status" aria-label={t('common.loading')}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="space-y-3"><Skeleton className="aspect-[4/3]" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-4 w-1/2" /></div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center gap-3 py-12 px-4">
      <div className="h-20 w-20 rounded-full bg-brand-soft text-brand grid place-items-center"><Icon size={38} aria-hidden /></div>
      <h3 className="text-xl font-bold">{title}</h3>
      {text && <p className="text-muted max-w-md">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useTranslation();
  const offline = (error as any)?.status === 0;
  return (
    <div className="rounded-card border border-line bg-danger-soft text-danger p-5 flex items-start gap-3" role="alert">
      <AlertTriangle aria-hidden className="mt-0.5 shrink-0" />
      <div className="flex-1">
        <p className="font-bold">{offline ? t('offline.noInternet') : t('common.errorTitle')}</p>
        <p className="text-sm">{offline ? t('offline.tryCached') : (error as any)?.message ?? t('common.errorText')}</p>
        {onRetry && <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>{t('common.retry')}</Button>}
      </div>
    </div>
  );
}

export function Spinner() { return <Loader2 className="animate-spin mx-auto my-10" size={32} aria-label="Loading" />; }

// ---------- misc ----------
export function ProgressBar({ percent, label }: { percent: number; label?: string }) {
  return (
    <div className="h-2.5 w-full rounded-full bg-soft overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-leaf transition-all" style={{ width: `${Math.max(2, percent)}%` }} />
    </div>
  );
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const { t } = useTranslation();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3 pt-6" aria-label={t('common.pagination')}>
      <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onPage(page - 1)}>{t('common.prev')}</Button>
      <span className="text-sm font-bold" aria-live="polite">{t('common.pageOf', { page, pages })}</span>
      <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>{t('common.next')}<ChevronRight size={18} aria-hidden /></Button>
    </nav>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number }[] }) {
  return (
    <div role="tablist" className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
      {items.map((i) => (
        <button key={i.id} role="tab" aria-selected={value === i.id} onClick={() => onChange(i.id)}
          className={cx('shrink-0 min-h-11 rounded-full px-4 text-sm font-bold border-2 transition', value === i.id ? 'bg-brand text-brand-ink border-brand' : 'bg-surface border-line hover:border-brand')}>
          {i.label}{i.count !== undefined && i.count > 0 && <span className="ml-2 rounded-full bg-sun text-[#2a1c00] px-2 text-xs">{i.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-brand">{title}</h1>
        {sub && <p className="text-muted mt-1">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Section({ title, link, linkText, children, icon: Icon }: { title: string; link?: string; linkText?: string; children: ReactNode; icon?: LucideIcon }) {
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">{Icon && <Icon size={24} className="text-leaf" aria-hidden />}{title}</h2>
        {link && <Link to={link} className="text-sm font-bold text-brand underline underline-offset-4 min-h-11 inline-flex items-center">{linkText}</Link>}
      </div>
      {children}
    </section>
  );
}

export function StatCard({ icon: Icon, value, label, tone = 'brand' }: { icon: LucideIcon; value: ReactNode; label: string; tone?: 'brand' | 'leaf' | 'sun' }) {
  const tones = { brand: 'bg-brand-soft text-brand', leaf: 'bg-leaf-soft text-leaf', sun: 'bg-sun-soft text-[#7a4a00] dark:text-sun' };
  return (
    <Card className="p-4 flex items-center gap-4">
      <div className={cx('h-12 w-12 rounded-2xl grid place-items-center shrink-0', tones[tone])}><Icon size={26} aria-hidden /></div>
      <div><div className="text-2xl font-bold leading-none">{value}</div><div className="text-sm text-muted mt-1">{label}</div></div>
    </Card>
  );
}

export function Confirm({ open, title, text, onYes, onNo, danger = true }: { open: boolean; title: string; text?: string; onYes: () => void; onNo: () => void; danger?: boolean }) {
  const { t } = useTranslation();
  return (
    <Modal open={open} onClose={onNo} title={title}>
      {text && <p className="mb-5 text-muted">{text}</p>}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onNo}>{t('common.cancel')}</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onYes}>{t('common.confirm')}</Button>
      </div>
    </Modal>
  );
}
