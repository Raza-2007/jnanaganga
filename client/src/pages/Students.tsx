import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Printer, UserPlus, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { fmtDate } from '../lib/util';
import { Badge, Button, Card, EmptyState, ErrorBox, Field, Modal, PageTitle, Select, Skeleton, Textarea, TextField } from '../components/ui';

export function ClassSelect({ value, onChange, withSection, sectionValue, onSection, all, schoolId }: { value: string; onChange: (v: string) => void; withSection?: boolean; sectionValue?: string; onSection?: (v: string) => void; all?: boolean; schoolId?: number }) {
  const { t } = useTranslation();
  const classes = useQuery({ queryKey: ['classes', schoolId ?? 'mine'], queryFn: () => api.get(`/classes${schoolId ? `?school_id=${schoolId}` : ''}`) });
  const items: any[] = classes.data?.items ?? [];
  const cur = items.find((c) => String(c.id) === value);
  return (
    <>
      <Select aria-label={t('library.class')} value={value} onChange={(e) => { onChange(e.target.value); onSection?.(''); }}>
        <option value="">{all ? t('students.allClasses') : t('manage.choose')}</option>{items.map((c) => <option key={c.id} value={c.id}>{t('common.classN', { n: c.grade })}</option>)}
      </Select>
      {withSection && <Select aria-label={t('students.section')} value={sectionValue} onChange={(e) => onSection?.(e.target.value)}><option value="">{t('manage.choose')}</option>{(cur?.sections ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>}
    </>
  );
}

export default function Students() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const qc = useQueryClient();
  const [classId, setClassId] = useState('');
  const [text, setText] = useState('');
  const list = useApi('students', '/users', { role: 'student', class_id: classId, q: text, pageSize: 50 });
  const [add, setAdd] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [reset, setReset] = useState<any>(null);
  const [created, setCreated] = useState<any[] | null>(null);

  const toggle = useMutation({ mutationFn: (u: any) => api.patch(`/users/${u.id}`, { active: !u.active }), onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }), onError: (e: any) => toast.err(e.message) });

  return (
    <div>
      <PageTitle title={t('students.title')} sub={t('students.sub')} action={<div className="flex gap-2 flex-wrap"><Button icon={UserPlus} onClick={() => setAdd(true)}>{t('students.add')}</Button><Button variant="secondary" icon={Users} onClick={() => setBulk(true)}>{t('students.bulk')}</Button></div>} />
      <div className="grid sm:grid-cols-2 gap-3 mb-5"><ClassSelect all value={classId} onChange={setClassId} /><TextField label="" aria-label={t('students.search')} placeholder={t('students.search')} value={text} onChange={(e) => setText(e.target.value)} /></div>
      {list.isLoading ? <Skeleton className="h-60" /> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? (
        <EmptyState icon={Users} title={t('students.emptyTitle')} text={t('students.emptyText')} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left min-w-[36rem]">
            <thead className="bg-soft text-sm"><tr><th className="p-3">{t('students.name')}</th><th className="p-3">{t('library.class')}</th><th className="p-3">{t('auth.username')}</th><th className="p-3">{t('students.lastLogin')}</th><th className="p-3" /></tr></thead>
            <tbody>{list.data.items.map((u: any) => (
              <tr key={u.id} className="border-t border-line">
                <td className="p-3 font-bold">{u.full_name}{!u.active && <Badge tone="danger" className="ml-2">{t('students.inactive')}</Badge>}</td>
                <td className="p-3">{u.grade ? `${u.grade}${u.section ?? ''}` : '-'}</td><td className="p-3 text-sm">{u.username}</td>
                <td className="p-3 text-sm text-muted">{u.last_login_at ? fmtDate(u.last_login_at, i18n.language) : '-'}</td>
                <td className="p-3"><div className="flex gap-1 justify-end"><Button size="sm" variant="ghost" icon={KeyRound} onClick={() => setReset(u)}>{t('students.reset')}</Button><Button size="sm" variant="ghost" onClick={() => toggle.mutate(u)}>{u.active ? t('students.deactivate') : t('students.activate')}</Button></div></td>
              </tr>))}</tbody>
          </table>
        </Card>
      )}
      <p className="mt-4 text-xs text-muted">{t('students.privacy')}</p>
      <AddStudent open={add} onClose={() => setAdd(false)} />
      <BulkStudents open={bulk} onClose={() => setBulk(false)} onDone={(c) => { setBulk(false); setCreated(c); qc.invalidateQueries({ queryKey: ['students'] }); }} />
      {reset && <ResetPassword u={reset} onClose={() => setReset(null)} />}
      <Modal open={!!created} onClose={() => setCreated(null)} title={t('students.credentials')}>
        <p className="mb-3 text-muted">{t('students.credentialsHelp')}</p>
        <div id="creds" className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-soft"><tr><th className="p-2">{t('students.name')}</th><th className="p-2">{t('auth.username')}</th><th className="p-2">{t('auth.password')}</th></tr></thead>
          <tbody>{created?.map((c) => <tr key={c.username} className="border-t border-line"><td className="p-2">{c.full_name}</td><td className="p-2 font-mono">{c.username}</td><td className="p-2 font-mono">{c.password}</td></tr>)}</tbody></table></div>
        <div className="mt-4 flex justify-end gap-3 no-print"><Button icon={Printer} onClick={() => window.print()}>{t('students.print')}</Button></div>
      </Modal>
    </div>
  );
}

