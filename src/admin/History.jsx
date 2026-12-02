import { useState } from 'react';
import { BarChart3, ClipboardList, Target } from 'lucide-react';
import { useApiData } from '../hooks.js';
import { cx, formatDate, formatOdds, statusMeta } from '../utils.js';
import { Badge, EmptyState, ErrorState, Loading, Pagination, SectionHeader } from '../components/ui.jsx';

export default function History() {
  const [type, setType] = useState('predictions');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const data = useApiData('/admin/history', { type, status, page, limit: 12 }, {});
  const stats = useApiData('/admin/stats', {}, {});
  const s = stats.data?.stats?.[type === 'coupons' ? 'coupons' : 'predictions'];

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Archives" title="Historique des résultats" subtitle="Pronostics et coupons réglés, avec cotes et statuts." />
      <div className="flex flex-wrap gap-1.5">
        <button className={cx('chip', type === 'predictions' && 'chip-active')} onClick={() => { setType('predictions'); setPage(1); }}><Target className="h-3.5 w-3.5" /> Pronostics</button>
        <button className={cx('chip', type === 'coupons' && 'chip-active')} onClick={() => { setType('coupons'); setPage(1); }}><ClipboardList className="h-3.5 w-3.5" /> Coupons</button>
        <select className="input ml-auto w-auto min-w-[150px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">Tous les statuts</option><option value="won">Gagnés</option><option value="lost">Perdus</option><option value="cancelled">Annulés</option>
        </select>
      </div>
      <div className="surface flex flex-wrap gap-x-8 gap-y-2 p-4 text-xs">
        <span><span className="muted">Réglés :</span> <b>{s?.settled ?? '—'}</b></span>
        <span><span className="muted">Gagnés :</span> <b className="text-brand-600">{s?.won ?? '—'}</b></span>
        <span><span className="muted">Perdus :</span> <b className="text-rose-500">{s?.lost ?? '—'}</b></span>
        <span><span className="muted">Réussite :</span> <b>{s ? `${s.winRate}%` : '—'}</b></span>
        <span><span className="muted">ROI :</span> <b>{s ? `${s.roi}%` : '—'}</b></span>
      </div>

      {data.loading && <Loading />}
      {data.error && <ErrorState message={data.error} onRetry={data.reload} />}
      {!data.loading && !data.error && (
        <>
          <div className="space-y-2.5">
            {(data.data?.items || []).map((item) => {
              const statusMetaItem = statusMeta(item.status);
              return (
                <div key={item.id} className="surface flex flex-wrap items-center gap-3 p-3.5 sm:p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">{type === 'coupons' ? item.title : `${item.homeTeam} — ${item.awayTeam}`}</p>
                    <p className="truncate text-[11px] muted">{type === 'coupons' ? `${item.code} · ${item.selections?.length || 0} sélections` : `${item.competition} · ${item.betType} · ${item.selection}`}</p>
                  </div>
                  <div className="text-right"><p className="text-[10px] muted">Cote</p><p className="text-sm font-black text-brand-600 dark:text-brand-400">{formatOdds(type === 'coupons' ? item.totalOdds : item.odds)}</p></div>
                  <Badge className={statusMetaItem.cls}>{statusMetaItem.label}</Badge>
                  <span className="w-20 text-right text-[11px] muted">{formatDate(item.publishedAt || item.createdAt)}</span>
                </div>
              );
            })}
            {!data.data?.items?.length && <EmptyState title="Aucun résultat" description="Aucun élément réglé ne correspond à ce filtre." />}
          </div>
          <Pagination meta={data.data?.meta} page={page} onPage={setPage} />
        </>
      )}
      <p className="flex items-center gap-2 text-[11px] muted"><BarChart3 className="h-3.5 w-3.5" /> Le taux de réussite et le ROI sont calculés séparément à partir des données enregistrées.</p>
    </div>
  );
}
