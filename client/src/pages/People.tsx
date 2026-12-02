import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Pencil, UserPlus, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { fmtDate } from '../lib/util';
import { Badge, Button, Card, Check, EmptyState, ErrorBox, Modal, PageTitle, Select, Skeleton, Tabs, TextField } from '../components/ui';
import { ClassSelect, ResetPassword } from './Students';

function UserForm({ user, onClose }: { user: any | null; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast(); const qc = useQueryClient();
  const classes = useQuery({ queryKey: ['classes', 'mine'], queryFn: () => api.get('/classes') });
  const [f, setF] = useState({ role: 'student', full_name: '', username: '', password: '', email: '', class_id: '', section_id: '', active: true });
  const [tc, setTc] = useState<number[]>([]);
  const [err, setErr] = useState('');
  useEffect(() => { if (user) { setF({ role: user.role, full_name: user.full_name, username: user.username, password: '', email: user.email ?? '', class_id: user.class_id ? String(user.class_id) : '', section_id: user.section_id ? String(user.section_id) : '', active: user.active }); setTc(user.teacher_class_ids ?? []); } }, [user]);
  const m = useMutation({
    mutationFn: () => {
      if (user) return api.patch(`/users/${user.id}`, { full_name: f.full_name, email: f.email, active: f.active, ...(f.role === 'student' && f.class_id ? { class_id: Number(f.class_id), section_id: f.section_id ? Number(f.section_id) : null } : {}), ...(f.role === 'teacher' ? { teacher_class_ids: tc } : {}), ...(f.password ? { password: f.password } : {}) });
      return api.post('/users', { role: f.role, full_name: f.full_name, username: f.username, password: f.password, email: f.email, class_id: f.class_id ? Number(f.class_id) : null, section_id: f.section_id ? Number(f.section_id) : null, teacher_class_ids: f.role === 'teacher' ? tc : undefined });
    },
    onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['people'] }); onClose(); },
    onError: (e: any) => setErr(e.message),
  });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setErr(''); m.mutate(); }}>
      {!user && <div className="space-y-1.5"><label htmlFor="ur" className="text-sm font-bold">{t('people.role')}</label><Select id="ur" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="student">{t('role.student')}</option><option value="teacher">{t('role.teacher')}</option></Select></div>}
      <TextField label={t('students.name')} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} required maxLength={80} />
      {!user && <TextField label={t('auth.username')} hint={t('students.usernameHint')} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase() })} required />}
      <TextField label={t('people.email')} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} hint={f.role === 'student' ? t('people.emailStudent') : undefined} />
      <TextField label={user ? t('people.newPassword') : t('students.tempPassword')} hint={t('learning.pwHint')} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required={!user} minLength={f.password ? 8 : undefined} />
      {f.role === 'student' && <div className="grid grid-cols-2 gap-3"><ClassSelect value={f.class_id} onChange={(v) => setF({ ...f, class_id: v })} withSection sectionValue={f.section_id} onSection={(v) => setF({ ...f, section_id: v })} /></div>}
      {f.role === 'teacher' && (
        <fieldset><legend className="text-sm font-bold mb-1">{t('people.assigned')}</legend><p className="text-xs text-muted mb-2">{t('people.assignedHelp')}</p>
          <div className="flex flex-wrap gap-2">{(classes.data?.items ?? []).map((c: any) => (
            <button type="button" key={c.id} aria-pressed={tc.includes(c.id)} onClick={() => setTc((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))} className={`min-h-10 min-w-12 rounded-full border-2 px-3 font-bold text-sm ${tc.includes(c.id) ? 'bg-leaf text-white border-leaf' : 'bg-surface border-line'}`}>{c.grade}</button>))}</div></fieldset>
      )}
      {user && <Check label={t('people.active')} checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />}
      {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
      <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={m.isPending}>{t('common.save')}</Button></div>
    </form>
  );
}

export default function People() {
  const { t, i18n } = useTranslation();
  const [role, setRole] = useState<'student' | 'teacher'>('teacher');
  const [classId, setClassId] = useState('');
  const [text, setText] = useState('');
  const list = useApi('people', '/users', { role, class_id: role === 'student' ? classId : '', q: text, pageSize: 50 });
  const [edit, setEdit] = useState<{ open: boolean; user: any | null }>({ open: false, user: null });
  const [reset, setReset] = useState<any>(null);
  return (
    <div>
      <PageTitle title={t('people.title')} sub={t('people.sub')} action={<Button icon={UserPlus} onClick={() => setEdit({ open: true, user: null })}>{t('people.add')}</Button>} />
      <Tabs value={role} onChange={setRole} items={[{ id: 'teacher', label: t('people.teachers') }, { id: 'student', label: t('people.students') }]} />
      <div className="grid sm:grid-cols-2 gap-3 my-4">{role === 'student' ? <ClassSelect all value={classId} onChange={setClassId} /> : <span />}<TextField label="" aria-label={t('students.search')} placeholder={t('students.search')} value={text} onChange={(e) => setText(e.target.value)} /></div>
      {list.isLoading ? <Skeleton className="h-60" /> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? <EmptyState icon={Users} title={t('students.emptyTitle')} /> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left min-w-[40rem]">
            <thead className="bg-soft text-sm"><tr><th className="p-3">{t('students.name')}</th><th className="p-3">{t('auth.username')}</th><th className="p-3">{role === 'student' ? t('library.class') : t('people.assigned')}</th><th className="p-3">{t('students.lastLogin')}</th><th className="p-3" /></tr></thead>
            <tbody>{list.data.items.map((u: any) => (
              <tr key={u.id} className="border-t border-line">
                <td className="p-3 font-bold">{u.full_name}{!u.active && <Badge tone="danger" className="ml-2">{t('students.inactive')}</Badge>}</td><td className="p-3 text-sm">{u.username}</td>
                <td className="p-3 text-sm">{u.role === 'student' ? (u.grade ? `${u.grade}${u.section ?? ''}` : '-') : u.teacher_class_ids?.length ? t('people.nClasses', { n: u.teacher_class_ids.length }) : t('people.allClasses')}</td>
                <td className="p-3 text-sm text-muted">{u.last_login_at ? fmtDate(u.last_login_at, i18n.language) : '-'}</td>
                <td className="p-3"><div className="flex gap-1 justify-end"><Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEdit({ open: true, user: u })}>{t('common.edit')}</Button><Button size="sm" variant="ghost" icon={KeyRound} onClick={() => setReset(u)}>{t('students.reset')}</Button></div></td>
              </tr>))}</tbody>
          </table>
        </Card>
      )}
      <Modal open={edit.open} onClose={() => setEdit({ open: false, user: null })} title={edit.user ? t('people.edit') : t('people.add')}>{edit.open && <UserForm key={edit.user?.id ?? 'new'} user={edit.user} onClose={() => setEdit({ open: false, user: null })} />}</Modal>
      {reset && <ResetPassword u={reset} onClose={() => setReset(null)} />}
    </div>
  );
}
