import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, ClipboardList, Copy, Share2, ShieldCheck, Ticket } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useApiData } from '../hooks.js';
import { copyText, cx, formatDate, formatDateTime, formatOdds, statusMeta, categoryMeta } from '../utils.js';
import { CouponCard } from '../components/cards.jsx';
import { Badge, EmptyState, ErrorState, Loading, Pagination, SectionHeader } from '../components/ui.jsx';

const CATEGORIES = [['all', 'Tous'], ['daily', 'Du jour'], ['vip', 'VIP'], ['free', 'Gratuits'], ['archive', 'Archives']];
const STATUSES = [['all', 'Tous statuts'], ['pending', 'En attente'], ['won', 'Gagné'], ['lost', 'Perdu'], ['cancelled', 'Annulé']];

export function CouponsPage() {
  const { config } = useApp();
  const [filters, setFilters] = useState({ category: 'all', status: 'all', page: 1 });
  const data = useApiData('/coupons', filters, {});
  const stats = useApiData('/stats/overview');
  const c = stats.data?.stats?.coupons;
  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));

  if (config && !config.couponsEnabled) return <EmptyState title="Rubrique désactivée" description="La publication des coupons est temporairement désactivée." />;

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Combinés" title="Coupons" subtitle="Codes, sélections et cote totale calculée automatiquement." />
      <div className="surface flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-xs muted">
        <span><b className="mr-1 text-base text-slate-900 dark:text-white">{c?.total ?? '—'}</b> coupons</span>
        <span><b className="mr-1 text-base text-brand-600">{c?.won ?? '—'}</b> gagnants</span>
        <span><b className="mr-1 text-base text-rose-500">{c?.lost ?? '—'}</b> perdus</span>
        <span><b className="mr-1 text-base text-slate-900 dark:text-white">{c ? `${c.winRate}%` : '—'}</b> de réussite</span>
      </div>
      <div className="flex flex-wrap gap-1.5">{CATEGORIES.map(([v, l]) => <button key={v} className={cx('chip', filters.category === v && 'chip-active')} onClick={() => set('category', v)}>{l}</button>)}</div>
      <div className="flex flex-wrap gap-1.5">{STATUSES.map(([v, l]) => <button key={v} className={cx('chip', filters.status === v && 'chip-active')} onClick={() => set('status', v)}>{l}</button>)}</div>
      {data.loading && <Loading />}
      {data.error && <ErrorState message={data.error} onRetry={data.reload} />}
      {!data.loading && !data.error && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {(data.data?.items || []).map((coupon) => <CouponCard key={coupon.id} coupon={coupon} />)}
          </div>
          {!data.data?.items?.length && <EmptyState title="Aucun coupon" description="Aucun coupon disponible dans cette catégorie." />}
          <Pagination meta={data.data?.meta} page={filters.page} onPage={(p) => setFilters((f) => ({ ...f, page: p }))} />
        </>
      )}
    </div>
  );
}

export function CouponDetail() {
  const id = window.location.pathname.split('/').pop();
  const { toast } = useApp();
  const { data, loading, error, reload } = useApiData(`/coupons/${id}`, {}, {});
  const coupon = data?.item;

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!coupon) return <EmptyState title="Coupon introuvable" />;
  const status = statusMeta(coupon.status);
  const cat = categoryMeta(coupon.category);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: coupon.title, text: `Coupon ${coupon.code} — cote ${formatOdds(coupon.totalOdds)}`, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const ok = await copyText(url);
    toast(ok ? 'Lien du coupon copié.' : 'Partage impossible sur cet appareil.', ok ? 'success' : 'error');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/coupons" className="inline-flex items-center gap-2 text-sm font-semibold muted hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Retour aux coupons</Link>
      <div className="surface overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.02] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={cat.cls}>{cat.label}</Badge><Badge className={status.cls}>{status.label}</Badge>
            {coupon.expiresAt && <span className="text-[11px] muted">Expire le {formatDate(coupon.expiresAt)}</span>}
          </div>
          <h1 className="mt-3 text-2xl font-black sm:text-3xl">{coupon.title}</h1>
          {coupon.description && <p className="mt-2 text-sm muted">{coupon.description}</p>}
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide muted">Code du coupon</p>
            <p className="mt-1 break-all font-mono text-xl font-black tracking-wider text-brand-600 dark:text-brand-400 sm:text-2xl">{coupon.code}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary btn-sm" onClick={async () => {
              const ok = await copyText(coupon.code);
              toast(ok ? 'Code copié !' : 'Copie impossible sur cet appareil.', ok ? 'success' : 'error');
            }}><Copy className="h-3.5 w-3.5" /> Copier le code</button>
            <button className="btn-outline btn-sm" onClick={share}><Share2 className="h-3.5 w-3.5" /> Partager</button>
          </div>
        </div>

        <div className="border-t border-slate-100 p-5 dark:border-white/10 sm:p-7">
          <h2 className="mb-4 text-lg font-extrabold">Sélections ({coupon.selections?.length || 0})</h2>
          <div className="space-y-2.5">
            {(coupon.selections || []).map((s, index) => (
              <div key={s._id || index} className="surface-2 flex flex-wrap items-center gap-3 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-black text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{s.homeTeam} — {s.awayTeam}</p>
                  <p className="truncate text-[11px] muted">{s.competition || 'Compétition'} · {s.matchDate ? formatDateTime(s.matchDate) : 'Date à confirmer'}</p>
                </div>
                <div className="text-right"><p className="text-[10px] muted">{s.betType}</p><p className="text-xs font-bold">{s.selection}</p></div>
                <div className="shrink-0 text-right"><p className="text-[10px] muted">Cote</p><p className="text-base font-black text-brand-600 dark:text-brand-400">{formatOdds(s.odds)}</p></div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-600 p-5 text-white">
            <div><p className="text-xs font-semibold text-white/75">Cote totale</p><p className="text-3xl font-black">{formatOdds(coupon.totalOdds)}</p></div>
            <p className="max-w-xs text-[11px] leading-relaxed text-white/75">La cote totale est le produit des cotes de chaque sélection. Elle est calculée automatiquement.</p>
          </div>
        </div>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Ce coupon est une publication éditoriale. ELITE PRONOS ne collecte aucune mise et ne garantit aucun gain. Réservé aux majeurs.</span>
      </div>
    </div>
  );
}
