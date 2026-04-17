"use client";
import { useState } from "react";
import { Save, Globe, Mail, Shield, Puzzle, Settings } from "lucide-react";

type Tab = "general" | "seo" | "email" | "securite" | "integrations";

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { key: "general",      label: "Général",       icon: Settings },
  { key: "seo",          label: "SEO",            icon: Globe },
  { key: "email",        label: "Email",          icon: Mail },
  { key: "securite",     label: "Sécurité",       icon: Shield },
  { key: "integrations", label: "Intégrations",   icon: Puzzle },
];

function Field({ label, value, type = "text", hint }: { label: string; value: string; type?: string; hint?: string }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type={type}
        defaultValue={value}
        className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none border border-pierre-200 focus:border-rouge/40 transition-colors bg-white"
      />
      {hint && <p className="text-[11px] text-pierre mt-1">{hint}</p>}
    </div>
  );
}

function Toggle({ label, enabled, hint }: { label: string; enabled: boolean; hint?: string }) {
  const [on, setOn] = useState(enabled);
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-sm font-semibold text-encre">{label}</div>
        {hint && <div className="text-xs text-pierre mt-0.5">{hint}</div>}
      </div>
      <button
        onClick={() => setOn(!on)}
        className="relative w-10 h-5.5 rounded-full flex-shrink-0 transition-colors mt-0.5"
        style={{ background: on ? "#9B2419" : "#DDD0BC", height: "22px", width: "42px" }}
      >
        <div className="absolute top-0.5 transition-all w-4 h-4 rounded-full bg-white shadow" style={{ left: on ? "calc(100% - 18px)" : "2px" }} />
      </button>
    </div>
  );
}

