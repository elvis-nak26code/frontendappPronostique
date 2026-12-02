export const cx = (...values) => values.filter(Boolean).join(' ');

const dateFormatter = (options) => new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: undefined });

export const formatDate = (value, options = { day: '2-digit', month: 'short', year: 'numeric' }) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return dateFormatter(options).format(d);
};

export const formatTime = (value) => formatDate(value, { hour: '2-digit', minute: '2-digit' });
export const formatDateTime = (value) => formatDate(value, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const relativeDay = (value) => {
  if (!value) return '';
  const d = new Date(value);
  const today = new Date();
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(d) - start(today)) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff === -1) return 'Hier';
  return formatDate(value, { weekday: 'short', day: '2-digit', month: 'short' });
};

export const formatOdds = (value) => (Number(value) || 0).toFixed(2);

export const STATUS = {
  pending: { label: 'En attente', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300' },
  won: { label: 'Gagné', cls: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  lost: { label: 'Perdu', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  cancelled: { label: 'Annulé', cls: 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' },
  postponed: { label: 'Reporté', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  live: { label: 'En direct', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  NS: { label: 'À venir', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300' },
  FT: { label: 'Terminé', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300' },
  '1H': { label: '1re mi-temps', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  HT: { label: 'Mi-temps', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300' },
  '2H': { label: '2e mi-temps', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  ET: { label: 'Prolongation', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  PEN: { label: 'Tirs au but', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
};

export const statusMeta = (status) => STATUS[status] || { label: status || '—', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300' };

export const CATEGORY = {
  free: { label: 'Gratuit', cls: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  vip: { label: 'VIP', cls: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' },
  daily: { label: "Du jour", cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  premium: { label: 'Premium', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300' },
  archive: { label: 'Archive', cls: 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' },
};

export const categoryMeta = (category) => CATEGORY[category] || CATEGORY.free;

export const isLiveStatus = (status) => ['1H', 'HT', '2H', 'ET', 'PEN', 'LIVE'].includes(status);
export const isFinished = (status) => ['FT', 'AET', 'PEN', 'FT_PEN'].includes(status);

export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(String(value));
    return true;
  } catch {
    try {
      const el = document.createElement('textarea');
      el.value = String(value);
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

export const toQuery = (params) => Object.entries(params)
  .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all')
  .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
  .join('&');

export const initials = (name = '') => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export const errorMessage = (error) => error?.normalizedMessage || error?.response?.data?.message || 'Une erreur est survenue.';
