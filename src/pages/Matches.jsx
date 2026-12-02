import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Filter, Radio, Search, Trophy, X } from 'lucide-react';
import { useApiData, useDebounced } from '../hooks.js';
import { cx } from '../utils.js';
import { MatchCard } from '../components/cards.jsx';
import { EmptyState, ErrorState, Loading, Pagination, SectionHeader } from '../components/ui.jsx';

const MODES = {
  live: { title: 'Matchs en direct', subtitle: 'Scores et événements mis à jour automatiquement.', icon: Radio, path: '/matches/live', auto: true },
  upcoming: { title: 'Matchs à venir', subtitle: 'Le programme du jour, de demain et des prochains jours.', icon: CalendarDays, path: '/matches/upcoming', auto: true },
  results: { title: 'Résultats', subtitle: 'Rencontres terminées et scores finaux.', icon: Trophy, path: '/matches/results', auto: false },
};

const CHIPS = {
  date: [
    ['all', 'Toutes'], ['today', "Aujourd'hui"], ['tomorrow', 'Demain'], ['yesterday', 'Hier'], ['week', '7 jours'],
  ],
  status: [['all', 'Tous'], ['NS', 'À venir'], ['live', 'En direct'], ['finished', 'Terminés']],
};

export default function MatchesPage({ mode = 'upcoming' }) {
  const meta = MODES[mode];
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    sport: searchParams.get('sport') || 'all',
    competition: searchParams.get('competition') || 'all',
    date: mode === 'results' ? 'week' : 'all',
    status: 'all',
    team: searchParams.get('team') || '',
    page: 1,
  });
  const [showFilters, setShowFilters] = useState(false);
  const debouncedTeam = useDebounced(filters.team);
  const sports = useApiData('/sports');
  const competitions = useApiData('/competitions', { limit: 60 });
  const params = {
    sport: filters.sport,
    competition: filters.competition,
    date: mode === 'live' || mode === 'upcoming' ? 'all' : filters.date,
    status: mode === 'live' || mode === 'results' ? 'all' : filters.status,
    team: debouncedTeam,
    page: filters.page,
    limit: 12,
  };
  const matches = useApiData(meta.path, params, { autoRefresh: meta.auto });

  useEffect(() => { setFilters((f) => ({ ...f, page: 1 })); }, [filters.sport, filters.competition, filters.date, filters.status, debouncedTeam]);
  useEffect(() => { setFilters((f) => ({ ...f, competition: searchParams.get('competition') || 'all' })); }, [searchParams]);

  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const activeCount = [filters.sport, filters.competition, filters.date, filters.status].filter((v) => v !== 'all').length + (filters.team ? 1 : 0);

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Sport" title={meta.title} subtitle={meta.subtitle} icon={meta.icon} action={
        <button className="btn-outline btn-sm" onClick={() => setShowFilters((v) => !v)}><Filter className="h-3.5 w-3.5" /> Filtres {activeCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[10px] text-white">{activeCount}</span>}</button>
      } />

      {showFilters && (
        <div className="surface space-y-4 p-4 animate-fade-up">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Rechercher une équipe..." value={filters.team} onChange={(e) => set('team', e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Sport</label>
              <select className="input" value={filters.sport} onChange={(e) => set('sport', e.target.value)}>
                <option value="all">Tous les sports</option>
                {(sports.data?.items || []).map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Championnat</label>
              <select className="input" value={filters.competition} onChange={(e) => set('competition', e.target.value)}>
                <option value="all">Tous les championnats</option>
                {(competitions.data?.items || []).map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <p className="label">Date</p>
            <div className="flex flex-wrap gap-1.5">
              {CHIPS.date.map(([value, label]) => <button key={value} className={cx('chip', filters.date === value && 'chip-active')} onClick={() => set('date', value)}>{label}</button>)}
            </div>
          </div>
          {mode === 'upcoming' && (
            <div>
              <p className="label">Statut</p>
              <div className="flex flex-wrap gap-1.5">
                {CHIPS.status.map(([value, label]) => <button key={value} className={cx('chip', filters.status === value && 'chip-active')} onClick={() => set('status', value)}>{label}</button>)}
              </div>
            </div>
          )}
          {activeCount > 0 && <button className="btn-ghost btn-sm" onClick={() => setFilters({ sport: 'all', competition: 'all', date: 'all', status: 'all', team: '', page: 1 })}><X className="h-3.5 w-3.5" /> Réinitialiser les filtres</button>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {CHIPS.date.map(([value, label]) => (
          <button key={value} className={cx('chip', filters.date === value && 'chip-active')} onClick={() => set('date', value)}>{label}</button>
        ))}
      </div>

      {matches.loading && <Loading label="Chargement des rencontres..." />}
      {matches.error && <ErrorState message={matches.error} onRetry={matches.reload} />}
      {!matches.loading && !matches.error && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(matches.data?.items || []).map((m) => <MatchCard key={m.id} match={m} />)}
          </div>
          {!matches.data?.items?.length && <EmptyState title="Aucune rencontre trouvée" description="Essayez de modifier les filtres ou revenez plus tard." />}
          <Pagination meta={matches.data?.meta} page={filters.page} onPage={(p) => { set('page', p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          {matches.data?.meta && <p className="text-center text-xs muted">{matches.data.meta.total} rencontre(s) · Page {matches.data.meta.page}/{matches.data.meta.pages}</p>}
        </>
      )}
    </div>
  );
}