export default function AdminParametres() {
  const [tab, setTab] = useState<Tab>("general");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-encre" style={{ fontFamily: "var(--font-display)" }}>Paramètres</h1>
          <p className="text-pierre text-sm mt-0.5">Configuration de la plateforme Tangouira</p>
        </div>
        <button onClick={handleSave} className="btn btn-rouge text-xs py-2 px-4">
          <Save size={13} /> {saved ? "Sauvegardé ✓" : "Sauvegarder"}
        </button>
      </div>

      <div className="flex gap-5 flex-col lg:flex-row">

        {/* Sidebar tabs */}
        <div className="lg:w-48 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-pierre-200/60 overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm transition-colors ${tab === key ? "text-rouge font-semibold" : "text-pierre hover:text-encre hover:bg-pierre-50"}`}
                style={tab === key ? { background: "#FEF1EF", boxShadow: "inset 3px 0 0 #9B2419" } : {}}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-2xl border border-pierre-200/60 p-6 space-y-6" style={{ boxShadow: "0 2px 8px rgba(25,18,8,.06)" }}>

          {tab === "general" && (
            <>
              <div>
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Informations du site</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Nom du site"        value="Tangouira"                    />
                  <Field label="Langue par défaut"  value="Français (FR)"                />
                  <Field label="Devise"             value="MAD (Dirham marocain)"         />
                  <Field label="Fuseau horaire"     value="Africa/Casablanca (UTC+1)"     />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Contact & Adresse</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Email de contact"   value="contact@tangouira.ma"          />
                  <Field label="Téléphone"          value="+212 5 22 XX XX XX"            />
                  <Field label="Adresse"            value="20 Rue Ibn Batouta, Casablanca" />
                  <Field label="Code postal"        value="20000"                          />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6 space-y-4">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Préférences</h3>
                <Toggle label="Mode maintenance" hint="Affiche une page de maintenance aux visiteurs" enabled={false} />
                <Toggle label="Inscriptions ouvertes" hint="Autoriser les nouveaux comptes" enabled={true} />
                <Toggle label="Avis visiteurs" hint="Permettre aux voyageurs de laisser des avis" enabled={true} />
              </div>
            </>
          )}

          {tab === "seo" && (
            <>
              <div>
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Métadonnées globales</h3>
                <div className="space-y-4">
                  <Field label="Titre du site (meta)" value="Tangouira — Voyages Authentiques au Maroc" />
                  <div>
                    <label className="block text-xs font-semibold text-encre mb-1.5 uppercase tracking-wide">Description meta</label>
                    <textarea
                      defaultValue="Découvrez le Maroc authentique avec Tangouira — destinations, itinéraires sur-mesure, artisanat et visites virtuelles 360°."
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-brun-700 outline-none resize-none border border-pierre-200 focus:border-rouge/40 transition-colors"
                    />
                  </div>
                  <Field label="Mots-clés" value="maroc, voyage, tourisme, artisanat, fès, marrakech, itinéraires" hint="Séparez les mots-clés par des virgules" />
                  <Field label="URL du site" value="https://tangouira.ma" />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6 space-y-4">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Options SEO</h3>
                <Toggle label="Sitemap automatique" hint="Générer et soumettre le sitemap.xml" enabled={true} />
                <Toggle label="Canonical URLs" hint="Ajouter les balises canonical sur toutes les pages" enabled={true} />
                <Toggle label="Indexation Google" hint="Autoriser l'indexation par les moteurs de recherche" enabled={true} />
              </div>
            </>
          )}

          {tab === "email" && (
            <>
              <div>
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Serveur SMTP</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Hôte SMTP"      value="smtp.tangouira.ma"   />
                  <Field label="Port"           value="587"                 />
                  <Field label="Utilisateur"    value="noreply@tangouira.ma" />
                  <Field label="Mot de passe"   value="••••••••••••"        type="password" />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Emails automatiques</h3>
                <div className="space-y-4">
                  <Toggle label="Email de bienvenue" hint="Envoyé lors de l'inscription" enabled={true} />
                  <Toggle label="Confirmation de réservation" hint="Email de confirmation automatique" enabled={true} />
                  <Toggle label="Rappel de voyage" hint="24h avant la date d'arrivée" enabled={true} />
                  <Toggle label="Newsletter mensuelle" hint="Résumé des nouveautés Tangouira" enabled={false} />
                </div>
              </div>
              <div className="mt-4">
                <button className="text-sm font-semibold text-rouge px-4 py-2 rounded-xl border border-rouge/20 hover:bg-rouge/5 transition-colors">
                  Envoyer un email de test
                </button>
              </div>
            </>
          )}

          {tab === "securite" && (
            <>
              <div>
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Authentification</h3>
                <div className="space-y-4">
                  <Toggle label="Double authentification (2FA)" hint="Exiger le 2FA pour les comptes Admin" enabled={true} />
                  <Toggle label="Connexion Google" hint="Autoriser la connexion via compte Google" enabled={true} />
                  <Toggle label="Connexion Facebook" hint="Autoriser la connexion via Facebook" enabled={false} />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Sessions & Mots de passe</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Durée de session"          value="30 jours"       hint="Durée avant déconnexion automatique" />
                  <Field label="Tentatives max. connexion" value="5"              hint="Avant blocage temporaire" />
                  <Field label="Longueur min. mot de passe" value="8"             hint="Caractères minimum" />
                </div>
              </div>
              <div className="border-t border-pierre-100 pt-6 space-y-4">
                <h3 className="font-bold text-encre mb-4 text-sm uppercase tracking-wide">Sécurité avancée</h3>
                <Toggle label="Journalisation des connexions" hint="Enregistrer toutes les tentatives de connexion" enabled={true} />
                <Toggle label="Protection CSRF" enabled={true} />
                <Toggle label="Alerte IP suspecte" hint="Notification par email si connexion depuis une IP inconnue" enabled={true} />
              </div>
            </>
          )}

          {tab === "integrations" && (
            <div className="space-y-4">
              <h3 className="font-bold text-encre mb-2 text-sm uppercase tracking-wide">APIs & Services tiers</h3>
              {[
                { name: "Google Maps API",        key: "AIzaSy••••••••••••••••••",  status: true,  desc: "Cartes interactives et géolocalisation" },
                { name: "Stripe Payments",        key: "sk_live_••••••••••••••",    status: true,  desc: "Paiement par carte bancaire" },
                { name: "CMI (Centre Monétique)", key: "CMI_KEY_••••••••",          status: false, desc: "Paiement local marocain" },
                { name: "SendGrid (Email)",       key: "SG.••••••••••••••••",       status: true,  desc: "Envoi d'emails transactionnels" },
                { name: "Cloudinary (Médias)",    key: "cloudinary://••••••••",     status: true,  desc: "Stockage et optimisation d'images" },
                { name: "Google Analytics 4",     key: "G-XXXXXXXXXX",              status: true,  desc: "Tracking et analytics" },
                { name: "OpenAI (IA itinéraires)",key: "sk-••••••••••••••••••",     status: true,  desc: "Génération d'itinéraires personnalisés" },
              ].map(({ name, key, status, desc }) => (
                <div key={name} className="flex items-center gap-4 p-4 rounded-xl border border-pierre-200/60">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: status ? "#1E6B5A" : "#E2D4C4" }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-encre text-sm">{name}</div>
                    <div className="text-xs text-pierre">{desc}</div>
                  </div>
                  <code className="text-xs font-mono text-pierre hidden md:block px-2 py-0.5 rounded bg-pierre-100">{key}</code>
                  <button className="text-xs font-semibold text-rouge px-3 py-1.5 rounded-lg border border-rouge/20 hover:bg-rouge/5 transition-colors flex-shrink-0">
                    {status ? "Modifier" : "Connecter"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
