import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Info, Loader2, SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { cx } from '../utils.js';

export function Spinner({ className = '' }) {
  return <Loader2 className={cx('h-5 w-5 animate-spin text-brand-500', className)} />;
}

export function Loading({ label = 'Chargement...' }) {
  return <div className="flex min-h-[220px] w-full items-center justify-center gap-3 text-sm muted"><Spinner /> {label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-10 text-center">
      <AlertTriangle className="h-7 w-7 text-amber-500" />
      <p className="font-semibold">{message || 'Une erreur est survenue.'}</p>
      {onRetry && <button className="btn-outline btn-sm" onClick={onRetry}>Réessayer</button>}
    </div>
  );
}

export function EmptyState({ title = 'Aucun résultat', description = '', icon: Icon = SearchX, action }) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/10"><Icon className="h-6 w-6 text-brand-500" /></div>
      <p className="font-bold">{title}</p>
      {description && <p className="max-w-sm text-sm muted">{description}</p>}
      {action}
    </div>
  );
}

export function Badge({ children, className = '' }) {
  return <span className={cx('badge', className)}>{children}</span>;
}

export function SectionHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pagination({ meta, page, onPage, compact = false }) {
  if (!meta || meta.pages <= 1) return null;
  const pages = meta.pages;
  const from = Math.max(1, Math.min(page - 2, pages - 4));
  const list = Array.from({ length: Math.min(5, pages) }, (_, i) => from + i).filter((p) => p <= pages);
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Page précédente"><ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Précédent</span></button>
      {!compact && list.map((p) => (
        <button key={p} onClick={() => onPage(p)} className={cx('btn btn-sm min-w-[38px]', p === page ? 'btn-primary' : 'btn-outline')}>{p}</button>
      ))}
      <span className="px-2 text-xs muted">{page}/{pages}</span>
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Page suivante"><span className="hidden sm:inline">Suivant</span> <ChevronRight className="h-4 w-4" /></button>
    </nav>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 right-3 z-[100] flex w-[min(360px,calc(100vw-24px))] flex-col gap-2 sm:bottom-6 sm:right-6">
      {toasts.map((t) => (
        <div key={t.id} className={cx('pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl animate-fade-up',
          t.type === 'error' ? 'border-rose-200 bg-white text-rose-700 dark:border-rose-500/30 dark:bg-ink-800 dark:text-rose-300'
            : t.type === 'info' ? 'border-sky-200 bg-white text-sky-700 dark:border-sky-500/30 dark:bg-ink-800 dark:text-sky-300'
              : 'border-brand-200 bg-white text-brand-800 dark:border-brand-500/30 dark:bg-ink-800 dark:text-brand-200')}>
          {t.type === 'error' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : t.type === 'info' ? <Info className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span className="flex-1 font-medium">{t.message}</span>
          <button onClick={() => dismissToast(t.id)} className="shrink-0 opacity-60 hover:opacity-100" aria-label="Fermer"><X className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={cx('max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-ink-900 sm:rounded-2xl sm:p-6',
        size === 'xl' ? 'sm:max-w-4xl' : size === 'sm' ? 'sm:max-w-md' : 'sm:max-w-2xl')}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button onClick={onClose} className="btn-ghost !min-h-[36px] !p-1.5" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, name, error, hint, children, required }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}{required && <span className="ml-1 text-rose-500">*</span>}</label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
      {!error && hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title = 'Confirmer la suppression', message = 'Cette action est irréversible.', loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Annuler</button>
        <button className="btn bg-rose-600 text-white hover:bg-rose-500" disabled={loading} onClick={onConfirm}>{loading ? <Spinner /> : 'Supprimer'}</button>
      </div>
    </Modal>
  );
}

export function StatCard({ label, value, icon: Icon, tone = 'brand', hint }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  };
  return (
    <div className="surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold muted">{label}</p>
          <p className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-[11px] muted">{hint}</p>}
        </div>
        {Icon && <div className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tones[tone] || tones.brand)}><Icon className="h-5 w-5" /></div>}
      </div>
    </div>
  );
}
