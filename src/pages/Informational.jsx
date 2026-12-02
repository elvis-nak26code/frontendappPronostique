import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ClipboardCheck, FileText, Info, Mail, Send, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { post } from '../api/client.js';
import { errorMessage } from '../utils.js';
import { Loading, SectionHeader } from '../components/ui.jsx';

export function About() {
  const { config } = useApp();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeader eyebrow="Notre projet" title="À propos d’ELITE PRONOS" subtitle="Une plateforme éditoriale de pronostics sportifs, pensée pour la clarté et la transparence." />
      <div className="surface space-y-5 p-5 leading-relaxed sm:p-8">
        <p className="text-sm text-slate-600 dark:text-slate-300">ELITE PRONOS publie des pronostics et des coupons sportifs consultables gratuitement, sans création de compte. Chaque publication indique ses cotes, son niveau de confiance, son analyse et son résultat, afin que chacun puisse se faire sa propre opinion.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[[Target, 'Analyse éditoriale', 'Chaque sélection est accompagnée d’une analyse et d’une explication.'], [ClipboardCheck, 'Historique vérifiable', 'Résultats, statistiques et archives sont calculés à partir de la base de données.'], [ShieldCheck, 'Transparence', 'Mode démonstration signalé, source des données affichée, liens partenaires identifiés.']].map(([Icon, title, text]) => (
            <div key={title} className="surface-2 p-4"><Icon className="mb-2 h-5 w-5 text-brand-500" /><p className="text-sm font-extrabold">{title}</p><p className="mt-1 text-xs muted">{text}</p></div>
          ))}
        </div>
        <div>
          <h2 className="text-lg font-extrabold">Sources des données</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {config?.demoMode
              ? ' La plateforme fonctionne actuellement en mode démonstration : toutes les rencontres, scores, pronostics et statistiques affichés sont fictifs et clairement signalés.'
              : ` Les données sportives proviennent du fournisseur configuré (${config?.provider?.active || 'API'}). Les scores sont actualisés automatiquement toutes les ${config?.sync?.intervalMinutes || 2} minutes, dans le respect des quotas de l’API.`}
          </p>
        </div>
        <div id="responsable" className="scroll-mt-24 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-900 dark:text-amber-200"><AlertTriangle className="h-4 w-4" /> Jeu responsable</h2>
          <p className="mt-2 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">{config?.responsibleGaming || 'Réservé aux personnes majeures. Les pronostics ne garantissent aucun gain. Ne misez jamais plus que ce que vous pouvez vous permettre de perdre.'}</p>
        </div>
        <p className="text-[11px] muted">ELITE PRONOS n’est pas un opérateur de paris : aucun dépôt, retrait ou mise d’argent n’est géré via cette plateforme.</p>
      </div>
    </div>
  );
}

