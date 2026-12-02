import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useApi, useMeta, useNameOf } from '../lib/hooks';
import { useToast } from '../lib/toast';
import { Badge, Button, Card, EmptyState, ErrorBox, Field, Modal, PageTitle, Select, Skeleton, Textarea, TextField } from '../components/ui';
import { BarList } from '../components/charts';
import { gradeRange } from '../lib/util';

interface QB { type: 'mcq' | 'true_false' | 'match' | 'scramble'; prompt: string; options: string[]; answer: number; tf: boolean; left: string[]; right: string[]; word: string; explanation: string }
const blank = (type: QB['type'] = 'mcq'): QB => ({ type, prompt: '', options: ['', '', '', ''], answer: 0, tf: true, left: ['', ''], right: ['', ''], word: '', explanation: '' });

function fromServer(q: any): QB {
  const b = blank(q.type);
  b.prompt = q.prompt; b.explanation = q.explanation ?? '';
  if (q.type === 'mcq') { b.options = q.options; b.answer = q.answer; }
  else if (q.type === 'true_false') b.tf = !!q.answer;
  else if (q.type === 'match') { b.left = q.options.left; b.right = q.answer.map((a: number) => q.options.right[a]); }
  else b.word = q.answer;
  return b;
}
function toServer(b: QB) {
  const base = { type: b.type, prompt: b.prompt, explanation: b.explanation };
  if (b.type === 'mcq') { const opts = b.options.filter((o) => o.trim()); return { ...base, options: opts, answer: Math.min(b.answer, opts.length - 1) }; }
  if (b.type === 'true_false') return { ...base, answer: b.tf };
  if (b.type === 'match') {
    // show the right-hand column rotated so it is not simply in order
    const n = b.right.length;
    const rotated = b.right.map((_, j) => b.right[(j + 1) % n]);
    return { ...base, left: b.left, right: rotated, answer: b.left.map((_, i) => (i - 1 + n) % n) };
  }
  return { ...base, word: b.word };
}

