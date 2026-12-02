import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, ClipboardList, Info, Target, TrendingUp } from 'lucide-react';
import { useApiData } from '../hooks.js';
import { cx } from '../utils.js';
import { EmptyState, ErrorState, Loading, SectionHeader, StatCard } from '../components/ui.jsx';

const COLORS = ['#10b981', '#f43f5e', '#94a3b8', '#f59e0b', '#6366f1'];

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="surface p-4 sm:p-5">
      <h3 className="text-sm font-extrabold">{title}</h3>
      {subtitle && <p className="mt-1 text-[11px] muted">{subtitle}</p>}
      <div className="mt-4 h-[240px] w-full">{children}</div>
    </div>
  );
}

export default function Statistics() {
  const [tab, setTab] = useState('predictions');
  const { data, loading, error, reload } = useApiData('/stats/overview', {}, {});
  if (loading) return <Loading label="Calcul des statistiques..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const stats = data?.stats;
  if (!stats) return <EmptyState title="Statistiques indisponibles" />;
  const current = stats[tab];
  const distribution = [
    { name: 'Gagnés', value: current.won },
    { name: 'Perdus', value: current.lost },
    { name: 'Annulés', value: current.cancelled },
    { name: 'En attente', value: current.pending },
  ].filter((d) => d.value > 0);
  const monthly = current.byMonth.map((r) => ({ ...r, mois: r.key.slice(5) + '/' + r.key.slice(2, 4) }));
  const hasData = current.total > 0;

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Performance" title="Statistiques" subtitle="Tous les chiffres sont calculés à partir des données enregistrées dans la base." />
      {data?.demoMode && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          Mode démonstration : ces statistiques proviennent de données fictives et ne reflètent aucune performance réelle.
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        <button className={cx('chip', tab === 'predictions' && 'chip-active')} onClick={() => setTab('predictions')}><Target className="h-3.5 w-3.5" /> Pronostics</button>
        <button className={cx('chip', tab === 'coupons' && 'chip-active')} onClick={() => setTab('coupons')}><ClipboardList className="h-3.5 w-3.5" /> Coupons</button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard label="Total publié" value={current.total} icon={BarChart3} />
        <StatCard label="Gagnés" value={current.won} icon={Target} />
        <StatCard label="Perdus" value={current.lost} icon={TrendingUp} tone="rose" />
        <StatCard label="Annulés" value={current.cancelled} icon={Info} tone="amber" />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <StatCard label="Taux de réussite" value={`${current.winRate}%`} icon={Target} hint="Gagnés / (gagnés + perdus)" />
        <StatCard label="Rentabilité (ROI)" value={`${current.roi > 0 ? '+' : ''}${current.roi}%`} icon={TrendingUp} tone="violet" hint="Gain net moyen par mise unitaire" />
        <StatCard label="Résultat net" value={`${current.profitUnits > 0 ? '+' : ''}${current.profitUnits} u`} icon={BarChart3} tone="sky" hint="1 unité = 1 mise" />
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
        <b>Différence entre réussite et rentabilité :</b> le taux de réussite compte uniquement la proportion de pronostics gagnants. La rentabilité (ROI) tient compte des cotes : un pronostic gagnant à cote élevée rapporte davantage qu’un pronostic gagnant à faible cote. Les paris annulés, reportés et en attente sont exclus des deux calculs.
      </div>

      {!hasData ? <EmptyState title="Pas encore de résultats réglés" description="Les graphiques apparaîtront dès que des pronostics ou coupons auront un résultat." /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Répartition des résultats" subtitle="Tous les statuts confondus">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} label={{ fontSize: 11 }}>
                  {distribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [v, 'Éléments']} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Performance par mois" subtitle="Gagnés et perdus, mois par mois">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="mois" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="won" name="Gagnés" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" name="Perdus" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Performance par semaine" subtitle="8 dernières semaines">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={current.byWeek.map((r) => ({ ...r, semaine: r.key.slice(5) }))} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="semaine" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="won" name="Gagnés" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" name="Perdus" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Par championnat" subtitle="Volume de pronostics réglés">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={current.byCompetition.slice(0, 6)} layout="vertical" margin={{ top: 5, right: 12, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="key" width={95} tick={{ fontSize: 10 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="won" name="Gagnés" fill="#10b981" stackId="a" />
                <Bar dataKey="lost" name="Perdus" fill="#f43f5e" stackId="a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Par type de pari" subtitle="Répartition des sélections">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={current.byBetType.slice(0, 6)} layout="vertical" margin={{ top: 5, right: 12, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="key" width={95} tick={{ fontSize: 10 }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="total" name="Paris" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Taux de réussite mensuel" subtitle="Évolution (%)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="mois" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Réussite']} />
                <Bar dataKey="winRate" name="Réussite %" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
      <p className="text-center text-[11px] muted">Dernier calcul : {new Date(stats.generatedAt).toLocaleString('fr-FR')}</p>
    </div>
  );
}
