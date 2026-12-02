import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Database, RefreshCw, ShieldCheck, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useApiData } from '../hooks.js';
import { post } from '../api/client.js';
import { errorMessage } from '../utils.js';
import { ErrorState, Loading, SectionHeader, StatCard } from '../components/ui.jsx';

export default function ApiConfig() {
  const { toast } = useApp();
  const { data, loading, error, reload } = useApiData('/admin/api-status', {}, {});
  const [syncing, setSyncing] = useState(false);
  const s = data?.status;

  const sync = async () => {
    setSyncing(true);
    try {
      const result = await post('/admin/sync', {});
      toast(result.result?.skipped ? 'Une synchronisation est déjà en cours.' : 'Synchronisation terminée.', 'success');
      reload();
    } catch (e) { toast(errorMessage(e), 'error'); }
    finally { setSyncing(false); }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const quotaPercent = s ? Math.min(100, Math.round((s.requestsToday / Math.max(1, s.dailyQuota)) * 100)) : 0;

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Intégrations" title="Configuration API" subtitle="État du fournisseur sportif, quotas, cache et actualisation automatique." action={<button className="btn-primary btn-sm" onClick={sync} disabled={syncing}><RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} /> {syncing ? 'Synchronisation...' : 'Synchroniser maintenant'}</button>} />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard label="Fournisseur" value={s?.active || '—'} icon={Wifi} />
        <StatCard label="Données réelles" value={s?.liveData ? 'Oui' : 'Non'} icon={Activity} tone={s?.liveData ? 'brand' : 'amber'} hint={s?.liveData ? 'API configurée' : 'Mode démonstration'} />
        <StatCard label="Stockage" value={s?.storage === 'mongodb' ? 'MongoDB' : 'Mémoire'} icon={Database} tone="sky" />
        <StatCard label="Intervalle" value={s ? `${s.intervalMinutes} min` : '—'} icon={RefreshCw} tone="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface p-4 sm:p-5">
          <h2 className="text-sm font-extrabold">Quota quotidien</h2>
          <p className="mt-1 text-xs muted">{s?.requestsToday || 0} requêtes effectuées sur {s?.dailyQuota || 0} autorisées.</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"><div className={`h-full rounded-full ${quotaPercent > 85 ? 'bg-rose-500' : 'bg-brand-500'}`} style={{ width: `${quotaPercent}%` }} /></div>
          <p className="mt-2 text-[11px] muted">{quotaPercent}% utilisé · Les requêtes sont mises en cache pour limiter la consommation.</p>
        </div>
        <div className="surface space-y-3 p-4 sm:p-5">
          <h2 className="text-sm font-extrabold">Détails techniques</h2>
          {[
            ['Clé API configurée', s?.apiKeyConfigured ? 'Oui (jamais affichée)' : 'Non — mode démo'],
            ['Dernière synchronisation', s?.lastSyncAt ? new Date(s.lastSyncAt).toLocaleString('fr-FR') : 'Jamais'],
            ['Durée', s?.lastDurationMs ? `${s.lastDurationMs} ms` : '—'],
            ['Matchs en direct', s?.lastCounts?.live ?? 0],
            ['Rencontres à venir', s?.lastCounts?.fixtures ?? 0],
            ['Résultats', s?.lastCounts?.results ?? 0],
            ['Détails enrichis', s?.lastCounts?.details ?? 0],
          ].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 text-xs last:border-0 dark:border-white/5"><span className="muted">{label}</span><span className="text-right font-bold">{value}</span></div>)}
        </div>
      </div>

      {s?.lastError && <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Dernière erreur : {s.lastError}</div>}
      {s?.mongoError && <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> MongoDB : {s.mongoError}</div>}
      <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-xs leading-relaxed text-brand-900 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-200"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> Les clés d’API et les secrets JWT ne sont jamais exposés au frontend. Ils sont lus uniquement depuis les variables d’environnement du backend. En mode démonstration, aucun score réel n’est affiché ou inventé.</div>
      {s?.lastSyncAt && <p className="flex items-center gap-2 text-[11px] muted"><CheckCircle2 className="h-4 w-4 text-brand-500" /> Actualisation automatique active toutes les {s.intervalMinutes} minutes.</p>}
    </div>
  );
}
