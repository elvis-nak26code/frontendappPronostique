import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, ArrowLeft, ChevronRight, Filter, Target } from 'lucide-react';
import { useApiData, useDebounced } from '../hooks.js';
import { cx, formatDate, formatDateTime, formatOdds, formatTime, categoryMeta, statusMeta } from '../utils.js';
import { PredictionCard } from '../components/cards.jsx';
import { Badge, EmptyState, ErrorState, Loading, Pagination, SectionHeader, StatCard } from '../components/ui.jsx';

const CATEGORIES = [['all', 'Tous'], ['free', 'Gratuit'], ['daily', "Du jour"], ['vip', 'VIP'], ['premium', 'Premium']];
const STATUSES = [['all', 'Tous statuts'], ['pending', 'En attente'], ['won', 'Gagné'], ['lost', 'Perdu'], ['cancelled', 'Annulé'], ['postponed', 'Reporté']];

export function PredictionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    status: 'all',
    sport: 'all',
    team: '',
    featured: 'all',
    page: 1,
  });
  const [showFilters, setShowFilters] = useState(false);
  const debouncedTeam = useDebounced(filters.team, 350);
  const sports = useApiData('/sports');
  const stats = useApiData('/stats/overview');
  const data = useApiData('/predictions', { ...filters, team: debouncedTeam }, {});
  const s = stats.data?.stats?.predictions;

  useEffect(() => { setFilters((f) => ({ ...f, category: searchParams.get('category') || 'all', page: 1 })); }, [searchParams]);
  useEffect(() => { setFilters((f) => ({ ...f, page: 1 })); }, [filters.category, filters.status, filters.sport, filters.featured, debouncedTeam]);

  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Analyses" title="Pronostics" subtitle="Toutes les sélections publiées, avec cote, niveau de confiance et résultat." action={<button className="btn-outline btn-sm" onClick={() => setShowFilters((v) => !v)}><Filter className="h-3.5 w-3.5" /> Filtres</button>} />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard label="Pronostics" value={s?.total ?? '—'} icon={Target} />
        <StatCard label="Gagnants" value={s?.won ?? '—'} icon={Activity} tone="brand" />
        <StatCard label="En attente" value={s?.pending ?? '—'} icon={Activity} tone="amber" />
        <StatCard label="Réussite" value={s ? `${s.winRate}%` : '—'} icon={Target} tone="violet" hint="Sur paris réglés" />
      </div>

      {showFilters && (
        <div className="surface space-y-4 p-4 animate-fade-up">
          <div>
            <p className="label">Catégorie</p>
            <div className="flex flex-wrap gap-1.5">{CATEGORIES.map(([value, label]) => <button key={value} className={cx('chip', filters.category === value && 'chip-active')} onClick={() => set('category', value)}>{label}</button>)}</div>
          </div>
          <div>
            <p className="label">Statut</p>
            <div className="flex flex-wrap gap-1.5">{STATUSES.map(([value, label]) => <button key={value} className={cx('chip', filters.status === value && 'chip-active')} onClick={() => set('status', value)}>{label}</button>)}</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Sport</label>
              <select className="input" value={filters.sport} onChange={(e) => set('sport', e.target.value)}>
                <option value="all">Tous</option>{(sports.data?.items || []).map((x) => <option key={x.id} value={x.slug}>{x.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Équipe</label>
              <input className="input" placeholder="Nom de l'équipe" value={filters.team} onChange={(e) => set('team', e.target.value)} />
            </div>
          </div>
          <button className="btn-ghost btn-sm" onClick={() => setFilters({ category: 'all', status: 'all', sport: 'all', team: '', featured: 'all', page: 1 })}>Réinitialiser</button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map(([value, label]) => <button key={value} className={cx('chip', filters.category === value && 'chip-active')} onClick={() => { set('category', value); setSearchParams(value === 'all' ? {} : { category: value }); }}>{label}</button>)}
      </div>

      {data.loading && <Loading />}
      {data.error && <ErrorState message={data.error} onRetry={data.reload} />}
      {!data.loading && !data.error && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(data.data?.items || []).map((p) => <PredictionCard key={p.id} prediction={p} />)}
          </div>
          {!data.data?.items?.length && <EmptyState title="Aucun pronostic" description="Aucun pronostic ne correspond à ces filtres." />}
          <Pagination meta={data.data?.meta} page={filters.page} onPage={(p) => { set('page', p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </>
      )}
    </div>
  );
}

export function PredictionDetail() {
  const [params] = useSearchParams();
  const id = window.location.pathname.split('/').pop();
  const { data, loading, error, reload } = useApiData(`/predictions/${id}`, {}, {});
  const related = useApiData('/predictions', { category: data?.item?.category, limit: 3 });
  const p = data?.item;

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!p) return <EmptyState title="Pronostic introuvable" />;
  const cat = categoryMeta(p.category);
  const status = statusMeta(p.status);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/pronostics" className="inline-flex items-center gap-2 text-sm font-semibold muted hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Retour aux pronostics</Link>
      <div className="surface overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/60 p-5 dark:border-white/10 dark:bg-white/[0.02] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={cat.cls}>{cat.label}</Badge><Badge className={status.cls}>{status.label}</Badge>
            <span className="text-xs muted">{p.competition} · {formatDateTime(p.matchDate)}</span>
          </div>
          <h1 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">{p.homeTeam} — {p.awayTeam}</h1>
          <p className="mt-2 text-sm muted">{p.betType} · Sélection : <b className="text-slate-900 dark:text-white">{p.selection}</b></p>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
          <div className="surface-2 p-4"><p className="text-xs muted">Cote décimale</p><p className="mt-1 text-3xl font-black text-brand-600 dark:text-brand-400">{formatOdds(p.odds)}</p></div>
          <div className="surface-2 p-4"><p className="text-xs muted">Niveau de confiance</p><p className="mt-1 text-3xl font-black">{p.confidence}%</p><div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-white/10"><div className="h-full rounded-full bg-brand-500" style={{ width: `${p.confidence}%` }} /></div></div>
          <div className="surface-2 p-4"><p className="text-xs muted">Publié le</p><p className="mt-1 text-sm font-bold">{formatDate(p.publishedAt || p.createdAt, { day: '2-digit', month: 'long', year: 'numeric' })}</p><p className="mt-1 text-xs muted">{formatTime(p.publishedAt || p.createdAt)}</p></div>
        </div>
        <div className="space-y-6 border-t border-slate-100 p-5 dark:border-white/10 sm:p-7">
          <div><h2 className="mb-2 text-lg font-extrabold">Analyse du match</h2><p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">{p.analysis || 'Analyse non fournie pour ce pronostic.'}</p></div>
          <div><h2 className="mb-2 text-lg font-extrabold">Pourquoi ce pronostic</h2><p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">{p.explanation || 'Explication non fournie pour ce pronostic.'}</p></div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            Les pronostics sont des opinions éditoriales, pas des garanties de résultat. Réservé aux personnes majeures.
          </div>
        </div>
      </div>
      <div>
        <h2 className="section-title mb-3">Autres pronostics {cat.label.toLowerCase()}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(related.data?.items || []).filter((x) => x.id !== p.id).map((x) => <PredictionCard key={x.id} prediction={x} />)}
        </div>
      </div>
    </div>
  );
}
