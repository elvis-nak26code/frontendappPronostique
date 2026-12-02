import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, BarChart3, CalendarDays, ClipboardList, FileClock, KeyRound, LayoutDashboard,
  LogOut, Menu, Moon, Radio, Settings, Shield, Sun, Tag, Trophy, Users, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { cx } from '../utils.js';
import { Toasts } from '../components/ui.jsx';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pronostics', label: 'Pronostics', icon: Activity },
  { to: '/admin/coupons', label: 'Coupons', icon: ClipboardList },
  { to: '/admin/resultats', label: 'Historique résultats', icon: Trophy },
  { to: '/admin/promotions', label: 'Promotions', icon: Tag },
  { to: '/admin/championnats', label: 'Championnats', icon: CalendarDays },
  { to: '/admin/sports', label: 'Sports', icon: Radio },
  { to: '/admin/parametres', label: 'Paramètres généraux', icon: Settings },
  { to: '/admin/api', label: 'Configuration API', icon: KeyRound },
  { to: '/admin/administrateurs', label: 'Administrateurs', icon: Users },
  { to: '/admin/journal', label: "Journal d'activité", icon: FileClock },
];

export default function AdminLayout() {
  const { admin, isAdmin, logout, theme, toggleTheme, config } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onUnauthorized = () => { logout(); navigate('/admin/login', { replace: true }); };
    window.addEventListener('ep:unauthorized', onUnauthorized);
    return () => window.removeEventListener('ep:unauthorized', onUnauthorized);
  }, [logout, navigate]);

  if (!admin || !isAdmin) return <NavigateLogin />;

  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-ink-950">
      <div className="flex min-h-dvh">
        <aside className={cx('fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-white/10 dark:bg-ink-900 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full')}>
          <div className="flex h-16 items-center justify-between px-5">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 font-black text-white">E</span>
              <span className="text-sm font-black tracking-tight">ELITE<span className="text-brand-600 dark:text-brand-400">PRONOS</span> <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-500 dark:bg-white/10">Admin</span></span>
            </Link>
            <button className="btn-ghost !min-h-[36px] !p-1.5 lg:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
            {LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cx('flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition',
                isActive ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5')}>
                <item.icon className="h-4 w-4 shrink-0" />{item.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-2 border-t border-slate-200 p-3 dark:border-white/10">
            <Link to="/" className="btn-outline btn-sm w-full justify-start"><LayoutDashboard className="h-3.5 w-3.5" /> Voir le site public</Link>
            <button className="btn-ghost btn-sm w-full justify-start" onClick={() => { logout(); navigate('/admin/login'); }}><LogOut className="h-3.5 w-3.5" /> Déconnexion</button>
          </div>
        </aside>
        {open && <button className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Fermer le menu" />}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-white/10 dark:bg-ink-900/90 sm:px-6">
            <button className="btn-ghost !min-h-[40px] !px-2 lg:hidden" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold uppercase tracking-wide">Administration</p>
              <p className="truncate text-[11px] muted">{config?.siteName || 'ELITE PRONOS'} · {admin.name}</p>
            </div>
            <button className="btn-ghost !min-h-[40px] !px-2.5" onClick={toggleTheme} title="Changer de thème">{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <span className="hidden items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 sm:flex"><Shield className="h-3.5 w-3.5" /> Session sécurisée</span>
          </header>
          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
        </div>
      </div>
      <Toasts />
    </div>
  );
}

function NavigateLogin() {
  const location = useLocation();
  return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
}