function QuizForm({ editId, onClose }: { editId: number | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { subjects } = useMeta();
  const nameOf = useNameOf();
  const toast = useToast();
  const qc = useQueryClient();
  const detail = useQuery({ queryKey: ['quiz-edit', editId], queryFn: () => api.get(`/quizzes/${editId}/edit`), enabled: !!editId, gcTime: 0 });
  const [f, setF] = useState({ title: '', description: '', subject_id: '' as number | '', class_from: 3, class_to: 6, language: 'en', kind: 'quiz', visibility: 'school' });
  const [qs, setQs] = useState<QB[]>([blank()]);
  const [err, setErr] = useState('');
  useEffect(() => {
    const d = detail.data; if (!d) return;
    setF({ title: d.title, description: d.description, subject_id: d.subject_id, class_from: d.class_from, class_to: d.class_to, language: d.language, kind: d.kind, visibility: d.visibility });
    setQs(d.questions.map(fromServer));
  }, [detail.data]);
  const upd = (i: number, p: Partial<QB>) => setQs((s) => s.map((q, k) => (k === i ? { ...q, ...p } : q)));

  const save = useMutation({
    mutationFn: () => {
      if (!f.subject_id) throw new Error(t('manage.errSubject'));
      for (const [i, q] of qs.entries()) {
        if (q.prompt.trim().length < 3) throw new Error(t('quizBuilder.errPrompt', { n: i + 1 }));
        if (q.type === 'mcq' && q.options.filter((o) => o.trim()).length < 2) throw new Error(t('quizBuilder.errOptions', { n: i + 1 }));
        if (q.type === 'mcq' && !q.options[q.answer]?.trim()) throw new Error(t('quizBuilder.errCorrect', { n: i + 1 }));
        if (q.type === 'match' && (q.left.some((x) => !x.trim()) || q.right.some((x) => !x.trim()))) throw new Error(t('quizBuilder.errPairs', { n: i + 1 }));
        if (q.type === 'scramble' && q.word.trim().length < 2) throw new Error(t('quizBuilder.errWord', { n: i + 1 }));
      }
      const body = { ...f, questions: qs.map(toServer) };
      return editId ? api.put(`/quizzes/${editId}`, body) : api.post('/quizzes', body);
    },
    onSuccess: () => { toast.ok(t('manage.saved')); qc.invalidateQueries({ queryKey: ['manage-quizzes'] }); qc.invalidateQueries({ queryKey: ['quizzes'] }); onClose(); },
    onError: (e: any) => setErr(e.message),
  });
  if (editId && detail.isLoading) return <Skeleton className="h-64" />;
  return (
    <form onSubmit={(e) => { e.preventDefault(); setErr(''); save.mutate(); }} className="space-y-5">
      <TextField label={t('manage.fTitle')} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={120} required lang={f.language} />
      <Field label={t('manage.fDesc')} htmlFor="qd"><Textarea id="qd" className="!min-h-16" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} maxLength={400} lang={f.language} /></Field>
      <div className="grid sm:grid-cols-3 gap-3">
        <Field label={t('library.subject')} htmlFor="qsb"><Select id="qsb" value={f.subject_id} onChange={(e) => setF({ ...f, subject_id: Number(e.target.value) })} required><option value="">{t('manage.choose')}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{nameOf(s)}</option>)}</Select></Field>
        <Field label={t('quizBuilder.language')} htmlFor="qln"><Select id="qln" value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select></Field>
        <Field label={t('quiz.kindLabel')} htmlFor="qkd"><Select id="qkd" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{['quiz', 'practice', 'daily', 'puzzle'].map((k) => <option key={k} value={k}>{t(`quiz.kind.${k}`)}</option>)}</Select></Field>
        <Field label={t('manage.classFrom')} htmlFor="qf"><Select id="qf" value={f.class_from} onChange={(e) => setF({ ...f, class_from: Number(e.target.value) })}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></Field>
        <Field label={t('manage.classTo')} htmlFor="qt"><Select id="qt" value={f.class_to} onChange={(e) => setF({ ...f, class_to: Number(e.target.value) })}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</Select></Field>
        <Field label={t('manage.visibility')} htmlFor="qv"><Select id="qv" value={f.visibility} onChange={(e) => setF({ ...f, visibility: e.target.value })}>{(user!.role === 'teacher' ? ['school', 'private'] : ['public', 'school', 'private']).map((x) => <option key={x} value={x}>{t(`visibility.${x}`)}</option>)}</Select></Field>
      </div>

      <h3 className="text-lg font-bold">{t('quizBuilder.questions')} ({qs.length})</h3>
      {qs.map((q, i) => (
        <Card key={i} className="p-4 space-y-3 bg-soft/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">{t('quizBuilder.qN', { n: i + 1 })}</span>
            <div className="flex items-center gap-2">
              <Select aria-label={t('quizBuilder.qType')} value={q.type} onChange={(e) => upd(i, { type: e.target.value as QB['type'] })} className="!min-h-10 !w-auto">{['mcq', 'true_false', 'match', 'scramble'].map((x) => <option key={x} value={x}>{t(`quizBuilder.type.${x}`)}</option>)}</Select>
              {qs.length > 1 && <Button type="button" size="sm" variant="ghost" icon={Trash2} className="!text-danger" aria-label={t('common.delete')} onClick={() => setQs((s) => s.filter((_, k) => k !== i))} />}
            </div>
          </div>
          <TextField label={q.type === 'scramble' ? t('quizBuilder.hint') : t('quizBuilder.prompt')} value={q.prompt} onChange={(e) => upd(i, { prompt: e.target.value })} maxLength={300} lang={f.language} />
          {q.type === 'mcq' && (
            <fieldset className="space-y-2"><legend className="text-sm font-bold mb-1">{t('quizBuilder.optionsHelp')}</legend>
              {q.options.map((o, k) => (
                <div key={k} className="flex items-center gap-2">
                  <input type="radio" name={`ans-${i}`} checked={q.answer === k} onChange={() => upd(i, { answer: k })} className="h-5 w-5 accent-[var(--c-leaf)]" aria-label={t('quizBuilder.markCorrect', { n: k + 1 })} />
                  <input value={o} onChange={(e) => upd(i, { options: q.options.map((x, j) => (j === k ? e.target.value : x)) })} placeholder={t('quizBuilder.optionN', { n: k + 1 })} maxLength={120} lang={f.language}
                    className="flex-1 min-h-11 rounded-xl border-2 border-line bg-surface px-3" />
                </div>))}
            </fieldset>
          )}
          {q.type === 'true_false' && (
            <div role="radiogroup" className="flex gap-3">{[true, false].map((b) => <label key={String(b)} className="flex items-center gap-2 min-h-11"><input type="radio" name={`tf-${i}`} checked={q.tf === b} onChange={() => upd(i, { tf: b })} className="h-5 w-5 accent-[var(--c-leaf)]" />{b ? t('quiz.true') : t('quiz.false')}</label>)}</div>
          )}
          {q.type === 'match' && (
            <div className="space-y-2"><p className="text-sm font-bold">{t('quizBuilder.pairsHelp')}</p>
              {q.left.map((l, k) => (
                <div key={k} className="flex gap-2 items-center">
                  <input value={l} onChange={(e) => upd(i, { left: q.left.map((x, j) => (j === k ? e.target.value : x)) })} placeholder={t('quizBuilder.left')} className="flex-1 min-h-11 rounded-xl border-2 border-line bg-surface px-3" maxLength={60} lang={f.language} />
                  <span aria-hidden>↔</span>
                  <input value={q.right[k]} onChange={(e) => upd(i, { right: q.right.map((x, j) => (j === k ? e.target.value : x)) })} placeholder={t('quizBuilder.right')} className="flex-1 min-h-11 rounded-xl border-2 border-line bg-surface px-3" maxLength={60} lang={f.language} />
                  {q.left.length > 2 && <button type="button" aria-label={t('common.remove')} onClick={() => upd(i, { left: q.left.filter((_, j) => j !== k), right: q.right.filter((_, j) => j !== k) })}><X size={18} /></button>}
                </div>))}
              {q.left.length < 6 && <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => upd(i, { left: [...q.left, ''], right: [...q.right, ''] })}>{t('quizBuilder.addPair')}</Button>}
            </div>
          )}
          {q.type === 'scramble' && <TextField label={t('quizBuilder.word')} hint={t('quizBuilder.wordHint')} value={q.word} onChange={(e) => upd(i, { word: e.target.value.toUpperCase() })} maxLength={20} />}
          <TextField label={t('quizBuilder.explanation')} value={q.explanation} onChange={(e) => upd(i, { explanation: e.target.value })} maxLength={400} lang={f.language} />
        </Card>
      ))}
      <Button type="button" variant="secondary" icon={Plus} onClick={() => setQs((s) => [...s, blank()])} disabled={qs.length >= 30}>{t('quizBuilder.addQuestion')}</Button>
      {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
      <div className="flex justify-end gap-3 sticky bottom-0 bg-surface py-3"><Button type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" loading={save.isPending}>{t('common.save')}</Button></div>
    </form>
  );
}

