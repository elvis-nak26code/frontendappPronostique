import { useEffect, useState } from 'react';
import { Plus, Save, Settings as SettingsIcon } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useApiData } from '../hooks.js';
import { put } from '../api/client.js';
import { errorMessage } from '../utils.js';
import { ErrorState, Loading, SectionHeader } from '../components/ui.jsx';

const GROUP_LABELS = { general: 'Général', home: 'Page d’accueil', features: 'Fonctionnalités', api: 'API & actualisation', legal: 'Légal', other: 'Autres' };

export default function SettingsPage() {
  const { toast, refreshConfig } = useApp();
  const { data, loading, error, reload } = useApiData('/admin/settings', { limit: 100 }, {});
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => { if (data?.items) setValues(Object.fromEntries(data.items.map((s) => [s.key, s.value]))); }, [data]);

  const groups = {};
  (data?.items || []).forEach((s) => { const key = GROUP_LABELS[s.group] ? s.group : 'other'; (groups[key] ||= []).push(s); });
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await put('/admin/settings/bulk', { settings: Object.entries(values).map(([key, value]) => ({ key, value })) });
      await refreshConfig();
      toast('Paramètres enregistrés et appliqués au site public.');
      reload();
    } catch (err) { toast(errorMessage(err), 'error'); }
    finally { setSaving(false); }
  };

  const add = () => {
    if (!newKey.trim()) { toast('Indiquez une clé.', 'error'); return; }
    const key = newKey.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    set(key, newValue);
    setNewKey(''); setNewValue('');
    toast('Paramètre ajouté. Enregistrez pour le conserver.', 'info');
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Configuration" title="Paramètres généraux" subtitle="Ces valeurs sont lues par le site public et appliquées immédiatement après enregistrement." action={<button className="btn-primary btn-sm" form="settings-form" disabled={saving}><Save className="h-3.5 w-3.5" /> {saving ? 'Enregistrement...' : 'Enregistrer'}</button>} />
      <form id="settings-form" onSubmit={save} className="space-y-4">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="surface p-4 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide"><SettingsIcon className="h-4 w-4 text-brand-500" /> {GROUP_LABELS[group] || group}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((setting) => (
                <div key={setting.key} className={typeof values[setting.key] === 'string' && values[setting.key]?.length > 120 ? 'sm:col-span-2' : ''}>
                  <label className="label" htmlFor={`setting-${setting.key}`}>{setting.key}</label>
                  {typeof values[setting.key] === 'boolean' ? (
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl bg-slate-50 px-3.5 dark:bg-white/5">
                      <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={Boolean(values[setting.key])} onChange={(e) => set(setting.key, e.target.checked)} />
                      <span className="text-sm font-semibold">{values[setting.key] ? 'Activé' : 'Désactivé'}</span>
                    </label>
                  ) : typeof values[setting.key] === 'number' ? (
                    <input id={`setting-${setting.key}`} type="number" className="input" value={values[setting.key] ?? ''} onChange={(e) => set(setting.key, Number(e.target.value))} />
                  ) : String(values[setting.key] || '').length > 120 ? (
                    <textarea id={`setting-${setting.key}`} className="input" rows={3} value={values[setting.key] ?? ''} onChange={(e) => set(setting.key, e.target.value)} />
                  ) : (
                    <input id={`setting-${setting.key}`} className="input" value={values[setting.key] ?? ''} onChange={(e) => set(setting.key, e.target.value)} />
                  )}
                  {setting.description && <p className="hint">{setting.description}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="surface p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-extrabold">Ajouter un paramètre</h2>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className="input" placeholder="clé_du_parametre" value={newKey} onChange={(e) => setNewKey(e.target.value)} />
            <input className="input" placeholder="Valeur" value={newValue} onChange={(e) => setNewValue(e.target.value)} />
            <button type="button" className="btn-outline" onClick={add}><Plus className="h-4 w-4" /> Ajouter</button>
          </div>
        </div>
      </form>
    </div>
  );
}