export function Contact() {
  const { config, toast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Indiquez votre nom (2 caractères minimum).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Adresse e-mail invalide.';
    if (form.message.trim().length < 10) next.message = 'Votre message doit contenir au moins 10 caractères.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    try {
      const result = await post('/contact', form);
      toast(result.message || 'Message envoyé.', 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast(errorMessage(error), 'error');
    } finally { setSending(false); }
  };

  const field = (key, label, type = 'text') => (
    <div>
      <label className="label" htmlFor={`contact-${key}`}>{label}</label>
      {type === 'textarea' ? (
        <textarea id={`contact-${key}`} className="input" rows={5} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder="Écrivez votre message..." />
      ) : (
        <input id={`contact-${key}`} type={type} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      )}
      {errors[key] && <p className="mt-1 text-xs font-medium text-rose-500">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SectionHeader eyebrow="Échange" title="Contact" subtitle="Une question, une remarque ou une demande de correction ? Écrivez-nous." />
      <div className="grid gap-4 sm:grid-cols-[.8fr_1.2fr]">
        <div className="surface h-fit p-5">
          <Mail className="mb-3 h-6 w-6 text-brand-500" />
          <p className="text-sm font-extrabold">Équipe ELITE PRONOS</p>
          <p className="mt-2 break-all text-sm muted">{config?.contactEmail || 'contact@elitepronos.example'}</p>
          <p className="mt-4 text-xs leading-relaxed muted">Nous répondons aux messages dans la mesure du possible. Aucune question relative à des dépôts ou retraits d’argent ne peut être traitée : la plateforme ne gère pas de fonds.</p>
        </div>
        <form className="surface space-y-4 p-5" onSubmit={submit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            {field('name', 'Nom')}{field('email', 'E-mail', 'email')}
          </div>
          {field('subject', 'Sujet (facultatif)')}
          {field('message', 'Message', 'textarea')}
          <button className="btn-primary w-full" disabled={sending}>{sending ? <Loading label="Envoi..." /> : <><Send className="h-4 w-4" /> Envoyer le message</>}</button>
          <p className="text-[11px] muted">Vos données sont utilisées uniquement pour répondre à votre demande.</p>
        </form>
      </div>
    </div>
  );
}

export function Legal() {
  const { config } = useApp();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SectionHeader eyebrow="Informations légales" title="Mentions légales & jeu responsable" />
      <div className="surface space-y-6 p-5 leading-relaxed sm:p-8">
        <section><h2 className="mb-2 flex items-center gap-2 text-base font-extrabold"><FileText className="h-4 w-4 text-brand-500" /> Nature du service</h2><p className="text-sm text-slate-600 dark:text-slate-300">{config?.legalNotice || 'ELITE PRONOS est un service de publication et de consultation de pronostics sportifs. La plateforme n’accepte aucun dépôt, retrait ou mise d’argent.'}</p></section>
        <section><h2 className="mb-2 flex items-center gap-2 text-base font-extrabold"><Info className="h-4 w-4 text-brand-500" /> Restrictions d’âge</h2><p className="text-sm text-slate-600 dark:text-slate-300">L’accès aux pronostics, coupons et contenus partenaires est réservé aux personnes majeures (18 ans ou plus, ou l’âge légal applicable dans votre juridiction). Aucun contenu n’est destiné aux mineurs.</p></section>
        <section><h2 className="mb-2 flex items-center gap-2 text-base font-extrabold"><AlertTriangle className="h-4 w-4 text-brand-500" /> Jeu responsable</h2><p className="text-sm text-slate-600 dark:text-slate-300">{config?.responsibleGaming || 'Les pronostics sont des opinions, pas des garanties. Ne misez jamais plus que ce que vous pouvez vous permettre de perdre.'}</p></section>
        <section><h2 className="mb-2 flex items-center gap-2 text-base font-extrabold"><Sparkles className="h-4 w-4 text-brand-500" /> Liens partenaires</h2><p className="text-sm text-slate-600 dark:text-slate-300">Les éventuels liens vers des sites tiers sont signalés comme partenaires commerciaux. ELITE PRONOS ne contrôle pas ces sites et n’effectue aucune transaction pour leur compte.</p></section>
        <section><h2 className="mb-2 flex items-center gap-2 text-base font-extrabold"><ShieldCheck className="h-4 w-4 text-brand-500" /> Contact</h2><p className="text-sm text-slate-600 dark:text-slate-300">Pour toute question : <Link to="/contact" className="font-bold text-brand-600 dark:text-brand-400">{config?.contactEmail || 'formulaire de contact'}</Link>.</p></section>
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-xs muted dark:bg-white/5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> En cas de problème lié au jeu, contactez un organisme d’aide de votre pays.</div>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <span className="text-7xl font-black text-brand-500">404</span>
      <h1 className="mt-3 text-2xl font-black">Page introuvable</h1>
      <p className="mt-2 text-sm muted">La page que vous recherchez n’existe pas ou a été déplacée.</p>
      <Link to="/" className="btn-primary mt-6">Retour à l’accueil</Link>
    </div>
  );
}
