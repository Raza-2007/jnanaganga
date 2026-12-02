import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { useApi } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { Badge, Button, Card, EmptyState, ErrorBox, Modal, PageTitle, Skeleton, TextField } from '../components/ui';

export default function Schools() {
  const { t } = useTranslation();
  const toast = useToast(); const qc = useQueryClient();
  const list = useApi('schools', '/schools');
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', code: '', district: '', block: '', contact_email: '', admin_name: '', admin_username: '', admin_password: '' });
  const [err, setErr] = useState('');
  const create = useMutation({
    mutationFn: () => api.post('/schools', { name: f.name, code: f.code, district: f.district, block: f.block, contact_email: f.contact_email, admin: { full_name: f.admin_name, username: f.admin_username, password: f.admin_password } }),
    onSuccess: () => { toast.ok(t('schools.created')); setOpen(false); qc.invalidateQueries({ queryKey: ['schools'] }); },
    onError: (e: any) => setErr(e.message),
  });
  const toggle = useMutation({ mutationFn: (s: any) => api.patch(`/schools/${s.id}`, { active: !s.active }), onSuccess: () => qc.invalidateQueries({ queryKey: ['schools'] }) });
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <PageTitle title={t('schools.title')} sub={t('schools.sub')} action={<Button icon={Plus} onClick={() => { setErr(''); setOpen(true); }}>{t('schools.add')}</Button>} />
      {list.isLoading ? <Skeleton className="h-48" /> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? <EmptyState icon={Building2} title={t('schools.empty')} /> : (
        <div className="grid sm:grid-cols-2 gap-4">{list.data.items.map((s: any) => (
          <Card key={s.id} className="p-5 space-y-2">
            <div className="flex justify-between gap-2"><h2 className="font-bold text-lg leading-snug">{s.name}</h2><Badge tone={s.active ? 'leaf' : 'danger'}>{s.active ? t('people.active') : t('students.inactive')}</Badge></div>
            <p className="text-sm text-muted">{s.code} · {s.district ?? '-'}</p>
            <p className="text-sm">{t('schools.counts', { students: s.students, teachers: s.teachers })}</p>
            <Button size="sm" variant="ghost" onClick={() => toggle.mutate(s)}>{s.active ? t('students.deactivate') : t('students.activate')}</Button>
          </Card>))}</div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={t('schools.add')} wide>
        <form className="grid sm:grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); setErr(''); create.mutate(); }}>
          <div className="sm:col-span-2"><TextField label={t('schools.name')} value={f.name} onChange={set('name')} required minLength={3} /></div>
          <TextField label={t('schools.code')} hint={t('schools.codeHint')} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} required />
          <TextField label={t('schools.district')} value={f.district} onChange={set('district')} />
          <TextField label={t('schools.block')} value={f.block} onChange={set('block')} />
          <TextField label={t('schools.email')} type="email" value={f.contact_email} onChange={set('contact_email')} />
          <h3 className="sm:col-span-2 font-bold pt-2 border-t border-line">{t('schools.adminTitle')}</h3>
          <TextField label={t('students.name')} value={f.admin_name} onChange={set('admin_name')} required />
          <TextField label={t('auth.username')} value={f.admin_username} onChange={(e) => setF({ ...f, admin_username: e.target.value.toLowerCase() })} required />
          <div className="sm:col-span-2"><TextField label={t('students.tempPassword')} hint={t('learning.pwHint')} value={f.admin_password} onChange={set('admin_password')} required minLength={8} /></div>
          {err && <p role="alert" className="sm:col-span-2 rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
          <div className="sm:col-span-2 flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t('common.cancel')}</Button><Button type="submit" loading={create.isPending}>{t('common.save')}</Button></div>
        </form>
      </Modal>
    </div>
  );
}
