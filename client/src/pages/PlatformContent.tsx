import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useMeta } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { Button, Card, Check, Modal, PageTitle, Tabs, TextField } from '../components/ui';
import { iconFor } from '../components/domain';

function NameForm({ kind, item, onClose }: { kind: 'subjects' | 'collections'; item: any | null; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast(); const qc = useQueryClient();
  const [f, setF] = useState({ slug: item?.slug ?? '', name_kn: item?.name_kn ?? '', name_en: item?.name_en ?? '', icon: item?.icon ?? 'book', color: item?.color ?? '#1f3a8a' });
  const [err, setErr] = useState('');
  const m = useMutation({
    mutationFn: () => { const body: any = { ...f }; if (kind === 'collections') delete body.color; return item ? api.patch(`/admin/${kind}/${item.id}`, body) : api.post(`/admin/${kind}`, body); },
    onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['meta'] }); onClose(); }, onError: (e: any) => setErr(e.message),
  });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setErr(''); m.mutate(); }}>
      <TextField label={t('content.slug')} hint={t('content.slugHint')} value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase() })} disabled={!!item} required />
      <TextField label={t('content.nameKn')} value={f.name_kn} onChange={(e) => setF({ ...f, name_kn: e.target.value })} lang="kn" required />
      <TextField label={t('content.nameEn')} value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} lang="en" required />
      <TextField label={t('content.icon')} hint={t('content.iconHint')} value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value })} />
      {kind === 'subjects' && <label className="flex items-center gap-3 font-bold text-sm">{t('content.color')}<input type="color" value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} className="h-11 w-16 rounded-lg border-2 border-line" /></label>}
      {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
      <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={m.isPending}>{t('common.save')}</Button></div>
    </form>
  );
}

export default function PlatformContent() {
  const { t, i18n } = useTranslation();
  const toast = useToast(); const qc = useQueryClient();
  const { subjects, collections, languages, settings } = useMeta();
  const [tab, setTab] = useState<'subjects' | 'collections' | 'languages' | 'settings'>('subjects');
  const [edit, setEdit] = useState<{ kind: 'subjects' | 'collections'; item: any | null } | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const del = useMutation({ mutationFn: (p: { kind: string; id: number }) => api.del(`/admin/${p.kind}/${p.id}`), onSuccess: () => { toast.ok(t('manage.deleted')); qc.invalidateQueries({ queryKey: ['meta'] }); }, onError: (e: any) => toast.err(e.message) });
  const lang = useMutation({ mutationFn: (p: { code: string; enabled: boolean }) => api.patch(`/admin/languages/${p.code}`, { enabled: p.enabled }), onSuccess: () => qc.invalidateQueries({ queryKey: ['meta'] }), onError: (e: any) => toast.err(e.message) });
  const saveSettings = useMutation({ mutationFn: () => api.put('/admin/settings', { announcement: announcement ?? settings.announcement ?? '' }), onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['meta'] }); } });
  const nm = (o: any) => (i18n.language === 'kn' ? o.name_kn : o.name_en);

  const list = (kind: 'subjects' | 'collections', items: any[]) => (
    <div className="space-y-2">
      <Button icon={Plus} onClick={() => setEdit({ kind, item: null })}>{t('common.add')}</Button>
      {items.map((s) => { const I = iconFor(s.icon); return (
        <Card key={s.id} className="p-3 flex items-center gap-3">
          <span className="h-10 w-10 rounded-xl grid place-items-center text-white" style={{ background: s.color ?? 'var(--c-leaf)' }}><I size={20} aria-hidden /></span>
          <div className="flex-1 min-w-0"><p className="font-bold">{nm(s)}</p><p className="text-xs text-muted">{s.name_kn} · {s.name_en} · {s.slug}</p></div>
          <Button size="sm" variant="ghost" onClick={() => setEdit({ kind, item: s })}>{t('common.edit')}</Button>
          <Button size="sm" variant="ghost" icon={Trash2} className="!text-danger" aria-label={t('common.delete')} onClick={() => { if (confirm(t('manage.confirmDelete'))) del.mutate({ kind, id: s.id }); }} />
        </Card>); })}
    </div>
  );

  return (
    <div className="max-w-3xl">
      <PageTitle title={t('content.title')} sub={t('content.sub')} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'subjects', label: t('content.subjects') }, { id: 'collections', label: t('content.collections') }, { id: 'languages', label: t('content.languages') }, { id: 'settings', label: t('content.settings') }]} />
      <div className="mt-5">
        {tab === 'subjects' && list('subjects', subjects)}
        {tab === 'collections' && list('collections', collections)}
        {tab === 'languages' && (
          <div className="space-y-2"><p className="text-sm text-muted">{t('content.langHelp')}</p>
            {languages.map((l: any) => <Card key={l.code} className="p-4 flex items-center justify-between"><span className="font-bold">{l.native_name} <span className="text-muted font-normal">({l.name})</span></span><Check label={t('people.active')} checked={l.enabled} disabled={l.code === 'kn'} onChange={(e) => lang.mutate({ code: l.code, enabled: e.target.checked })} /></Card>)}</div>
        )}
        {tab === 'settings' && (
          <Card className="p-5 space-y-4"><TextField label={t('content.announcement')} hint={t('content.announcementHint')} value={announcement ?? settings.announcement ?? ''} onChange={(e) => setAnnouncement(e.target.value)} maxLength={200} /><Button loading={saveSettings.isPending} onClick={() => saveSettings.mutate()}>{t('common.save')}</Button></Card>
        )}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.item ? t('common.edit') : t('common.add')}>{edit && <NameForm key={edit.item?.id ?? 'new'} kind={edit.kind} item={edit.item} onClose={() => setEdit(null)} />}</Modal>
    </div>
  );
}
