import { useTranslation } from 'react-i18next';

/** Simple accessible horizontal bar list - no chart library needed (keeps the bundle small). */
export function BarList({ items, empty }: { items: { label: string; value: number; color?: string }[]; empty?: string }) {
  const { t } = useTranslation();
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="text-muted text-sm">{empty ?? t('dash.noData')}</p>;
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex justify-between gap-3 text-sm mb-1"><span className="font-bold line-clamp-1">{i.label}</span><span className="text-muted tabular-nums">{i.value}</span></div>
          <div className="h-3 rounded-full bg-soft overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.max(3, (i.value / max) * 100)}%`, background: i.color ?? 'var(--c-leaf)' }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function MiniBars({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div role="img" aria-label={items.map((i) => `${i.label}: ${i.value}`).join(', ')} className="flex items-end gap-1.5 h-32">
      {items.map((i) => (
        <div key={i.label} className="flex-1 flex flex-col items-center justify-end gap-1 h-full min-w-0">
          <div className="w-full rounded-t-md bg-brand" style={{ height: `${Math.max(3, (i.value / max) * 100)}%` }} title={`${i.label}: ${i.value}`} />
          <span className="text-[0.6rem] text-muted truncate w-full text-center">{i.label.split(' ')[0]}</span>
        </div>
      ))}
    </div>
  );
}