function AddStudent({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast(); const qc = useQueryClient();
  const [f, setF] = useState({ full_name: '', username: '', password: '', class_id: '', section_id: '' });
  const [err, setErr] = useState('');
  const m = useMutation({
    mutationFn: () => api.post('/users', { role: 'student', ...f, class_id: Number(f.class_id), section_id: f.section_id ? Number(f.section_id) : null }),
    onSuccess: () => { toast.ok(t('students.created')); setF({ full_name: '', username: '', password: '', class_id: '', section_id: '' }); qc.invalidateQueries({ queryKey: ['students'] }); onClose(); },
    onError: (e: any) => setErr(e.message),
  });
  return (
    <Modal open={open} onClose={onClose} title={t('students.add')}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setErr(''); m.mutate(); }}>
        <TextField label={t('students.name')} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} required maxLength={80} />
        <div className="grid grid-cols-2 gap-3"><ClassSelect value={f.class_id} onChange={(v) => setF({ ...f, class_id: v })} withSection sectionValue={f.section_id} onSection={(v) => setF({ ...f, section_id: v })} /></div>
        <TextField label={t('auth.username')} hint={t('students.usernameHint')} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase() })} required />
        <TextField label={t('students.tempPassword')} hint={t('learning.pwHint')} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={8} />
        {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={m.isPending} disabled={!f.class_id}>{t('common.save')}</Button></div>
      </form>
    </Modal>
  );
}

function BulkStudents({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (c: any[]) => void }) {
  const { t } = useTranslation();
  const [classId, setClassId] = useState(''); const [sectionId, setSectionId] = useState(''); const [names, setNames] = useState(''); const [err, setErr] = useState('');
  const m = useMutation({
    mutationFn: () => api.post('/users/bulk-students', { class_id: Number(classId), section_id: sectionId ? Number(sectionId) : null, names: names.split('\n').map((s) => s.trim()).filter(Boolean) }),
    onSuccess: (r) => { setNames(''); onDone(r.created); },
    onError: (e: any) => setErr(e.message),
  });
  return (
    <Modal open={open} onClose={onClose} title={t('students.bulk')}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setErr(''); m.mutate(); }}>
        <p className="text-muted text-sm">{t('students.bulkHelp')}</p>
        <div className="grid grid-cols-2 gap-3"><ClassSelect value={classId} onChange={setClassId} withSection sectionValue={sectionId} onSection={setSectionId} /></div>
        <Field label={t('students.namesLabel')} htmlFor="names"><Textarea id="names" className="!min-h-40" value={names} onChange={(e) => setNames(e.target.value)} placeholder={'Asha R\nKiran S\nMeena K'} /></Field>
        {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={m.isPending} disabled={!classId || !names.trim()}>{t('students.createAll')}</Button></div>
      </form>
    </Modal>
  );
}

export function ResetPassword({ u, onClose }: { u: any; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  const m = useMutation({ mutationFn: () => api.patch(`/users/${u.id}`, { password: pw }), onSuccess: () => { toast.ok(t('students.resetDone')); onClose(); }, onError: (e: any) => setErr(e.message) });
  return (
    <Modal open onClose={onClose} title={t('students.reset')}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        <p className="font-bold">{u.full_name}</p>
        <TextField label={t('students.tempPassword')} hint={t('students.resetHint')} value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} required />
        {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={m.isPending}>{t('common.save')}</Button></div>
      </form>
    </Modal>
  );
}
