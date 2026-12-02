import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, ClipboardList, Copy, Radio, Sparkles, Target, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useApiData } from '../hooks.js';
import { copyText } from '../utils.js';
import { CouponCard, MatchCard, PredictionCard, PromoBanner, TeamLogo, TrustStrip } from '../components/cards.jsx';
import { EmptyState, Loading, SectionHeader, StatCard } from '../components/ui.jsx';

function Row({ items, loading, render, emptyMessage }) {
  if (loading) return <Loading />;
  if (!items?.length) return <EmptyState title={emptyMessage || 'Aucune donnée disponible'} description="Revenez prochainement, le contenu est mis à jour régulièrement." />;
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(render)}</div>;
}

export default function Home() {
  const { config, toast } = useApp();
  const live = useApiData('/matches/live', { limit: 3 }, { autoRefresh: true });
  const upcoming = useApiData('/matches/upcoming', { limit: 3 }, { autoRefresh: true });
  const predictions = useApiData('/predictions', { limit: 3 });
  const coupons = useApiData('/coupons', { limit: 3 });
  const competitions = useApiData('/competitions', { popular: 'true', limit: 6 });
  const stats = useApiData('/stats/overview');
  const vip = useApiData('/predictions', { category: 'vip', limit: 3 });
  const s = stats.data?.stats?.predictions;

  return (
    <div className="space-y-12">
      <section className="hero-grid relative overflow-hidden rounded-3xl border border-brand-200/60 p-5 dark:border-white/10 sm:p-10">
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="badge bg-brand-600 text-white"><Sparkles className="h-3 w-3" /> Pronostics sportifs</span>
              <span className="badge bg-white/70 text-slate-600 dark:bg-white/10 dark:text-slate-300">Analyse · Données · Transparence</span>
            </div>
            <h1 className="text-3xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">
              {config?.heroTitle || 'Le pronostic, élevé au rang de discipline.'}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed muted sm:text-base">
              {config?.heroSubtitle || 'Retrouvez chaque jour les pronostics et coupons de la rédaction, avec analyses, cotes et historique de résultats.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/pronostics" className="btn-primary"><Target className="h-4 w-4" /> Voir les pronostics</Link>
              <Link to="/live" className="btn-outline"><Radio className="h-4 w-4" /> Matchs en direct</Link>
              {config?.promotion && (
                <button className="btn-outline" onClick={async () => {
                  const ok = await copyText(config.promotion.code);
                  toast(ok ? 'Code promo copié !' : 'Copie impossible sur cet appareil.', ok ? 'success' : 'error');
                }}><Copy className="h-4 w-4" /> Code {config.promotion.code}</button>
              )}
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold muted">
              <span>✓ Sans inscription</span><span>✓ Résultats archivés</span><span>✓ Mobile first</span>
            </div>
          </div>
          <div className="relative">
            <div className="surface p-4 shadow-glow sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-black"><Radio className="h-4 w-4 text-rose-500" /> En direct maintenant</p>
                <Link to="/live" className="text-[11px] font-bold text-brand-600 dark:text-brand-400">Tout voir</Link>
              </div>
              {live.loading ? <Loading label="Actualisation..." /> : live.data?.items?.length ? (
                <div className="space-y-2.5">{live.data.items.map((m) => (
                  <Link key={m.id} to={`/match/${m.id}`} className="surface-2 flex items-center gap-3 p-3 transition hover:bg-brand-50 dark:hover:bg-brand-500/10">
                    <TeamLogo src={m.homeTeam?.logo} name={m.homeTeam?.name} className="h-8 w-8" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold">{m.homeTeam?.name}</p>
                      <p className="truncate text-xs font-bold">{m.awayTeam?.name}</p>
                    </div>
                    <div className="text-right text-sm font-black tabular-nums">
                      <p className="text-rose-500">{m.score?.home ?? '-'} : {m.score?.away ?? '-'}</p>
                      <p className="text-[10px] font-semibold muted">{m.minute ? `${m.minute}'` : m.status}</p>
                    </div>
                    <TeamLogo src={m.awayTeam?.logo} name={m.awayTeam?.name} className="h-8 w-8" />
                  </Link>
                ))}</div>
              ) : <p className="py-6 text-center text-xs muted">Aucun match en direct pour le moment.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatCard label="Pronostics publiés" value={s?.total ?? '—'} icon={Target} hint="Toutes catégories" />
        <StatCard label="Taux de réussite" value={s ? `${s.winRate}%` : '—'} icon={Trophy} hint="Sur les pronostics réglés" />
        <StatCard label="Rentabilité" value={s ? `${s.roi > 0 ? '+' : ''}${s.roi}%` : '—'} icon={BarChart3} tone="violet" hint="ROI par mise unitaire" />
        <StatCard label="Coupons publiés" value={stats.data?.stats?.coupons?.total ?? '—'} icon={ClipboardList} tone="sky" />
      </section>

      {config?.promotion && <PromoBanner promotion={config.promotion} />}

      <section>
        <SectionHeader eyebrow="En temps réel" title="Matchs en direct" subtitle="Scores actualisés automatiquement selon la fréquence configurée." action={<Link to="/live" className="btn-outline btn-sm">Tous les matchs <ArrowRight className="h-3.5 w-3.5" /></Link>} />
        <Row items={live.data?.items} loading={live.loading} render={(m) => <MatchCard key={m.id} match={m} />} emptyMessage="Aucun match en direct" />
      </section>

      <section>
        <SectionHeader eyebrow="Programme" title="Prochains matchs" action={<Link to="/matchs" className="btn-outline btn-sm">Calendrier complet <ArrowRight className="h-3.5 w-3.5" /></Link>} />
        <Row items={upcoming.data?.items} loading={upcoming.loading} render={(m) => <MatchCard key={m.id} match={m} />} />
      </section>

      <section>
        <SectionHeader eyebrow="Analyse" title="Derniers pronostics" action={<Link to="/pronostics" className="btn-outline btn-sm">Tous les pronostics <ArrowRight className="h-3.5 w-3.5" /></Link>} />
        <Row items={predictions.data?.items} loading={predictions.loading} render={(p) => <PredictionCard key={p.id} prediction={p} />} />
      </section>

      {config?.vipEnabled && (
        <section className="relative overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 dark:border-violet-500/20 dark:from-violet-950/30 dark:to-ink-900 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-violet-400/10 blur-3xl" />
          <SectionHeader eyebrow="Espace réservé" title="Pronostics VIP" subtitle="Analyses approfondies et sélections à forte valeur, publiées par la rédaction." action={<Link to="/pronostics?category=vip" className="btn-outline btn-sm">Voir les VIP <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(vip.data?.items || []).map((p) => <PredictionCard key={p.id} prediction={p} />)}
            {!vip.loading && !vip.data?.items?.length && <div className="sm:col-span-3 rounded-xl border border-dashed border-violet-300 p-5 text-center text-sm muted dark:border-violet-500/20">Aucun pronostic VIP publié actuellement.</div>}
          </div>
        </section>
      )}

      <section>
        <SectionHeader eyebrow="Combinés" title="Meilleurs coupons" action={<Link to="/coupons" className="btn-outline btn-sm">Tous les coupons <ArrowRight className="h-3.5 w-3.5" /></Link>} />
        <Row items={coupons.data?.items} loading={coupons.loading} render={(c) => <CouponCard key={c.id} coupon={c} />} />
      </section>

      <section>
        <SectionHeader eyebrow="Compétitions" title="Championnats populaires" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {(competitions.data?.items || []).map((c) => (
            <Link key={c.id} to={`/matchs?competition=${encodeURIComponent(c.name)}`} className="surface flex flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-0.5 hover:border-brand-400">
              {c.logo ? <img src={c.logo} alt="" className="h-10 w-10 object-contain" /> : <Trophy className="h-8 w-8 text-brand-500" />}
              <span className="text-xs font-bold leading-tight">{c.name}</span>
              <span className="text-[10px] muted">{c.country}</span>
            </Link>
          ))}
          {competitions.loading && <Loading />}
        </div>
      </section>

      <section className="surface p-5 sm:p-7">
        <SectionHeader eyebrow="Historique" title="Performance des pronostics" subtitle="Taux de réussite mensuel calculé à partir des pronostics réglés en base." action={<Link to="/statistiques" className="btn-outline btn-sm"><BarChart3 className="h-3.5 w-3.5" /> Statistiques détaillées</Link>} />
        {s?.byMonth?.length ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {s.byMonth.slice(-3).reverse().map((m) => (
              <div key={m.key} className="surface-2 p-4">
                <p className="text-xs font-bold muted">{m.key}</p>
                <p className="mt-1 text-2xl font-black text-brand-600 dark:text-brand-400">{m.winRate}%</p>
                <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-white/10"><div className="h-full rounded-full bg-brand-500" style={{ width: `${m.winRate}%` }} /></div>
                <p className="mt-2 text-[11px] muted">{m.won} gagnés · {m.lost} perdus</p>
              </div>
            ))}
          </div>
        ) : <p className="text-sm muted">Historique insuffisant pour afficher une performance.</p>}
      </section>

      <TrustStrip />
      <p className="text-center text-xs leading-relaxed muted">
        Les cotes affichées sont indicatives. {config?.responsibleGaming || 'Réservé aux majeurs. Ne misez jamais plus que ce que vous pouvez vous permettre de perdre.'}
      </p>
    </div>
  );
}
