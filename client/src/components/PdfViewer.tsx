import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Button, IconButton, Skeleton } from './ui';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

interface Props {
  source: { url?: string; data?: ArrayBuffer };
  startPage?: number;
  onProgress?: (page: number, total: number) => void;
  onError?: (e: Error) => void;
}

/** Lightweight in-browser PDF reader: renders one page at a time to stay fast on low-end phones. */
export default function PdfViewer({ source, startPage = 1, onProgress, onError }: Props) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<pdfjs.PDFDocumentProxy | null>(null);
  const taskRef = useRef<pdfjs.RenderTask | null>(null);
  const [page, setPage] = useState(startPage);
  const [total, setTotal] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const task = pdfjs.getDocument(source.data ? { data: source.data.slice(0) } : { url: source.url! });
    task.promise.then((doc) => {
      if (cancelled) { task.destroy(); return; }
      docRef.current = doc; setTotal(doc.numPages); setPage((p) => Math.min(Math.max(1, p), doc.numPages)); setLoading(false);
    }).catch((e) => { if (!cancelled) { setLoading(false); onError?.(e); } });
    return () => { cancelled = true; task.destroy(); docRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source.url, source.data]);

  const render = useCallback(async () => {
    const doc = docRef.current, canvas = canvasRef.current, wrap = wrapRef.current;
    if (!doc || !canvas || !wrap) return;
    setRendering(true);
    try {
      const pg = await doc.getPage(page);
      const base = pg.getViewport({ scale: 1 });
      const width = Math.max(240, wrap.clientWidth - 28);
      const scale = (width / base.width) * zoom;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = pg.getViewport({ scale: scale * dpr });
      canvas.width = vp.width; canvas.height = vp.height;
      canvas.style.width = `${vp.width / dpr}px`; canvas.style.height = `${vp.height / dpr}px`;
      taskRef.current?.cancel();
      taskRef.current = pg.render({ canvasContext: canvas.getContext('2d')!, viewport: vp, canvas } as any);
      await taskRef.current.promise;
    } catch (e: any) {
      if (e?.name !== 'RenderingCancelledException') onError?.(e);
    } finally { setRendering(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, zoom]);

  useEffect(() => { if (!loading) render(); }, [loading, render]);
  useEffect(() => { if (total) onProgress?.(page, total); }, [page, total]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onResize = () => render();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [render]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setPage((p) => Math.min(total, p + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  if (loading) return <div className="space-y-3" role="status" aria-label={t('common.loading')}><Skeleton className="h-12" /><Skeleton className="aspect-[3/4]" /></div>;

  return (
    <div>
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-center gap-2 bg-bg/95 backdrop-blur py-2 border-b border-line mb-3 no-print">
        <Button size="sm" variant="secondary" icon={ChevronLeft} disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label={t('reader.prevPage')}>{t('common.prev')}</Button>
        <label className="flex items-center gap-2 text-sm font-bold">
          <span className="sr-only">{t('reader.page')}</span>
          <input type="number" min={1} max={total} value={page} onChange={(e) => { const n = Number(e.target.value); if (n >= 1 && n <= total) setPage(n); }}
            className="w-16 min-h-10 rounded-lg border-2 border-line bg-surface text-center" aria-label={t('reader.page')} />
          / {total}
        </label>
        <Button size="sm" variant="secondary" disabled={page >= total} onClick={() => setPage(page + 1)} aria-label={t('reader.nextPage')}>{t('common.next')}<ChevronRight size={18} aria-hidden /></Button>
        <span className="mx-1 h-6 w-px bg-line" aria-hidden />
        <IconButton label={t('reader.zoomOut')} icon={ZoomOut} disabled={zoom <= 0.6} onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} />
        <IconButton label={t('reader.zoomIn')} icon={ZoomIn} disabled={zoom >= 2.4} onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} />
        <IconButton label={t('reader.fit')} icon={Maximize2} onClick={() => setZoom(1)} />
      </div>
      <div ref={wrapRef} className="overflow-auto rounded-xl bg-soft p-1 max-h-[calc(100vh-11rem)] text-center" tabIndex={0} aria-label={t('reader.pdfArea')}>
        <canvas ref={canvasRef} className={`mx-auto shadow-card bg-white ${rendering ? 'opacity-70' : ''}`} role="img" aria-label={t('reader.pageAlt', { n: page, total })} />
      </div>
    </div>
  );
}
