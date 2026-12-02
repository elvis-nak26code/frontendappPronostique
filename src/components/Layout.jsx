import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, BarChart3, CalendarDays, ChevronDown, CircleHelp, ClipboardList, FileText,
  Home, Info, LayoutDashboard, Mail, Menu, Moon, Radio, Search, ShieldCheck, Sun, Trophy, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { get } from '../api/client.js';
import { cx, formatOdds, relativeDay } from '../utils.js';
import { Modal, Toasts } from './ui.jsx';

const NAV = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/live', label: 'Live', icon: Radio },
  { to: '/matchs', label: 'À venir', icon: CalendarDays },
  { to: '/resultats', label: 'Résultats', icon: Trophy },
  { to: '/pronostics', label: 'Pronostics', icon: Activity },
  { to: '/coupons', label: 'Coupons', icon: ClipboardList },
  { to: '/statistiques', label: 'Statistiques', icon: BarChart3 },
  { to: '/a-propos', label: 'À propos', icon: Info },
  { to: '/contact', label: 'Contact', icon: Mail },
];

function Logo({ size = 'md' }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="ELITE PRONOS — accueil">
      <span className={cx('flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 font-black text-white shadow-glow', size === 'sm' ? 'h-8 w-8 text-sm' : 'h-10 w-10 text-lg')}>E</span>
      <span className={cx('font-black tracking-tight', size === 'sm' ? 'text-base' : 'text-lg sm:text-xl')}>ELITE<span className="text-brand-600 dark:text-brand-400">PRONOS</span></span>
    </Link>
  );
}

