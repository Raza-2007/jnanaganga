import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, PartyPopper, RotateCcw, ThumbsUp, X } from 'lucide-react';
import { api } from '../lib/api';
import { Badge, Button, Card, ErrorBox, Input, ProgressBar, Select, Skeleton, cx } from '../components/ui';
import { gradeRange } from '../lib/util';

type Ans = any;

function Options({ q, value, onChange, locked, lang }: { q: any; value: Ans; onChange: (v: Ans) => void; locked: boolean; lang: string }) {
  const { t } = useTranslation();
  if (q.type === 'mcq') {
    return (
      <div role="radiogroup" aria-label={q.prompt} className="grid gap-3">
        {q.options.map((o: string, i: number) => (
          <button key={i} role="radio" aria-checked={value === i} disabled={locked} onClick={() => onChange(i)} lang={lang}
            className={cx('min-h-14 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold flex items-center gap-3 transition', value === i ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-brand')}>
            <span className={cx('h-8 w-8 rounded-full grid place-items-center text-sm shrink-0', value === i ? 'bg-brand text-brand-ink' : 'bg-soft')}>{String.fromCharCode(65 + i)}</span>{o}
          </button>
        ))}
      </div>
    );
  }
  if (q.type === 'true_false') {
    return (
      <div role="radiogroup" aria-label={q.prompt} className="grid grid-cols-2 gap-3">
        {[true, false].map((b) => (
          <button key={String(b)} role="radio" aria-checked={value === b} disabled={locked} onClick={() => onChange(b)}
            className={cx('min-h-20 rounded-2xl border-2 text-xl font-bold flex items-center justify-center gap-2', value === b ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-brand')}>
            {b ? <Check aria-hidden /> : <X aria-hidden />}{b ? t('quiz.true') : t('quiz.false')}
          </button>
        ))}
      </div>
    );
  }
  if (q.type === 'match') {
    const arr: (number | '')[] = Array.isArray(value) ? value : q.options.left.map(() => '');
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">{t('quiz.matchHelp')}</p>
        {q.options.left.map((l: string, i: number) => (
          <div key={i} className="grid grid-cols-2 gap-3 items-center">
            <label htmlFor={`m${i}`} className="font-bold text-lg" lang={lang}>{l}</label>
            <Select id={`m${i}`} disabled={locked} value={arr[i]} onChange={(e) => { const n = [...arr]; n[i] = e.target.value === '' ? '' : Number(e.target.value); onChange(n); }} lang={lang}>
              <option value="">{t('quiz.choose')}</option>{q.options.right.map((r: string, j: number) => <option key={j} value={j}>{r}</option>)}
            </Select>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap justify-center" aria-label={t('quiz.scrambled')} role="img">
        {String(q.options.letters).split('').map((c: string, i: number) => <span key={i} className="h-14 w-14 grid place-items-center rounded-xl bg-sun text-[#2a1c00] text-2xl font-bold shadow-card">{c}</span>)}
      </div>
      <Input value={value ?? ''} disabled={locked} onChange={(e) => onChange(e.target.value.toUpperCase())} placeholder={t('quiz.typeWord')} className="text-center text-xl font-bold tracking-widest" aria-label={t('quiz.typeWord')} autoCapitalize="characters" />
    </div>
  );
}

function showAnswer(q: any, correct: any, t: any) {
  if (q.type === 'mcq') return q.options[correct];
  if (q.type === 'true_false') return correct ? t('quiz.true') : t('quiz.false');
  if (q.type === 'match') return q.options.left.map((l: string, i: number) => `${l} → ${q.options.right[correct[i]]}`).join('; ');
  return String(correct);
}
const filled = (q: any, v: Ans) => (q.type === 'match' ? Array.isArray(v) && v.length === q.options.left.length && v.every((x: any) => x !== '') : q.type === 'scramble' ? String(v ?? '').trim().length > 0 : v !== undefined && v !== null);

export default function QuizPlay() {
  const { id } = useParams();
  const { t } = useTranslation();
  const qc = useQueryClient();
  const quiz = useQuery({ queryKey: ['quiz', id], queryFn: () => api.get(`/quizzes/${id}`), gcTime: 0 });
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Ans>>({});
  const [feedback, setFeedback] = useState<Record<number, any>>({});
  const [result, setResult] = useState<any>(null);

  const check = useMutation({ mutationFn: (p: { qid: number; answer: Ans }) => api.post(`/quizzes/${id}/check`, { question_id: p.qid, answer: p.answer }), onSuccess: (r, p) => setFeedback((f) => ({ ...f, [p.qid]: r })) });
  const submit = useMutation({
    mutationFn: () => api.post(`/quizzes/${id}/submit`, { answers }),
    onSuccess: (r) => { setResult(r); qc.invalidateQueries({ queryKey: ['quizzes'] }); qc.invalidateQueries({ queryKey: ['learning'] }); qc.invalidateQueries({ queryKey: ['daily'] }); },
  });
  const reset = () => { setI(0); setAnswers({}); setFeedback({}); setResult(null); };

  if (quiz.isLoading) return <div className="max-w-2xl space-y-3"><Skeleton className="h-8" /><Skeleton className="h-64" /></div>;
  if (quiz.error) return <ErrorBox error={quiz.error} onRetry={() => quiz.refetch()} />;
  const z = quiz.data;
  const qs: any[] = z.questions;

  if (result) {
    const pct = Math.round((result.score / Math.max(1, result.total)) * 100);
    const msg = pct >= 80 ? t('quiz.msgGreat') : pct >= 50 ? t('quiz.msgGood') : t('quiz.msgTry');
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="p-6 sm:p-8 text-center">
          <div className="mx-auto h-20 w-20 rounded-full bg-sun-soft text-sun grid place-items-center">{pct >= 50 ? <PartyPopper size={44} aria-hidden /> : <ThumbsUp size={40} aria-hidden />}</div>
          <h1 className="mt-4 text-4xl font-bold text-brand" aria-live="polite">{t('quiz.score', { score: result.score, total: result.total })}</h1>
          <p className="mt-2 text-xl font-bold text-leaf">{msg}</p>
          <div className="mt-4 max-w-xs mx-auto"><ProgressBar percent={pct} label={t('quiz.scoreBar')} /></div>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Button icon={RotateCcw} onClick={reset}>{t('quiz.tryAgain')}</Button>
            <Button variant="secondary" to="/quizzes">{t('quiz.more')}</Button>
          </div>
        </Card>
        <h2 className="mt-8 mb-3 text-xl font-bold">{t('quiz.review')}</h2>
        <div className="space-y-3">
          {qs.map((q, n) => {
            const r = result.results.find((x: any) => x.question_id === q.id);
            return (
              <Card key={q.id} className={cx('p-4 border-2', r.correct ? 'border-leaf/50' : 'border-danger/40')}>
                <p className="font-bold flex gap-2" lang={z.language}><span className={r.correct ? 'text-leaf' : 'text-danger'} aria-label={r.correct ? t('quiz.correct') : t('quiz.wrong')}>{r.correct ? <Check aria-hidden /> : <X aria-hidden />}</span>{n + 1}. {q.prompt}</p>
                {!r.correct && <p className="text-sm mt-1"><b>{t('quiz.answerIs')}</b> {showAnswer(q, r.correct_answer, t)}</p>}
                {r.explanation && <p className="text-sm text-muted mt-1" lang={z.language}>{r.explanation}</p>}
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const q = qs[i];
  const fb = feedback[q.id];
  const last = i === qs.length - 1;
  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/quizzes" className="inline-flex items-center gap-1.5 min-h-11 font-bold text-brand underline underline-offset-4 mb-2"><ArrowLeft size={18} aria-hidden />{t('quiz.back')}</Link>
      <h1 className="text-2xl font-bold" lang={z.language}>{z.title}</h1>
      <div className="flex flex-wrap gap-1.5 my-2"><Badge tone="muted">{gradeRange(z.class_from, z.class_to, t)}</Badge><Badge tone="sun">{t(`quiz.kind.${z.kind}`)}</Badge></div>
      <div className="my-4"><ProgressBar percent={Math.round((i / qs.length) * 100)} label={t('quiz.progress')} /><p className="text-sm text-muted mt-1" aria-live="polite">{t('quiz.qOf', { n: i + 1, total: qs.length })}</p></div>

      <Card className="p-5 sm:p-7 space-y-5">
        <h2 className="text-xl sm:text-2xl font-bold leading-snug" lang={z.language}>{q.prompt}</h2>
        <Options q={q} value={answers[q.id]} locked={!!fb} lang={z.language} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
        {fb && (
          <div role="status" className={cx('rounded-2xl p-4 border-2', fb.correct ? 'bg-leaf-soft border-leaf' : 'bg-danger-soft border-danger')}>
            <p className="font-bold text-lg flex items-center gap-2">{fb.correct ? <><Check aria-hidden />{t('quiz.correct')}</> : <><X aria-hidden />{t('quiz.wrong')}</>}</p>
            {!fb.correct && <p className="mt-1"><b>{t('quiz.answerIs')}</b> {showAnswer(q, fb.correct_answer, t)}</p>}
            {fb.explanation && <p className="mt-2" lang={z.language}>{fb.explanation}</p>}
          </div>
        )}
        <div className="flex justify-end gap-3">
          {!fb ? <Button size="lg" icon={Check} loading={check.isPending} disabled={!filled(q, answers[q.id])} onClick={() => check.mutate({ qid: q.id, answer: answers[q.id] })}>{t('quiz.check')}</Button>
            : last ? <Button size="lg" variant="leaf" loading={submit.isPending} onClick={() => submit.mutate()}>{t('quiz.finish')}</Button>
              : <Button size="lg" icon={ArrowRight} onClick={() => setI(i + 1)}>{t('quiz.next')}</Button>}
        </div>
        {submit.error && <ErrorBox error={submit.error} onRetry={() => submit.mutate()} />}
      </Card>
    </div>
  );
}