function Stats({ id, onClose }: { id: number; onClose: () => void }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ['quiz-stats', id], queryFn: () => api.get(`/quizzes/${id}/stats`) });
  return (
    <Modal open onClose={onClose} title={t('quizBuilder.stats')}>
      {q.isLoading ? <Skeleton className="h-32" /> : q.error ? <ErrorBox error={q.error} /> : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center"><div><div className="text-2xl font-bold">{q.data.attempts}</div><div className="text-xs text-muted">{t('quizBuilder.attempts')}</div></div><div><div className="text-2xl font-bold">{q.data.students}</div><div className="text-xs text-muted">{t('quizBuilder.studentsN')}</div></div><div><div className="text-2xl font-bold">{q.data.avg_percent}%</div><div className="text-xs text-muted">{t('quizBuilder.avg')}</div></div></div>
          <h3 className="font-bold">{t('quizBuilder.perQuestion')}</h3>
          <BarList items={q.data.questions.map((x: any, i: number) => ({ label: `${i + 1}. ${x.prompt}`, value: x.answered ? Math.round((x.correct / x.answered) * 100) : 0 }))} />
          <p className="text-xs text-muted">{t('teacher.privacy')}</p>
        </div>
      )}
    </Modal>
  );
}

export default function ManageQuizzes() {
  const { t, i18n } = useTranslation();
  const [sp, setSp] = useSearchParams();
  const toast = useToast();
  const qc = useQueryClient();
  const list = useApi('manage-quizzes', '/quizzes', { manage: 1 });
  const [form, setForm] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
  const [stats, setStats] = useState<number | null>(null);
  useEffect(() => { if (sp.get('new')) { setForm({ open: true, id: null }); setSp({}, { replace: true }); } }, [sp, setSp]);
  const del = useMutation({ mutationFn: (id: number) => api.del(`/quizzes/${id}`), onSuccess: () => { toast.ok(t('manage.deleted')); qc.invalidateQueries({ queryKey: ['manage-quizzes'] }); } });
  return (
    <div>
      <PageTitle title={t('quizBuilder.title')} sub={t('quizBuilder.sub')} action={<Button icon={Plus} onClick={() => setForm({ open: true, id: null })}>{t('quizBuilder.new')}</Button>} />
      {list.isLoading ? <Skeleton className="h-40" /> : list.error ? <ErrorBox error={list.error} onRetry={() => list.refetch()} /> : list.data.items.length === 0 ? (
        <EmptyState icon={BarChart3} title={t('quizBuilder.emptyTitle')} text={t('quizBuilder.emptyText')} action={<Button icon={Plus} onClick={() => setForm({ open: true, id: null })}>{t('quizBuilder.new')}</Button>} />
      ) : (
        <div className="space-y-3">{list.data.items.map((z: any) => (
          <Card key={z.id} className="p-4 flex flex-wrap gap-3 items-center justify-between">
            <div className="min-w-0 flex-1 basis-60"><p className="font-bold line-clamp-1">{z.title}</p>
              <div className="flex flex-wrap gap-1.5 mt-1"><Badge>{i18n.language === 'kn' ? z.subject_kn : z.subject_en}</Badge><Badge tone="muted">{gradeRange(z.class_from, z.class_to, t)}</Badge><Badge tone="sun">{t(`quiz.kind.${z.kind}`)}</Badge><Badge tone="muted">{t(`lang.short.${z.language}`)}</Badge><Badge tone="muted">{t('quiz.nQuestions', { n: z.question_count })}</Badge><Badge tone="leaf">{t('quizBuilder.attemptsN', { n: z.attempts })}</Badge></div></div>
            <div className="flex gap-1"><Button size="sm" variant="ghost" icon={BarChart3} onClick={() => setStats(z.id)}>{t('quizBuilder.stats')}</Button><Button size="sm" variant="ghost" icon={Pencil} onClick={() => setForm({ open: true, id: z.id })}>{t('common.edit')}</Button><Button size="sm" variant="ghost" icon={Trash2} className="!text-danger" onClick={() => { if (confirm(t('manage.confirmDelete'))) del.mutate(z.id); }}>{t('common.delete')}</Button></div>
          </Card>))}</div>
      )}
      <Modal open={form.open} onClose={() => setForm({ open: false, id: null })} title={form.id ? t('quizBuilder.edit') : t('quizBuilder.new')} wide>
        {form.open && <QuizForm key={form.id ?? 'new'} editId={form.id} onClose={() => setForm({ open: false, id: null })} />}
      </Modal>
      {stats && <Stats id={stats} onClose={() => setStats(null)} />}
    </div>
  );
}
