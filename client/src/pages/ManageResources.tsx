import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Pencil, Plus, Star, Trash2, Upload } from 'lucide-react';
import { api, directUpload } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useMeta, useNameOf, useApi } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { Badge, Button, Card, Check, EmptyState, ErrorBox, Field, Input, Modal, PageTitle, Select, Skeleton, Textarea, TextField } from '../components/ui';
import { RESOURCE_TYPES, fmtDate, gradeRange } from '../lib/util';

type VState = { on: boolean; title: string; description: string; body: string; file: File | null; audio: File | null; had: boolean };
const emptyV = (): VState => ({ on: false, title: '', description: '', body: '', file: null, audio: null, had: false });
const MAX_MB = 25;

function fileKindFor(type: string) {
  return type === 'image' ? '.png,.jpg,.jpeg,.webp' : type === 'video' ? '.mp4' : type === 'audio' ? '.mp3,.ogg' : '.pdf';
}

function ResourceForm({ editId, onClose }: { editId: number | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { subjects, collections, directUploads } = useMeta();
  const nameOf = useNameOf();
  const toast = useToast();
  const qc = useQueryClient();
  const detail = useQuery({ queryKey: ['resource-edit', editId], queryFn: () => api.get(`/resources/${editId}?ui=en`), enabled: !!editId, gcTime: 0 });
  const [type, setType] = useState('pdf_notes');
  const [subject, setSubject] = useState<number | ''>('');
  const [from, setFrom] = useState(1); const [to, setTo] = useState(10);
  const [visibility, setVisibility] = useState(user!.role === 'platform_admin' ? 'public' : 'school');
  const [allowDl, setAllowDl] = useState(true);
  const [cols, setCols] = useState<number[]>([]);
  const [author, setAuthor] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const [v, setV] = useState<{ kn: VState; en: VState }>({ kn: { ...emptyV(), on: true }, en: emptyV() });
  const [err, setErr] = useState('');
  const loaded = useRef(false);

  useEffect(() => {
    const r = detail.data;
    if (!r || loaded.current) return;
    loaded.current = true;
    setType(r.resource_type); setSubject(r.subject_id); setFrom(r.class_from); setTo(r.class_to); setVisibility(r.visibility); setAllowDl(r.allow_download);
    setCols(r.collections.map((c: any) => c.id)); setAuthor(r.author_name);
    const next = { kn: emptyV(), en: emptyV() } as { kn: VState; en: VState };
    for (const x of r.variants) (next as any)[x.language] = { on: true, had: true, title: x.title, description: x.description, body: x.body ?? '', file: null, audio: null };
    setV(next);
  }, [detail.data]);

  const upd = (l: 'kn' | 'en', patch: Partial<VState>) => setV((s) => ({ ...s, [l]: { ...s[l], ...patch } }));
  const isStory = type === 'story';

  const save = useMutation({
    mutationFn: async () => {
      const active = (['kn', 'en'] as const).filter((l) => v[l].on);
      if (!subject) throw new Error(t('manage.errSubject'));
      if (!active.length) throw new Error(t('manage.errLang'));
      const fd = new FormData();
      for (const l of active) {
        const s = v[l];
        if (s.title.trim().length < 2) throw new Error(t('manage.errTitle'));
        if (isStory) { if (s.body.trim().length < 20) throw new Error(t('manage.errBody')); }
        else if (!s.file && !s.had) throw new Error(t('manage.errFile'));
        if (s.file) { if (s.file.size > MAX_MB * 1024 * 1024) throw new Error(t('manage.errSize', { n: MAX_MB })); fd.set(`file_${l}`, s.file); }
        if (s.audio) fd.set(`audio_${l}`, s.audio);
      }
      if (cover) fd.set('cover', cover);
      const meta = {
        subject_id: subject, resource_type: type, class_from: from, class_to: to, visibility, allow_download: allowDl, collection_ids: cols, author_name: author.trim() || undefined,
        remove_languages: (['kn', 'en'] as const).filter((l) => v[l].had && !v[l].on),
        variants: active.map((l) => ({ language: l, title: v[l].title, description: v[l].description, body: isStory ? v[l].body : undefined })),
      };
      if (directUploads) {
        // Files go straight to Supabase Storage; only small JSON goes through the serverless API.
        const uploads: Record<string, { path: string; name: string; mime: string }> = {};
        for (const [slot, f] of fd.entries()) if (f instanceof File) uploads[slot] = await directUpload(f);
        const body = { meta: { ...meta, uploads } };
        return editId ? api.patch(`/resources/${editId}`, body) : api.post('/resources', body);
      }
      fd.set('meta', JSON.stringify(meta));
      return editId ? api.patch(`/resources/${editId}`, fd) : api.post('/resources', fd);
    },
    onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['manage-res'] }); qc.invalidateQueries({ queryKey: ['library'] }); onClose(); },
    onError: (e: any) => setErr(e.message),
  });

  if (editId && detail.isLoading) return <div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-40" /></div>;
  const vis = user!.role === 'teacher' ? ['school', 'private'] : ['public', 'school', 'private'];

  return (
    <form onSubmit={(e) => { e.preventDefault(); setErr(''); save.mutate(); }} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label={t('library.type')} htmlFor="rt"><Select id="rt" value={type} onChange={(e) => setType(e.target.value)} disabled={!!editId}>{RESOURCE_TYPES.map((x) => <option key={x} value={x}>{t(`type.${x}`)}</option>)}</Select></Field>
        <Field label={t('library.subject')} htmlFor="rs"><Select id="rs" value={subject} onChange={(e) => setSubject(Number(e.target.value))} required><option value="">{t('manage.choose')}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{nameOf(s)}</option>)}</Select></Field>
        <Field label={t('manage.classFrom')} htmlFor="cf"><Select id="cf" value={from} onChange={(e) => setFrom(Number(e.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></Field>
        <Field label={t('manage.classTo')} htmlFor="ct"><Select id="ct" value={to} onChange={(e) => setTo(Number(e.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></Field>
        <Field label={t('manage.visibility')} htmlFor="vis" hint={t(`manage.visHint.${visibility}`)}><Select id="vis" value={visibility} onChange={(e) => setVisibility(e.target.value)}>{vis.map((x) => <option key={x} value={x}>{t(`visibility.${x}`)}</option>)}</Select></Field>
        <TextField label={t('library.author')} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={user!.full_name} maxLength={80} />
      </div>
      {!isStory && <Check label={t('manage.allowDownload')} checked={allowDl} onChange={(e) => setAllowDl(e.target.checked)} />}
      <div>
        <p className="text-sm font-bold mb-1">{t('manage.collections')}</p>
        <div className="flex flex-wrap gap-2">{collections.map((c) => (
          <button type="button" key={c.id} aria-pressed={cols.includes(c.id)} onClick={() => setCols((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))}
            className={`min-h-10 rounded-full border-2 px-3 text-sm font-bold ${cols.includes(c.id) ? 'bg-leaf text-white border-leaf' : 'bg-surface border-line'}`}>{nameOf(c)}</button>))}</div>
      </div>

      {(['kn', 'en'] as const).map((l) => (
        <fieldset key={l} className="rounded-2xl border-2 border-line p-4 space-y-3">
          <legend className="px-2 font-bold"><Check label={t('manage.langVersion', { lang: t(`lang.${l}`) })} checked={v[l].on} onChange={(e) => upd(l, { on: e.target.checked })} /></legend>
          {v[l].on && (
            <>
              <TextField label={t('manage.fTitle')} value={v[l].title} onChange={(e) => upd(l, { title: e.target.value })} maxLength={150} lang={l} />
              <Field label={t('manage.fDesc')} htmlFor={`d-${l}`}><Textarea id={`d-${l}`} className="!min-h-20" value={v[l].description} onChange={(e) => upd(l, { description: e.target.value })} maxLength={1000} lang={l} /></Field>
              {isStory ? (
                <>
                  <Field label={t('manage.fStory')} htmlFor={`b-${l}`} hint={t('manage.fStoryHint')}><Textarea id={`b-${l}`} className="!min-h-56" value={v[l].body} onChange={(e) => upd(l, { body: e.target.value })} lang={l} /></Field>
                  <Field label={t('manage.fAudio')} hint={t('manage.fAudioHint')}><input type="file" accept=".mp3,.ogg" onChange={(e) => upd(l, { audio: e.target.files?.[0] ?? null })} className="block w-full text-sm" /></Field>
                </>
              ) : (
                <Field label={t('manage.fFile', { types: fileKindFor(type).replace(/\./g, '').replace(/,/g, ', ').toUpperCase() })} hint={v[l].had ? t('manage.keepFile') : t('manage.maxSize', { n: MAX_MB })}>
                  <input type="file" accept={fileKindFor(type)} onChange={(e) => upd(l, { file: e.target.files?.[0] ?? null })} className="block w-full text-sm" aria-label={t('manage.fFile', { types: '' })} />
                </Field>
              )}
            </>
          )}
        </fieldset>
      ))}
      <Field label={t('manage.fCover')} hint={t('manage.fCoverHint')}><input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={(e) => { const f = e.target.files?.[0] ?? null; if (f && f.size > 3 * 1024 * 1024) { setErr(t('knowledge.bigImage')); e.target.value = ''; } else setCover(f); }} className="block w-full text-sm" /></Field>
      <p className="text-xs text-muted">{t('manage.license')}</p>
      {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
      <div className="flex justify-end gap-3 sticky bottom-0 bg-surface py-3">
        <Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" icon={Upload} loading={save.isPending}>{editId ? t('common.save') : t('manage.publish')}</Button>
      </div>
    </form>
  );
}

function RecommendModal({ r, onClose }: { r: any; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const classes = useQuery({ queryKey: ['classes'], queryFn: () => api.get('/classes') });
  const [classId, setClassId] = useState(''); const [note, setNote] = useState('');
  const m = useMutation({ mutationFn: () => api.post('/recommendations', { resource_id: r.id, class_id: classId ? Number(classId) : null, note }), onSuccess: () => { toast.ok(t('manage.recommended')); onClose(); }, onError: (e: any) => toast.err(e.message) });
  return (
    <Modal open onClose={onClose} title={t('manage.recommend')}>
      <p className="font-bold mb-4">{r.title}</p>
      <div className="space-y-4">
        <Field label={t('manage.forWhom')} htmlFor="rc"><Select id="rc" value={classId} onChange={(e) => setClassId(e.target.value)}><option value="">{t('manage.wholeSchool')}</option>{(classes.data?.items ?? []).map((c: any) => <option key={c.id} value={c.id}>{t('common.classN', { n: c.grade })}</option>)}</Select></Field>
        <Field label={t('manage.note')} htmlFor="rn"><Input id="rn" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder={t('manage.notePlaceholder')} /></Field>
        <div className="flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button icon={Star} loading={m.isPending} onClick={() => m.mutate()}>{t('manage.recommend')}</Button></div>
      </div>
    </Modal>
  );
}

export default function ManageResources() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const toast = useToast();
  const qc = useQueryClient();
  const list = useApi('manage-res', '/resources', { scope: 'manage', pageSize: 50 });
  const [form, setForm] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
  const [rec, setRec] = useState<any>(null);
  useEffect(() => {
    if (sp.get('new')) { setForm({ open: true, id: null }); setSp({}, { replace: true }); }
    else if (sp.get('edit')) { setForm({ open: true, id: Number(sp.get('edit')) }); setSp({}, { replace: true }); }
  }, [sp, setSp]);
  const del = useMutation({ mutationFn: (id: number) => api.del(`/resources/${id}`), onSuccess: () => { toast.ok(t('manage.deleted')); qc.invalidateQueries({ queryKey: ['manage-res'] }); }, onError: (e: any) => toast.err(e.message) });

  return (
    <div>
      <PageTitle title={user!.role === 'teacher' ? t('manage.myTitle') : t('manage.title')} sub={t('manage.sub')} action={<Button icon={Plus} onClick={() => setForm({ open: true, id: null })}>{t('manage.new')}</Button>} />
      {list.isLoading ? <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20" />)}</div> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? (
        <EmptyState icon={Upload} title={t('manage.emptyTitle')} text={t('manage.emptyText')} action={<Button icon={Plus} onClick={() => setForm({ open: true, id: null })}>{t('manage.new')}</Button>} />
      ) : (
        <div className="space-y-3">
          {list.data.items.map((r: any) => (
            <Card key={r.id} className="p-4 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0 flex-1 basis-60">
                <p className="font-bold line-clamp-1">{r.title}</p>
                <div className="flex flex-wrap gap-1.5 mt-1"><Badge tone="sun">{t(`type.${r.resource_type}`)}</Badge><Badge>{i18n.language === 'kn' ? r.subject_kn : r.subject_en}</Badge><Badge tone="muted">{gradeRange(r.class_from, r.class_to, t)}</Badge>
                  <Badge tone={r.visibility === 'private' ? 'danger' : 'leaf'}>{t(`visibility.${r.visibility}`)}</Badge>{(r.languages ?? []).map((l: string) => <Badge key={l} tone="muted">{t(`lang.short.${l}`)}</Badge>)}</div>
                <p className="text-xs text-muted mt-1">{fmtDate(r.created_at, i18n.language)} · {t('library.viewsN', { n: r.views })}</p>
              </div>
              <div className="flex flex-wrap gap-1">
                <Button size="sm" variant="ghost" icon={Eye} to={`/library/${r.id}`}>{t('common.view')}</Button>
                <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setForm({ open: true, id: r.id })}>{t('common.edit')}</Button>
                {user!.role !== 'platform_admin' && <Button size="sm" variant="ghost" icon={Star} onClick={() => setRec(r)}>{t('manage.recommend')}</Button>}
                <Button size="sm" variant="ghost" icon={Trash2} className="!text-danger" onClick={() => { if (confirm(t('manage.confirmDelete'))) del.mutate(r.id); }}>{t('common.delete')}</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={form.open} onClose={() => setForm({ open: false, id: null })} title={form.id ? t('manage.edit') : t('manage.new')} wide>
        {form.open && <ResourceForm key={form.id ?? 'new'} editId={form.id} onClose={() => setForm({ open: false, id: null })} />}
      </Modal>
      {rec && <RecommendModal r={rec} onClose={() => setRec(null)} />}
      <p className="mt-6 text-sm text-muted"><Link to="/library" className="underline font-bold text-brand">{t('manage.seeLibrary')}</Link></p>
    </div>
  );
}
