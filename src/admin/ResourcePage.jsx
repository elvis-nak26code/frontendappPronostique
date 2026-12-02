import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useApiData, useDebounced } from '../hooks.js';
import { post, put, del } from '../api/client.js';
import { categoryMeta, cx, errorMessage, formatDate, formatOdds, statusMeta } from '../utils.js';
import { Badge, ConfirmDialog, EmptyState, ErrorState, Field, Loading, Modal, Pagination, SectionHeader, Spinner } from '../components/ui.jsx';

const STATUS_OPTIONS = [['pending', 'En attente'], ['won', 'Gagné'], ['lost', 'Perdu'], ['cancelled', 'Annulé'], ['postponed', 'Reporté']];
const COUPON_STATUS = [['pending', 'En attente'], ['won', 'Gagné'], ['lost', 'Perdu'], ['cancelled', 'Annulé']];
const PRED_CATEGORIES = [['free', 'Gratuit'], ['daily', 'Du jour'], ['vip', 'VIP'], ['premium', 'Premium']];
const COUPON_CATEGORIES = [['daily', 'Du jour'], ['vip', 'VIP'], ['free', 'Gratuit'], ['archive', 'Archive']];

const CONFIG = {
  predictions: {
    title: 'Pronostics', subtitle: 'Créez, publiez, modifiez et suivez le résultat de chaque pronostic.', endpoint: '/admin/predictions',
    defaults: { category: 'free', status: 'pending', confidence: 70, odds: 1.5, published: true },
    fields: [
      { name: 'homeTeam', label: 'Équipe à domicile', required: true },
      { name: 'awayTeam', label: 'Équipe extérieure', required: true },
      { name: 'competition', label: 'Championnat', required: true },
      { name: 'sport', label: 'Sport', type: 'select', options: 'sports' },
      { name: 'matchDate', label: 'Date du match', type: 'datetime-local', required: true },
      { name: 'betType', label: 'Type de pari', required: true, placeholder: 'Victoire domicile, Over 2.5...' },
      { name: 'selection', label: 'Sélection', required: true, placeholder: '1, X2, Over 2.5...' },
      { name: 'odds', label: 'Cote décimale', type: 'number', step: '0.01', min: 1.01, required: true },
      { name: 'confidence', label: 'Confiance (%)', type: 'number', min: 1, max: 100 },
      { name: 'category', label: 'Catégorie', type: 'select', options: PRED_CATEGORIES },
      { name: 'status', label: 'Statut', type: 'select', options: STATUS_OPTIONS },
      { name: 'analysis', label: 'Analyse du match', type: 'textarea', full: true },
      { name: 'explanation', label: 'Explication du pronostic', type: 'textarea', full: true },
      { name: 'published', label: 'Publier immédiatement', type: 'checkbox' },
      { name: 'featured', label: 'Mettre en avant', type: 'checkbox' },
    ],
    titleOf: (i) => `${i.homeTeam} — ${i.awayTeam}`,
    subOf: (i) => `${i.competition} · ${formatDate(i.matchDate)}`,
    badges: (i) => [categoryMeta(i.category), statusMeta(i.status)],
  },
  coupons: {
    title: 'Coupons', subtitle: 'Générez des codes uniques, ajoutez des sélections et publiez vos combinés.', endpoint: '/admin/coupons',
    defaults: { category: 'daily', status: 'pending', published: true, selections: [emptySelection()] },
    fields: [
      { name: 'title', label: 'Titre du coupon', required: true, full: true },
      { name: 'code', label: 'Code (généré automatiquement si vide)', hint: 'Laissez vide pour générer un code unique.' },
      { name: 'category', label: 'Catégorie', type: 'select', options: COUPON_CATEGORIES },
      { name: 'status', label: 'Statut', type: 'select', options: COUPON_STATUS },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'expiresAt', label: "Date d'expiration", type: 'datetime-local' },
      { name: 'selections', label: 'Sélections', type: 'selections', full: true },
      { name: 'published', label: 'Publier le coupon', type: 'checkbox' },
    ],
    titleOf: (i) => i.title, subOf: (i) => `${i.code} · ${i.selections?.length || 0} sélections`,
    badges: (i) => [categoryMeta(i.category), statusMeta(i.status)],
  },
  promotions: {
    title: 'Promotions', subtitle: 'Le code promo et le lien partenaire sont modifiables ici et se mettent à jour partout.', endpoint: '/admin/promotions',
    defaults: { active: true },
    fields: [
      { name: 'label', label: 'Nom de l’offre', required: true },
      { name: 'code', label: 'Code promotionnel', required: true },
      { name: 'bookmaker', label: 'Nom du partenaire', required: true },
      { name: 'link', label: 'Lien d’inscription', type: 'url', required: true, full: true, placeholder: 'https://...' },
      { name: 'text', label: 'Texte promotionnel', type: 'textarea', full: true },
      { name: 'image', label: 'Image / bannière (URL)', type: 'url' },
      { name: 'startDate', label: 'Date de début', type: 'datetime-local' },
      { name: 'endDate', label: 'Date de fin', type: 'datetime-local' },
      { name: 'active', label: 'Activer cette promotion', type: 'checkbox' },
    ],
    titleOf: (i) => i.label, subOf: (i) => `${i.bookmaker} · code ${i.code}`,
    badges: (i) => [{ label: i.active ? 'Active' : 'Inactive', cls: i.active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' }],
  },
  competitions: {
    title: 'Championnats', subtitle: 'Organisez les compétitions affichées dans les filtres et sur l’accueil.', endpoint: '/admin/competitions',
    defaults: { sport: 'football', active: true, order: 0 },
    fields: [
      { name: 'name', label: 'Nom', required: true }, { name: 'slug', label: 'Slug', hint: 'Généré automatiquement si vide.' },
      { name: 'sport', label: 'Sport', type: 'select', options: 'sports' }, { name: 'country', label: 'Pays' },
      { name: 'season', label: 'Saison' }, { name: 'apiId', label: 'ID API (optionnel)', type: 'number' },
      { name: 'logo', label: 'Logo (URL)', type: 'url' }, { name: 'order', label: 'Ordre', type: 'number' },
      { name: 'popular', label: 'Populaire', type: 'checkbox' }, { name: 'active', label: 'Actif', type: 'checkbox' },
    ],
    titleOf: (i) => i.name, subOf: (i) => `${i.country || '—'} · ${i.sport}`,
    badges: (i) => [{ label: i.active ? 'Actif' : 'Inactif', cls: i.active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' }],
  },
  sports: {
    title: 'Sports', subtitle: 'Gérez la liste des sports disponibles sur la plateforme.', endpoint: '/admin/sports',
    defaults: { active: true, icon: 'Trophy', color: '#22c55e', order: 0 },
    fields: [
      { name: 'name', label: 'Nom', required: true }, { name: 'slug', label: 'Slug' },
      { name: 'icon', label: 'Icône (Lucide)', placeholder: 'Trophy' }, { name: 'color', label: 'Couleur', placeholder: '#22c55e' },
      { name: 'order', label: 'Ordre', type: 'number' }, { name: 'active', label: 'Actif', type: 'checkbox' },
    ],
    titleOf: (i) => i.name, subOf: (i) => i.slug,
    badges: (i) => [{ label: i.active ? 'Actif' : 'Inactif', cls: i.active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300' }],
  },
  admins: {
    title: 'Administrateurs', subtitle: 'Gérez les comptes autorisés à accéder à l’administration.', endpoint: '/admin/admins',
    defaults: { role: 'admin', active: true },
    fields: [
      { name: 'name', label: 'Nom', required: true }, { name: 'email', label: 'E-mail', type: 'email', required: true },
      { name: 'password', label: 'Mot de passe', type: 'password', hint: 'Minimum 8 caractères. Laissez vide lors d’une modification pour conserver l’actuel.' },
      { name: 'role', label: 'Rôle', type: 'select', options: [['admin', 'Admin'], ['editor', 'Éditeur']] },
      { name: 'active', label: 'Compte actif', type: 'checkbox' },
    ],
    titleOf: (i) => i.name, subOf: (i) => i.email,
    badges: (i) => [{ label: i.role, cls: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' }],
  },
};

function emptySelection() {
  return { homeTeam: '', awayTeam: '', competition: '', matchDate: '', betType: '', selection: '', odds: '' };
}

const toInputDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIsoDate = (value) => (value ? new Date(value).toISOString() : null);

export default function ResourcePage({ resource }) {
  const cfg = CONFIG[resource];
  const { toast } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const sports = useApiData('/sports');
  const list = useApiData(cfg.endpoint, { search: debounced, status, page, limit: 10 }, {});
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const optionsFor = (key) => {
    if (key === 'sports') return (sports.data?.items || []).map((s) => [s.slug, s.name]);
    return key || [];
  };

  const openCreate = () => {
    setEditing(null); setErrors({}); setForm({ ...cfg.defaults, selections: resource === 'coupons' ? [{ ...emptySelection() }] : undefined }); setModal(true);
  };
  const openEdit = (item) => {
    const next = { ...item };
    cfg.fields.forEach((f) => { if (f.type === 'datetime-local') next[f.name] = toInputDate(item[f.name]); });
    if (resource === 'coupons') {
      next.selections = (item.selections || []).map((s) => ({ ...s, matchDate: toInputDate(s.matchDate) }));
      if (!next.selections.length) next.selections = [{ ...emptySelection() }];
    }
    if (resource === 'admins') next.password = '';
    setEditing(item); setErrors({}); setForm(next); setModal(true);
  };

  const setField = (name, value) => { setForm((f) => ({ ...f, [name]: value })); setErrors((e) => ({ ...e, [name]: undefined })); };
  const setSelection = (index, name, value) => setForm((f) => ({ ...f, selections: f.selections.map((s, i) => (i === index ? { ...s, [name]: value } : s)) }));

  const validate = () => {
    const next = {};
    cfg.fields.forEach((f) => {
      if (f.required && !String(form[f.name] ?? '').trim()) next[f.name] = 'Champ obligatoire.';
      if (f.type === 'number' && form[f.name] !== '' && form[f.name] !== undefined && Number.isNaN(Number(form[f.name]))) next[f.name] = 'Nombre invalide.';
      if (f.type === 'url' && form[f.name] && !/^https?:\/\/.+/i.test(form[f.name])) next[f.name] = 'URL invalide.';
      if (f.type === 'email' && form[f.name] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form[f.name])) next[f.name] = 'E-mail invalide.';
    });
    if (resource === 'admins' && (!editing || form.password) && String(form.password || '').length < 8) next.password = 'Minimum 8 caractères.';
    if (resource === 'coupons') {
      if (!form.selections?.length) next.selections = 'Ajoutez au moins une sélection.';
      form.selections?.forEach((s, i) => {
        if (!s.homeTeam || !s.awayTeam || !s.betType || !s.selection || Number(s.odds) < 1.01) next.selections = `Sélection ${i + 1} incomplète ou cote invalide.`;
      });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) { toast('Corrigez les champs signalés.', 'error'); return; }
    const payload = {};
    cfg.fields.forEach((f) => {
      if (f.name === 'password' && editing && !form.password) return;
      if (f.type === 'datetime-local') payload[f.name] = form[f.name] ? toIsoDate(form[f.name]) : null;
      else if (f.type === 'number') payload[f.name] = form[f.name] === '' || form[f.name] === undefined ? null : Number(form[f.name]);
      else if (f.type === 'checkbox') payload[f.name] = Boolean(form[f.name]);
      else payload[f.name] = form[f.name] ?? '';
    });
    if (resource === 'coupons') payload.selections = form.selections.map((s) => ({ ...s, odds: Number(s.odds), matchDate: s.matchDate ? toIsoDate(s.matchDate) : null }));
    setSaving(true);
    try {
      if (editing) await put(`${cfg.endpoint}/${editing.id}`, payload);
      else await post(cfg.endpoint, payload);
      toast(editing ? 'Modifications enregistrées.' : 'Élément créé avec succès.');
      setModal(false); list.reload();
    } catch (error) { toast(errorMessage(error), 'error'); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    setDeletingBusy(true);
    try {
      await del(`${cfg.endpoint}/${deleting.id}`);
      toast('Élément supprimé.'); setDeleting(null); list.reload();
    } catch (error) { toast(errorMessage(error), 'error'); }
    finally { setDeletingBusy(false); }
  };

  const totalOdds = useMemo(() => (form.selections || []).reduce((p, s) => p * (Number(s.odds) || 1), 1), [form.selections]);

  const renderField = (f) => {
    if (f.type === 'checkbox') return (
      <label key={f.name} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl bg-slate-50 px-3.5 dark:bg-white/5">
        <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={Boolean(form[f.name])} onChange={(e) => setField(f.name, e.target.checked)} />
        <span className="text-sm font-semibold">{f.label}</span>
      </label>
    );
    if (f.type === 'select') return (
      <Field key={f.name} name={f.name} label={f.label} error={errors[f.name]} required={f.required}>
        <select id={f.name} className="input" value={form[f.name] ?? ''} onChange={(e) => setField(f.name, e.target.value)}>
          <option value="">— Choisir —</option>
          {optionsFor(f.options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Field>
    );
    if (f.type === 'textarea') return (
      <Field key={f.name} name={f.name} label={f.label} error={errors[f.name]} hint={f.hint} required={f.required}>
        <textarea id={f.name} className="input" rows={3} value={form[f.name] ?? ''} onChange={(e) => setField(f.name, e.target.value)} placeholder={f.placeholder} />
      </Field>
    );
    return (
      <Field key={f.name} name={f.name} label={f.label} error={errors[f.name]} hint={f.hint} required={f.required}>
        <input id={f.name} className="input" type={f.type || 'text'} step={f.step} min={f.min} max={f.max} value={form[f.name] ?? ''} onChange={(e) => setField(f.name, e.target.value)} placeholder={f.placeholder} />
      </Field>
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Administration" title={cfg.title} subtitle={cfg.subtitle} action={<button className="btn-primary btn-sm" onClick={openCreate}><Plus className="h-3.5 w-3.5" /> Nouveau</button>} />
      <div className="surface p-3 sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Rechercher..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
          <select className="input sm:w-52" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">Tous les statuts</option>
            {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {list.loading && <Loading />}
      {list.error && <ErrorState message={list.error} onRetry={list.reload} />}
      {!list.loading && !list.error && (
        <>
          <div className="space-y-2.5">
            {(list.data?.items || []).map((item) => (
              <div key={item.id} className="surface flex flex-wrap items-center gap-3 p-3.5 sm:p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{cfg.titleOf(item)}</p>
                  <p className="truncate text-[11px] muted">{cfg.subOf(item)}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">{cfg.badges(item).filter(Boolean).map((b, i) => <Badge key={i} className={b.cls}>{b.label}</Badge>)}</div>
                </div>
                <div className="flex gap-1.5">
                  <button className="btn-outline btn-sm !px-2.5" onClick={() => openEdit(item)} aria-label="Modifier"><Pencil className="h-3.5 w-3.5" /></button>
                  <button className="btn-danger btn-sm !px-2.5" onClick={() => setDeleting(item)} aria-label="Supprimer"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            {!list.data?.items?.length && <EmptyState title={`Aucun élément dans « ${cfg.title} »`} description="Créez un premier élément avec le bouton Nouveau." />}
          </div>
          <Pagination meta={list.data?.meta} page={page} onPage={setPage} />
        </>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={`${editing ? 'Modifier' : 'Créer'} — ${cfg.title.replace(/s$/, '')}`} size="xl">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            {cfg.fields.filter((f) => !f.full && f.type !== 'selections').map(renderField)}
          </div>
          {cfg.fields.filter((f) => f.full && f.type !== 'selections').map(renderField)}

          {resource === 'coupons' && (
            <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-extrabold">Sélections</span>
                <button type="button" className="btn-outline btn-sm" onClick={() => setForm((f) => ({ ...f, selections: [...(f.selections || []), emptySelection()] }))}><Plus className="h-3.5 w-3.5" /> Ajouter</button>
              </div>
              <div className="space-y-3">
                {(form.selections || []).map((s, i) => (
                  <div key={i} className="surface-2 space-y-2 p-3">
                    <div className="flex items-center justify-between"><span className="text-xs font-black">Sélection {i + 1}</span><button type="button" className="btn-danger btn-sm !min-h-[30px]" onClick={() => setForm((f) => ({ ...f, selections: f.selections.filter((_, j) => j !== i) }))}><Trash2 className="h-3.5 w-3.5" /> Retirer</button></div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input className="input" placeholder="Équipe domicile" value={s.homeTeam || ''} onChange={(e) => setSelection(i, 'homeTeam', e.target.value)} />
                      <input className="input" placeholder="Équipe extérieure" value={s.awayTeam || ''} onChange={(e) => setSelection(i, 'awayTeam', e.target.value)} />
                      <input className="input" placeholder="Compétition" value={s.competition || ''} onChange={(e) => setSelection(i, 'competition', e.target.value)} />
                      <input className="input" placeholder="Type de pari" value={s.betType || ''} onChange={(e) => setSelection(i, 'betType', e.target.value)} />
                      <input className="input" placeholder="Sélection" value={s.selection || ''} onChange={(e) => setSelection(i, 'selection', e.target.value)} />
                      <input className="input" type="number" step="0.01" min="1.01" placeholder="Cote" value={s.odds ?? ''} onChange={(e) => setSelection(i, 'odds', e.target.value)} />
                      <input className="input sm:col-span-2" type="datetime-local" value={s.matchDate || ''} onChange={(e) => setSelection(i, 'matchDate', e.target.value)} />
                      <select className="input" value={s.status || 'pending'} onChange={(e) => setSelection(i, 'status', e.target.value)}>
                        {COUPON_STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
              {errors.selections && <p className="mt-2 text-xs font-medium text-rose-500">{errors.selections}</p>}
              <p className="mt-3 text-sm font-bold">Cote totale calculée : <span className="text-brand-600 dark:text-brand-400">{formatOdds(totalOdds)}</span></p>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
            <button type="button" className="btn-outline" onClick={() => setModal(false)}>Annuler</button>
            <button className="btn-primary" disabled={saving}>{saving ? <Spinner /> : editing ? 'Enregistrer' : 'Créer'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} loading={deletingBusy} message={`Supprimer « ${deleting ? cfg.titleOf(deleting) : ''} » ? Cette action est irréversible.`} />
    </div>
  );
}
