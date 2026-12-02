import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ImagePlus, Send, ShieldCheck, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { POST_CATEGORIES } from '../lib/util';
import { Button, Card, Field, Input, PageTitle, Select, Textarea } from '../components/ui';

const MAX = 3 * 1024 * 1024;

export default function NewPost() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<string>('fact');
  const [language, setLanguage] = useState(i18n.language);
  const [alt, setAlt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (f: File | undefined) => {
    setErr('');
    if (!f) return setFile(null);
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { setErr(t('knowledge.badImage')); return; }
    if (f.size > MAX) { setErr(t('knowledge.bigImage')); return; }
    setFile(f);
  };

  const m = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.set('title', title); fd.set('body', body); fd.set('category', category); fd.set('language', language);
      if (file) { fd.set('image', file); fd.set('image_alt', alt || title); }
      return api.post('/posts', fd);
    },
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['posts'] }); qc.invalidateQueries({ queryKey: ['learning'] });
      toast.ok(r.status === 'pending' ? t('knowledge.submitted') : t('knowledge.published'));
      nav(r.status === 'pending' ? '/learning' : `/knowledge/${r.id}`);
    },
    onError: (e: any) => setErr(e.offline ? t('offline.needInternet') : e.message),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setErr(''); m.mutate(); };

  return (
    <div className="max-w-2xl">
      <Link to="/knowledge" className="inline-flex items-center gap-1.5 min-h-11 font-bold text-brand underline underline-offset-4 mb-3"><ArrowLeft size={18} aria-hidden />{t('knowledge.back')}</Link>
      <PageTitle title={t('knowledge.newTitle')} sub={t('knowledge.newSub')} />
      {user!.role === 'student' && <p className="mb-5 flex gap-2 items-start rounded-xl bg-leaf-soft text-leaf p-3 text-sm font-bold"><ShieldCheck size={20} className="shrink-0" aria-hidden />{t('knowledge.reviewNote')}</p>}
      <Card className="p-5">
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('knowledge.fTitle')} htmlFor="t"><Input id="t" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required minLength={3} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('knowledge.fCategory')} htmlFor="c"><Select id="c" value={category} onChange={(e) => setCategory(e.target.value)}>{POST_CATEGORIES.map((c) => <option key={c} value={c}>{t(`post.cat.${c}`)}</option>)}</Select></Field>
            <Field label={t('knowledge.fLanguage')} htmlFor="l"><Select id="l" value={language} onChange={(e) => setLanguage(e.target.value)}><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></Select></Field>
          </div>
          <Field label={t('knowledge.fBody')} htmlFor="b" hint={t('knowledge.fBodyHint')}><Textarea id="b" value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} required minLength={10} className="!min-h-40" lang={language} /></Field>
          <div>
            <p className="text-sm font-bold mb-1.5">{t('knowledge.fImage')}</p>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" id="img" onChange={(e) => pick(e.target.files?.[0])} />
            {file ? (
              <div className="rounded-xl border-2 border-line p-3 flex items-center gap-3">
                <img src={URL.createObjectURL(file)} alt="" className="h-16 w-16 rounded-lg object-cover" />
                <span className="flex-1 text-sm truncate">{file.name}</span>
                <Button type="button" variant="ghost" size="sm" icon={X} onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }}>{t('common.remove')}</Button>
              </div>
            ) : <Button type="button" variant="secondary" icon={ImagePlus} onClick={() => fileRef.current?.click()}>{t('knowledge.addImage')}</Button>}
            <p className="text-xs text-muted mt-1.5">{t('knowledge.imageHint')}</p>
            {file && <div className="mt-3"><Field label={t('knowledge.fAlt')} htmlFor="alt"><Input id="alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} /></Field></div>}
          </div>
          {err && <p role="alert" className="rounded-xl bg-danger-soft text-danger p-3 font-bold text-sm">{err}</p>}
          <Button type="submit" size="lg" icon={Send} loading={m.isPending} disabled={title.trim().length < 3 || body.trim().length < 10}>{user!.role === 'student' ? t('knowledge.submit') : t('knowledge.publish')}</Button>
        </form>
      </Card>
    </div>
  );
}
