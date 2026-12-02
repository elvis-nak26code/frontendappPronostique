import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ChevronRight, Clock3, Copy, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { categoryMeta, copyText, cx, formatOdds, formatTime, initials, isLiveStatus, relativeDay, statusMeta } from '../utils.js';
import { Badge } from './ui.jsx';

export function TeamLogo({ src, name, className = 'h-9 w-9' }) {
  const [broken, setBroken] = useState(false);
  return src && !broken ? (
    <img src={src} alt={name || ''} onError={() => setBroken(true)} className={cx('shrink-0 rounded-xl object-contain', className)} loading="lazy" />
  ) : (
    <span className={cx('flex shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-black text-slate-500 dark:bg-white/10 dark:text-slate-300', className)}>{initials(name)}</span>
  );
}

export function StatusBadge({ status, minute }) {
  const meta = statusMeta(status);
  return (
    <Badge className={cx(meta.cls, isLiveStatus(status) && 'animate-pulse-dot')}>
      {isLiveStatus(status) && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />}
      {minute && isLiveStatus(status) ? `${minute}'` : meta.label}
    </Badge>
  );
}

export function MatchCard({ match, compact = false }) {
  if (!match) return null;
  const live = isLiveStatus(match.status);
  const hasScore = match.score?.home !== null && match.score?.away !== null && match.score?.home !== undefined;
  return (
    <Link to={`/match/${match.id}`} className="surface group block p-3.5 transition-all hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-glow sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {match.competitionLogo && <img src={match.competitionLogo} alt="" className="h-5 w-5 shrink-0 object-contain" />}
          <span className="truncate text-[11px] font-bold uppercase tracking-wide muted">{match.competition || match.sport || 'Match'}</span>
        </div>
        <StatusBadge status={match.status} minute={match.minute} />
      </div>
      <div className="space-y-2">
        {[['homeTeam', match.homeTeam], ['awayTeam', match.awayTeam]].map(([side, team]) => (
          <div key={side} className="flex items-center gap-2.5">
            <TeamLogo src={team?.logo} name={team?.name} className={compact ? 'h-7 w-7' : 'h-9 w-9'} />
            <span className={cx('min-w-0 flex-1 truncate font-semibold', compact ? 'text-sm' : 'text-sm sm:text-base')}>{team?.name || 'À définir'}</span>
            {hasScore && <span className={cx('text-base font-black tabular-nums', live && 'text-rose-500')}>{side === 'homeTeam' ? match.score.home : match.score.away}</span>}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] muted dark:border-white/5">
        <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> {relativeDay(match.kickoff)} · {formatTime(match.kickoff)}</span>
        <span className="inline-flex items-center gap-0.5 font-semibold text-brand-600 dark:text-brand-400">Détails <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
      </div>
    </Link>
  );
}

export function PredictionCard({ prediction, compact = false }) {
  const cat = categoryMeta(prediction.category);
  const status = statusMeta(prediction.status);
  return (
    <Link to={`/pronostics/${prediction.id}`} className="surface group block p-4 transition-all hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-glow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className={cat.cls}>{prediction.category === 'vip' && <Sparkles className="h-3 w-3" />}{cat.label}</Badge>
          <span className="text-[11px] font-medium muted">{prediction.competition}</span>
        </div>
        <Badge className={status.cls}>{status.label}</Badge>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <TeamLogo src={prediction.homeLogo} name={prediction.homeTeam} className="h-7 w-7" />
        <span className="min-w-0 flex-1 truncate text-sm font-bold">{prediction.homeTeam} <span className="muted">—</span> {prediction.awayTeam}</span>
        <TeamLogo src={prediction.awayLogo} name={prediction.awayTeam} className="h-7 w-7" />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-white/[0.04]">
        <div className="min-w-0">
          <p className="truncate text-xs muted">{prediction.betType}</p>
          <p className="truncate text-sm font-extrabold">{prediction.selection}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-wide muted">Cote</p>
          <p className="text-lg font-black text-brand-600 dark:text-brand-400">{formatOdds(prediction.odds)}</p>
        </div>
      </div>
      {!compact && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold muted">
            <span>Confiance</span><span>{prediction.confidence}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-lime-400" style={{ width: `${Math.min(100, Math.max(0, prediction.confidence || 0))}%` }} />
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center justify-between text-[11px] muted">
        <span>{relativeDay(prediction.publishedAt || prediction.matchDate)} · {formatTime(prediction.matchDate)}</span>
        <ArrowUpRight className="h-4 w-4 transition group-hover:text-brand-500" />
      </div>
    </Link>
  );
}

export function CouponCard({ coupon }) {
  const { toast } = useApp();
  const cat = categoryMeta(coupon.category);
  const status = statusMeta(coupon.status);
  return (
    <div className="surface flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-glow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Badge className={cat.cls}>{cat.label}</Badge>
          <Badge className={status.cls}>{status.label}</Badge>
        </div>
        <span className="text-[11px] muted">{coupon.selections?.length || 0} sélections</span>
      </div>
      <Link to={`/coupons/${coupon.id}`} className="mt-3 text-base font-extrabold leading-tight hover:text-brand-600 dark:hover:text-brand-400">{coupon.title}</Link>
      {coupon.description && <p className="mt-1.5 line-clamp-2 text-xs muted">{coupon.description}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(coupon.selections || []).slice(0, 3).map((s, i) => (
          <span key={s._id || i} className="rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-medium dark:bg-white/[0.05]">
            {s.homeTeam} / {s.awayTeam} <b className="text-brand-600 dark:text-brand-400">{formatOdds(s.odds)}</b>
          </span>
        ))}
        {(coupon.selections?.length || 0) > 3 && <span className="rounded-lg bg-slate-50 px-2 py-1 text-[11px] dark:bg-white/[0.05]">+{coupon.selections.length - 3}</span>}
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
        <div>
          <p className="text-[10px] uppercase tracking-wide muted">Cote totale</p>
          <p className="text-2xl font-black text-brand-600 dark:text-brand-400">{formatOdds(coupon.totalOdds)}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline btn-sm" onClick={async () => {
            const ok = await copyText(coupon.code);
            toast(ok ? 'Code du coupon copié.' : 'Copie impossible sur cet appareil.', ok ? 'success' : 'error');
          }}><Copy className="h-3.5 w-3.5" /> {coupon.code}</button>
          <Link to={`/coupons/${coupon.id}`} className="btn-primary btn-sm"><ChevronRight className="h-3.5 w-3.5" /> Voir</Link>
        </div>
      </div>
    </div>
  );
}

export function PromoBanner({ promotion, compact = false }) {
  const { toast } = useApp();
  if (!promotion) return null;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-brand-500/30 bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-5 text-white shadow-glow sm:p-7">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-lime-400/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="bg-white/15 text-white"><Sparkles className="h-3 w-3" /> Offre partenaire</Badge>
            <span className="text-xs text-white/70">{promotion.bookmaker}</span>
          </div>
          <h2 className="text-xl font-black leading-tight sm:text-2xl">{promotion.label}</h2>
          {!compact && <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">{promotion.text || 'Utilisez ce code lors de votre inscription chez notre partenaire.'}</p>}
          <p className="mt-1 text-[11px] text-white/55">Partenaire commercial · Lien externe · Réservé aux majeurs</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          <button className="btn bg-white text-brand-800 hover:bg-brand-50" onClick={async () => {
            const ok = await copyText(promotion.code);
            toast(ok ? 'Code promo copié !' : 'Copie impossible sur cet appareil.', ok ? 'success' : 'error');
          }}><Copy className="h-4 w-4" /> COPIER LE CODE <span className="rounded-md bg-brand-100 px-2 py-0.5 font-black tracking-wider text-brand-800">{promotion.code}</span></button>
          <a className="btn bg-lime-400 text-ink-950 hover:bg-lime-300" href={promotion.link} target="_blank" rel="noopener noreferrer">CRÉER MON COMPTE <ArrowUpRight className="h-4 w-4" /></a>
        </div>
      </div>
    </div>
  );
}

export function TrustStrip() {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {[
        [ShieldCheck, 'Analyse transparente', 'Méthode et cotes affichées'],
        [TrendingUp, 'Historique vérifiable', 'Résultats archivés'],
        [Clock3, 'Mises à jour régulières', 'Scores actualisés'],
        [Check, 'Accès libre', 'Aucun compte requis'],
      ].map(([Icon, title, sub]) => (
        <div key={title} className="surface flex items-center gap-3 p-3 sm:p-4">
          <Icon className="h-5 w-5 shrink-0 text-brand-500" />
          <div className="min-w-0"><p className="truncate text-xs font-bold">{title}</p><p className="truncate text-[11px] muted">{sub}</p></div>
        </div>
      ))}
    </div>
  );
}
