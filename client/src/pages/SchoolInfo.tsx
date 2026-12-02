import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { Button, Card, ErrorBox, PageTitle, Section, Skeleton, TextField } from '../components/ui';

export default function SchoolInfo() {
  const { t } = useTranslation();
  const toast = useToast(); const qc = useQueryClient(); const { reload } = useAuth();
  const school = useQuery({ queryKey: ['school-mine'], queryFn: () => api.get('/schools/mine') });
  const classes = useQuery({ queryKey: ['classes', 'mine'], queryFn: () => api.get('/classes') });
  const [f, setF] = useState({ name: '', district: '', block: '', contact_email: '' });
  const [sec, setSec] = useState<Record<number, string>>({});
  useEffect(() => { if (school.data) setF({ name: school.data.name ?? '', district: school.data.district ?? '', block: school.data.block ?? '', contact_email: school.data.contact_email ?? '' }); }, [school.data]);
  const save = useMutation({ mutationFn: () => api.patch('/schools/mine', f), onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['school-mine'] }); reload(); }, onError: (e: any) => toast.err(e.message) });
  const addSec = useMutation({ mutationFn: (cid: number) => api.post(`/classes/${cid}/sections`, { name: sec[cid] }), onSuccess: (_r, cid) => { setSec((s) => ({ ...s, [cid]: '' })); qc.invalidateQueries({ queryKey: ['classes'] }); }, onError: (e: any) => toast.err(e.message) });
  const delSec = useMutation({ mutationFn: (sid: number) => api.del(`/classes/sections/${sid}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['classes'] }), onError: (e: any) => toast.err(e.message) });
  if (school.isLoading) return <Skeleton className="h-64" />;
  if (school.error) return <ErrorBox error={school.error} onRetry={() => school.refetch()} />;
  return (
    <div className="max-w-3xl">
      <PageTitle title={t('schoolInfo.title')} sub={t('schoolInfo.code', { code: school.data.code })} />
      <Card className="p-5 mb-8">
        <form className="grid sm:grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <div className="sm:col-span-2"><TextField label={t('schools.name')} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required minLength={3} /></div>
          <TextField label={t('schools.district')} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} />
          <TextField label={t('schools.block')} value={f.block} onChange={(e) => setF({ ...f, block: e.target.value })} />
          <div className="sm:col-span-2"><TextField label={t('schools.email')} type="email" value={f.contact_email} onChange={(e) => setF({ ...f, contact_email: e.target.value })} /></div>
          <div className="sm:col-span-2 flex justify-end"><Button type="submit" loading={save.isPending}>{t('common.save')}</Button></div>
        </form>
      </Card>
      <Section title={t('schoolInfo.classes')}>
        <p className="text-sm text-muted mb-3">{t('schoolInfo.classesHelp')}</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {(classes.data?.items ?? []).map((c: any) => (
            <Card key={c.id} className="p-4">
              <p className="font-bold mb-2">{t('common.classN', { n: c.grade })}</p>
              <div className="flex flex-wrap gap-2 mb-3">{c.sections.map((s: any) => (
                <span key={s.id} className="inline-flex items-center gap-1 rounded-full bg-brand-soft text-brand font-bold pl-3 pr-1 min-h-9">{s.name} <span className="text-xs font-normal">({s.students})</span>
                  <button aria-label={t('common.delete')} onClick={() => delSec.mutate(s.id)} className="h-8 w-8 grid place-items-center rounded-full hover:bg-surface"><Trash2 size={14} /></button></span>))}</div>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (sec[c.id]) addSec.mutate(c.id); }}>
                <input value={sec[c.id] ?? ''} onChange={(e) => setSec((s) => ({ ...s, [c.id]: e.target.value }))} maxLength={3} placeholder={t('schoolInfo.newSection')} aria-label={t('schoolInfo.newSection')} className="w-24 min-h-10 rounded-xl border-2 border-line bg-surface px-3" />
                <Button type="submit" size="sm" variant="secondary" icon={Plus} disabled={!sec[c.id]}>{t('common.add')}</Button>
              </form>
            </Card>))}
        </div>
      </Section>
    </div>
  );
}
