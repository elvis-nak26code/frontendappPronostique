import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, ClipboardList, Clock3, Plus, Tag, TrendingUp, Trophy, XCircle } from 'lucide-react';
import { useApiData } from '../hooks.js';
import { formatDateTime } from '../utils.js';
import { ErrorState, Loading, SectionHeader, StatCard } from '../components/ui.jsx';

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApiData('/admin/dashboard', {}, {});
  if (loading) return <Loading label="Chargement du tableau de bord..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const d = data?.dashboard;
  if (!d) return <ErrorState message="Données indisponibles" onRetry={reload} />;
  const t = d.totals;

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Vue d'ensemble" title="Dashboard" subtitle="Indicateurs calculés en temps réel à partir de la base de données." action={<Link to="/admin/pronostics" className="btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> Nouveau pronostic</Link>} />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard label="Pronostics" value={t.predictions} icon={Activity} />
        <StatCard label="En attente" value={t.pending} icon={Clock3} tone="amber" />
        <StatCard label="Gagnés" value={t.won} icon={Trophy} />
        <StatCard label="Perdus" value={t.lost} icon={XCircle} tone="rose" />
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard label="Coupons actifs" value={t.activeCoupons} icon={ClipboardList} tone="sky" />
        <StatCard label="Promotions actives" value={t.promotions} icon={Tag} tone="violet" />
        <StatCard label="Taux de réussite" value={`${t.winRate}%`} icon={Trophy} hint="Paris réglés uniquement" />
        <StatCard label="Rentabilité" value={`${t.roi > 0 ? '+' : ''}${t.roi}%`} icon={TrendingUp} tone="violet" hint="ROI, distinct du taux de réussite" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface p-4 sm:p-5">
          <h2 className="text-sm font-extrabold">Performance des 6 derniers mois</h2>
          <p className="mt-1 text-[11px] muted">Résultats réglés des pronostics</p>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.performance.map((r) => ({ ...r, mois: r.key.slice(5) }))} margin={{ left: -25, right: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="mois" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="won" name="Gagnés" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" name="Perdus" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="surface p-4 sm:p-5">
          <h2 className="text-sm font-extrabold">Dernières activités</h2>
          <div className="mt-4 space-y-2">
            {(d.recentActivity || []).map((log) => (
              <div key={log.id} className="surface-2 flex items-start gap-2.5 p-3">
                <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${log.level === 'error' ? 'bg-rose-500' : log.level === 'warn' ? 'bg-amber-500' : 'bg-brand-500'}`} />
                <div className="min-w-0"><p className="truncate text-xs font-bold">{log.action} · {log.entity}</p><p className="truncate text-[11px] muted">{log.adminName} · {formatDateTime(log.createdAt)}</p></div>
              </div>
            ))}
            {!d.recentActivity?.length && <p className="py-8 text-center text-xs muted">Aucune activité enregistrée.</p>}
          </div>
          <Link to="/admin/journal" className="btn-ghost btn-sm mt-3 w-full">Voir tout le journal</Link>
        </div>
      </div>
    </div>
  );
}
