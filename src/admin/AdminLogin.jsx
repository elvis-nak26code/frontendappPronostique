import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { errorMessage } from '../utils.js';

export default function AdminLogin() {
  const { isAdmin, login, theme, toggleTheme, config } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Adresse e-mail invalide.'); return; }
    if (form.password.length < 6) { setError('Mot de passe trop court.'); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/admin', { replace: true });
    } catch (e2) {
      setError(errorMessage(e2));
    } finally { setLoading(false); }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-slate-100 p-4 dark:bg-ink-950">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold muted hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Retour au site</Link>
          <button className="btn-ghost !min-h-[40px] !px-2" onClick={toggleTheme}>{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
        </div>
        <div className="surface p-6 shadow-glow sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white"><KeyRound className="h-6 w-6" /></div>
          <h1 className="text-2xl font-black">Connexion administrateur</h1>
          <p className="mt-2 text-sm muted">Espace réservé. Authentification sécurisée par jeton JWT.</p>
          <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
            <div><label className="label" htmlFor="admin-email">Adresse e-mail</label><input id="admin-email" type="email" autoComplete="username" className="input" placeholder="admin@exemple.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div>
              <label className="label" htmlFor="admin-password">Mot de passe</label>
              <div className="relative"><input id="admin-password" type={show ? 'text' : 'password'} autoComplete="current-password" className="input pr-11" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400" onClick={() => setShow(!show)} aria-label="Afficher le mot de passe">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
            </div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
            <button className="btn-primary w-full" disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</button>
          </form>
          {config?.demoMode && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <b>Mode démonstration :</b> le compte admin fictif est défini par DEMO_ADMIN_EMAIL et DEMO_ADMIN_PASSWORD dans <code>backend/.env</code>. En production, créez le premier compte avec <code>npm run create-admin</code>.
            </div>
          )}
          <div className="mt-5 flex items-center gap-2 text-[11px] muted"><ShieldCheck className="h-4 w-4 text-brand-500" /> Aucun compte administrateur public n’est créé par l’application.</div>
        </div>
      </div>
    </div>
  );
}
