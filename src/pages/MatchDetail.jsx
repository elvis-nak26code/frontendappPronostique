import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, Radio, ShieldCheck } from 'lucide-react';
import { useApiData } from '../hooks.js';
import { formatDateTime, formatTime, isLiveStatus, relativeDay, statusMeta } from '../utils.js';
import { StatusBadge, TeamLogo } from '../components/cards.jsx';
import { Badge, EmptyState, ErrorState, Loading } from '../components/ui.jsx';

export default function MatchDetail() {
  const id = window.location.pathname.split('/').pop();
  const { data, loading, error, reload } = useApiData(`/matches/${id}`);
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const m = data?.item;
  if (!m) return <EmptyState title="Match introuvable" />;

  const stats = m.statistics && typeof m.statistics === 'object' ? Object.entries(m.statistics) : [];
  const standings = Array.isArray(m.standings) ? m.standings : [];
  const events = Array.isArray(m.events) ? m.events : [];
  const lineups = m.lineups && typeof m.lineups === 'object' ? Object.entries(m.lineups) : [];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/matchs" className="inline-flex items-center gap-2 text-sm font-semibold muted hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Retour aux matchs</Link>
      {m.source === 'demo' && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">Données fictives de démonstration — score et statistiques ne correspondent à aucune rencontre réelle.</div>}
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4 dark:border-white/10">
          <div className="flex items-center gap-2">{m.competitionLogo && <img src={m.competitionLogo} alt="" className="h-6 w-6 object-contain" />}<span className="text-xs font-bold uppercase tracking-wide muted">{m.competition || 'Compétition'}</span></div>
          <StatusBadge status={m.status} minute={m.minute} />
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 p-5 sm:p-8">
          <div className="flex flex-col items-center gap-2 text-center"><TeamLogo src={m.homeTeam?.logo} name={m.homeTeam?.name} className="h-14 w-14 sm:h-20 sm:w-20" /><p className="text-sm font-extrabold sm:text-lg">{m.homeTeam?.name}</p></div>
          <div className="text-center">
            {(m.score?.home !== null && m.score?.home !== undefined) ? (
              <p className="text-4xl font-black tabular-nums sm:text-6xl">{m.score.home}<span className="mx-1 text-slate-300 dark:text-slate-600">:</span>{m.score.away}</p>
            ) : <p className="text-2xl font-black text-brand-600 dark:text-brand-400">VS</p>}
            <p className="mt-2 text-xs muted">{isLiveStatus(m.status) && m.minute ? `${m.minute}' de jeu` : statusMeta(m.status).label}</p>
          </div>
          <div className="flex flex-col items-center gap-2 text-center"><TeamLogo src={m.awayTeam?.logo} name={m.awayTeam?.name} className="h-14 w-14 sm:h-20 sm:w-20" /><p className="text-sm font-extrabold sm:text-lg">{m.awayTeam?.name}</p></div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-100 px-4 py-3 text-[11px] muted dark:border-white/10">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {relativeDay(m.kickoff)} · {formatDateTime(m.kickoff)}</span>
          {m.venue && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {m.venue}</span>}
          {m.round && <span>{m.round}</span>}
          {m.lastUpdated && <span>Actualisé à {formatTime(m.lastUpdated)}</span>}
        </div>
      </div>

      {stats.length > 0 && (
        <div className="surface p-5">
          <h2 className="mb-4 text-lg font-extrabold">Statistiques du match</h2>
          <div className="space-y-3">
            {stats.map(([key, value]) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-[11px] font-semibold muted"><span>{value?.home ?? '—'}</span><span>{key}</span><span>{value?.away ?? '—'}</span></div>
                <div className="flex h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div className="bg-brand-500" style={{ width: `${Math.min(100, Math.max(0, (Number(value?.home) || 0) / ((Number(value?.home) || 0) + (Number(value?.away) || 0) || 1) * 100))}%` }} />
                  <div className="flex-1 bg-sky-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length > 0 && (
        <div className="surface p-5">
          <h2 className="mb-4 text-lg font-extrabold">Événements</h2>
          <div className="space-y-2">
            {events.map((e, i) => (
              <div key={i} className="surface-2 flex items-center gap-3 p-3 text-sm"><Badge className="bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{e.minute}'</Badge><span className="font-semibold">{e.player || e.type}</span><span className="muted">{e.detail || e.type} · {e.team}</span></div>
            ))}
          </div>
        </div>
      )}

      {standings.length > 0 && (
        <div className="surface p-5">
          <h2 className="mb-4 text-lg font-extrabold">Classement disponible</h2>
          <div className="table-wrap"><table className="table"><thead><tr><th className="th">Équipe</th><th className="th">J</th><th className="th">G</th><th className="th">N</th><th className="th">P</th><th className="th">Diff.</th><th className="th">Pts</th></tr></thead><tbody>
            {standings.map((row, i) => <tr key={i} className="tr-hover"><td className="td font-semibold">{row.team?.name || row.team}</td><td className="td">{row.played}</td><td className="td">{row.win}</td><td className="td">{row.draw}</td><td className="td">{row.lose}</td><td className="td">{(row.goalsFor ?? 0) - (row.goalsAgainst ?? 0)}</td><td className="td font-black text-brand-600">{row.points}</td></tr>)}
          </tbody></table></div>
        </div>
      )}

      {lineups.length > 0 && (
        <div className="surface p-5">
          <h2 className="mb-4 text-lg font-extrabold">Compositions</h2>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-[11px] dark:bg-white/5">{JSON.stringify(Object.fromEntries(lineups), null, 2)}</pre>
        </div>
      )}

      {!stats.length && !events.length && !standings.length && !lineups.length && (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs muted dark:border-white/10 dark:bg-ink-900"><Radio className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> Les statistiques détaillées, compositions et événements seront affichés ici lorsqu’ils seront fournis par l’API sportive.</div>
      )}
      <div className="flex items-center gap-2 text-[11px] muted"><ShieldCheck className="h-4 w-4" /> Source : {m.source === 'demo' ? 'démonstration' : 'API sportive'} · Aucune donnée inventée en mode réel.</div>
    </div>
  );
}