function ThemeButton({ className = '' }) {
  const { theme, toggleTheme } = useApp();
  return (
    <button onClick={toggleTheme} className={cx('btn-ghost !min-h-[40px] !px-2.5', className)} title={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'} aria-label="Changer de thème">
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    if (query.trim().length < 2) { setResults(null); return undefined; }
    setLoading(true);
    const timer = setTimeout(() => {
      Promise.all([
        get('/matches', { team: query, limit: 4 }),
        get('/predictions', { team: query, limit: 4 }),
      ]).then(([m, p]) => setResults({ matches: m.items, predictions: p.items }))
        .catch(() => setResults({ matches: [], predictions: [] }))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query, open]);

  useEffect(() => { if (!open) { setQuery(''); setResults(null); } }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Rechercher une équipe ou un pronostic" size="lg">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input autoFocus className="input pl-10" placeholder="Ex. Rangers, Ligue Élite, Over 2.5..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="mt-4 max-h-[55vh] space-y-4 overflow-y-auto">
        {loading && <p className="py-4 text-center text-sm muted">Recherche...</p>}
        {!loading && results && !results.matches.length && !results.predictions.length && <p className="py-4 text-center text-sm muted">Aucun résultat pour « {query} ».</p>}
        {results?.matches?.length > 0 && (
          <div>
            <p className="eyebrow mb-2">Matches</p>
            {results.matches.map((m) => (
              <button key={m.id} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/5" onClick={() => { onClose(); navigate(`/match/${m.id}`); }}>
                <span className="truncate text-sm font-semibold">{m.homeTeam?.name} — {m.awayTeam?.name}</span>
                <span className="shrink-0 text-[11px] muted">{relativeDay(m.kickoff)}</span>
              </button>
            ))}
          </div>
        )}
        {results?.predictions?.length > 0 && (
          <div>
            <p className="eyebrow mb-2">Pronostics</p>
            {results.predictions.map((p) => (
              <button key={p.id} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/5" onClick={() => { onClose(); navigate(`/pronostics/${p.id}`); }}>
                <span className="truncate text-sm font-semibold">{p.homeTeam} — {p.awayTeam} · {p.selection}</span>
                <span className="shrink-0 text-xs font-bold text-brand-600">{formatOdds(p.odds)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function PublicLayout() {
  const { config, isAdmin } = useApp();
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => { setMenu(false); window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <div className="min-h-dvh pb-[76px] md:pb-0">
      {config?.demoMode && (
        <div className="bg-amber-400 px-3 py-1.5 text-center text-[11px] font-semibold text-amber-950">
          MODE DÉMONSTRATION · Données fictives et stockage temporaire · Aucune donnée sportive réelle n’est affichée
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/85">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-0.5 lg:flex">
            {NAV.slice(0, 7).map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx('rounded-lg px-2.5 py-2 text-[13px] font-semibold transition xl:px-3',
                isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5')}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <button className="btn-ghost !min-h-[40px] !px-2.5" onClick={() => setSearch(true)} aria-label="Rechercher"><Search className="h-5 w-5" /></button>
            <ThemeButton />
            {isAdmin && <Link to="/admin" className="btn-primary btn-sm hidden sm:inline-flex"><LayoutDashboard className="h-3.5 w-3.5" /> Administration</Link>}
          </div>
        </div>
      </header>

      <main className="container-page py-6 sm:py-9"><Outlet /></main>

      <footer className="mt-10 border-t border-slate-200 bg-white py-10 dark:border-white/10 dark:bg-ink-900">
        <div className="container-page">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <Logo />
              <p className="mt-3 max-w-xs text-sm leading-relaxed muted">Plateforme de publication de pronostics et de coupons sportifs. Consultation libre, sans compte.</p>
              <p className="mt-3 text-[11px] font-semibold text-rose-600 dark:text-rose-400">Réservé aux personnes majeures · Jeu responsable</p>
            </div>
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-wider">Navigation</p>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
                {NAV.map((item) => <Link key={item.to} to={item.to} className="text-sm muted hover:text-brand-600 dark:hover:text-brand-400">{item.label}</Link>)}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-wider">Informations</p>
              <div className="grid gap-2">
                <Link to="/mentions-legales" className="text-sm muted hover:text-brand-600">Mentions légales</Link>
                <Link to="/a-propos#responsable" className="text-sm muted hover:text-brand-600">Jeu responsable</Link>
                <Link to="/contact" className="text-sm muted hover:text-brand-600">Nous contacter</Link>
                {isAdmin && <Link to="/admin" className="text-sm muted hover:text-brand-600">Espace administration</Link>}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-wider">Avertissement</p>
              <p className="text-sm leading-relaxed muted">ELITE PRONOS ne gère ni dépôts, ni retraits, ni mises d’argent. Aucun pronostic ne garantit un gain. Les liens partenaires sont clairement identifiés.</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400"><ShieldCheck className="h-4 w-4" /> Données transparentes</div>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-[11px] muted dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} ELITE PRONOS. Tous droits réservés.</span>
            <span>{config?.demoMode ? 'Mode démonstration : statistiques basées sur des données fictives.' : `Source : ${config?.provider?.active || 'API sportive'} · Actualisation ${config?.sync?.intervalMinutes || 2} min`}</span>
          </div>
        </div>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/95 md:hidden" aria-label="Navigation mobile">
        <div className="grid h-[68px] grid-cols-5 items-center">
          {[
            { to: '/', label: 'Accueil', icon: Home, end: true },
            { to: '/live', label: 'Live', icon: Radio },
            { to: '/pronostics', label: 'Pronostics', icon: Activity },
            { to: '/coupons', label: 'Coupons', icon: ClipboardList },
          ].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx('flex h-full flex-col items-center justify-center gap-1 text-[10px] font-bold', isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400')}>
              <item.icon className="h-5 w-5" />{item.label}
            </NavLink>
          ))}
          <button className="flex h-full flex-col items-center justify-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400" onClick={() => setMenu(true)}><Menu className="h-5 w-5" />Menu</button>
        </div>
      </nav>

      <Modal open={menu} onClose={() => setMenu(false)} title="Tout ELITE PRONOS" size="sm">
        <div className="grid grid-cols-2 gap-2">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx('flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-slate-50 dark:bg-white/5')}>
              <item.icon className="h-4 w-4" />{item.label}
            </NavLink>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <span className="flex items-center gap-2 text-sm font-semibold"><CircleHelp className="h-4 w-4" /> Apparence</span>
          <ThemeButton />
        </div>
        {isAdmin && <Link to="/admin" className="btn-primary mt-3 w-full"><LayoutDashboard className="h-4 w-4" /> Espace administration</Link>}
      </Modal>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <Toasts />
    </div>
  );
}
