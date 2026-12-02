import { useState } from 'react';
import { FileClock } from 'lucide-react';
import { useApiData } from '../hooks.js';
import { formatDateTime } from '../utils.js';
import { EmptyState, ErrorState, Loading, Pagination, SectionHeader } from '../components/ui.jsx';

export default function Logs() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('all');
  const data = useApiData('/admin/logs', { page, limit: 15, action }, {});

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Sécurité" title="Journal d'activité" subtitle="Connexions, créations, modifications et suppressions enregistrées." action={
        <select className="input w-auto min-w-[180px]" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
          <option value="all">Toutes les actions</option>
          <option value="login">Connexions</option><option value="login_failed">Échecs de connexion</option>
          <option value="create">Créations</option><option value="update">Modifications</option>
          <option value="delete">Suppressions</option><option value="sync">Synchronisations</option>
        </select>
      } />
      {data.loading && <Loading />}
      {data.error && <ErrorState message={data.error} onRetry={data.reload} />}
      {!data.loading && !data.error && (
        <>
          <div className="table-wrap surface">
            <table className="table">
              <thead><tr><th className="th">Action</th><th className="th">Entité</th><th className="th">Utilisateur</th><th className="th">Date</th><th className="th">Détails</th></tr></thead>
              <tbody>
                {(data.data?.items || []).map((log) => (
                  <tr key={log.id} className="tr-hover">
                    <td className="td"><span className={`badge ${log.level === 'error' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' : log.level === 'warn' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'}`}>{log.action}</span></td>
                    <td className="td font-semibold">{log.entity || '—'}</td>
                    <td className="td muted">{log.adminName || 'Système'}</td>
                    <td className="td muted">{formatDateTime(log.createdAt)}</td>
                    <td className="td max-w-[220px] truncate text-[11px] muted">{log.details ? JSON.stringify(log.details).slice(0, 90) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.data?.items?.length && <EmptyState icon={FileClock} title="Aucune activité" description="Les actions apparaîtront ici au fur et à mesure." />}
          <Pagination meta={data.data?.meta} page={page} onPage={setPage} />
        </>
      )}
    </div>
  );
}
