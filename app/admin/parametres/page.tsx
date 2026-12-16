"use client";
import { useEffect, useState } from "react";
import { Save, Globe, Bell, ShoppingBag, Settings, User, ScrollText, Share2 } from "lucide-react";
import { api, toast, fmtDate } from "@/lib/client/api";
import { getSession } from "@/lib/adminAuth";
import { PageHeader, Field, Toggle, Button, Loading, inputCls, card, cardShadow } from "@/components/admin/ui";
import type { SiteSettings, LogEntry } from "@/lib/types";

type Tab = "general" | "commerce" | "seo" | "notifications" | "social" | "compte" | "journal";

const TABS: { key: Tab; label: string; icon: typeof Settings }[] = [
  { key: "general", label: "Général", icon: Settings },
  { key: "commerce", label: "Commerce", icon: ShoppingBag },
  { key: "seo", label: "SEO", icon: Globe },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "social", label: "Réseaux sociaux", icon: Share2 },
  { key: "compte", label: "Mon compte", icon: User },
  { key: "journal", label: "Journal d'audit", icon: ScrollText },
];

const NOTIF_LABELS: Record<string, [string, string]> = {
  newReservation: ["Nouvelle réservation", "Recevoir un email à chaque réservation"],
  newOrder: ["Nouvelle commande", "Recevoir un email à chaque commande marketplace"],
  newReview: ["Nouvel avis", "Alerte quand un avis attend une modération"],
  newMessage: ["Nouveau message", "Alerte pour chaque formulaire de contact"],
  weeklyReport: ["Rapport hebdomadaire", "Synthèse des indicateurs chaque lundi"],
};

export default function AdminParametres() {
  const [tab, setTab] = useState<Tab>("general");
  const [s, setS] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [log, setLog] = useState<LogEntry[] | null>(null);
  const me = getSession();
  const [profile, setProfile] = useState({ name: me?.name ?? "", currentPassword: "", newPassword: "", confirm: "" });

  useEffect(() => { api<SiteSettings>("/api/admin/c/settings/site").then(setS).catch((e) => toast.error(e.message)); }, []);
  useEffect(() => { if (tab === "journal" && !log) api<LogEntry[]>("/api/admin/log").then(setLog).catch(() => setLog([])); }, [tab, log]);

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS((cur) => (cur ? { ...cur, [k]: v } : cur));

  const save = async () => {
    if (!s) return;
    setSaving(true);
    try {
      const saved = await api<SiteSettings>("/api/admin/c/settings/site", { method: "PATCH", body: s });
      setS(saved);
      toast.success("Paramètres enregistrés");
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  };

  const saveProfile = async () => {
    if (profile.newPassword && profile.newPassword !== profile.confirm) { toast.error("Les deux mots de passe ne correspondent pas"); return; }
    setSaving(true);
    try {
      await api("/api/admin/me", { method: "PATCH", body: { name: profile.name, ...(profile.newPassword ? { currentPassword: profile.currentPassword, newPassword: profile.newPassword } : {}) } });
      toast.success(profile.newPassword ? "Mot de passe modifié" : "Profil mis à jour");
      setProfile((p) => ({ ...p, currentPassword: "", newPassword: "", confirm: "" }));
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  };

  if (!s) return <Loading />;
  const readOnly = me?.role !== "super_admin";

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Paramètres" subtitle={readOnly ? "Lecture seule : seul un super administrateur peut modifier la configuration" : "Configuration de la plateforme TANGOUIRA"}>
        {tab !== "compte" && tab !== "journal" && !readOnly && <Button variant="primary" loading={saving} onClick={save}><Save size={13} /> Enregistrer</Button>}
      </PageHeader>

      <div className="flex flex-col lg:flex-row gap-5">
        <div className={`${card} lg:w-56 flex-shrink-0 overflow-hidden h-fit`} style={cardShadow}>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm transition-colors ${tab === key ? "text-rouge font-semibold" : "text-pierre hover:text-encre"}`} style={tab === key ? { background: "#FEF1EF", boxShadow: "inset 3px 0 0 #9B2419" } : {}}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <fieldset disabled={readOnly && tab !== "compte"} className={`${card} flex-1 p-6 space-y-5 min-w-0`} style={cardShadow}>
          {tab === "general" && (
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom du site"><input className={inputCls} value={s.siteName} onChange={(e) => set("siteName", e.target.value)} /></Field>
              <Field label="Slogan"><input className={inputCls} value={s.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
              <Field label="Email de contact"><input type="email" className={inputCls} value={s.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} /></Field>
              <Field label="Téléphone"><input className={inputCls} value={s.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
              <Field label="Adresse" span={2}><input className={inputCls} value={s.address} onChange={(e) => set("address", e.target.value)} /></Field>
              <Field label="Langue par défaut"><select className={inputCls} value={s.defaultLanguage} onChange={(e) => set("defaultLanguage", e.target.value)}>{["fr", "ar", "en", "es"].map((l) => <option key={l}>{l}</option>)}</select></Field>
              <Field label="Devise"><select className={inputCls} value={s.currency} onChange={(e) => set("currency", e.target.value)}>{["MAD", "EUR", "USD"].map((l) => <option key={l}>{l}</option>)}</select></Field>
              <Field label="Bandeau d'annonce" span={2} help="Affiché en haut du site. Laisser vide pour masquer."><input className={inputCls} value={s.announcement ?? ""} onChange={(e) => set("announcement", e.target.value)} /></Field>
              <div className="sm:col-span-2 flex items-center justify-between gap-4 p-4 rounded-xl bg-[#FEF1EF]">
                <div><div className="text-sm font-semibold text-encre">Mode maintenance</div><div className="text-xs text-pierre">Bloque les nouvelles réservations et commandes</div></div>
                <Toggle checked={s.maintenance} onChange={(v) => set("maintenance", v)} label="Mode maintenance" />
              </div>
            </div>
          )}

          {tab === "commerce" && (
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Commission marketplace (%)" help="Prélevée sur chaque vente d'artisan"><input type="number" min={0} max={50} className={inputCls} value={s.commissionRate} onChange={(e) => set("commissionRate", Number(e.target.value))} /></Field>
              <Field label="Livraison offerte dès (MAD)"><input type="number" min={0} className={inputCls} value={s.freeShippingThreshold} onChange={(e) => set("freeShippingThreshold", Number(e.target.value))} /></Field>
              <div className="sm:col-span-2 flex items-center justify-between gap-4">
                <div><div className="text-sm font-semibold text-encre">Inscriptions ouvertes</div><div className="text-xs text-pierre">Autoriser la création de comptes voyageurs</div></div>
                <Toggle checked={s.allowSignups} onChange={(v) => set("allowSignups", v)} label="Inscriptions" />
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-4">
              <Field label="Titre par défaut" help={`${(s.seoTitle ?? "").length} / 60 caractères`}><input className={inputCls} value={s.seoTitle ?? ""} onChange={(e) => set("seoTitle", e.target.value)} /></Field>
              <Field label="Méta-description" help={`${(s.seoDescription ?? "").length} / 160 caractères`}><textarea className={`${inputCls} min-h-[90px]`} value={s.seoDescription ?? ""} onChange={(e) => set("seoDescription", e.target.value)} /></Field>
              <Field label="Mots-clés" help="Séparés par des virgules"><input className={inputCls} defaultValue={(s.seoKeywords ?? []).join(", ")} onChange={(e) => set("seoKeywords", e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} /></Field>
              <div className="rounded-xl border border-pierre-200 p-4">
                <div className="text-[11px] text-pierre mb-1">Aperçu Google</div>
                <div className="text-[#1a0dab] text-lg leading-snug">{s.seoTitle}</div>
                <div className="text-[#006621] text-xs">https://tangouira.ma</div>
                <div className="text-sm text-[#545454]">{s.seoDescription}</div>
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div className="space-y-4">
              {Object.entries(NOTIF_LABELS).map(([k, [l, h]]) => (
                <div key={k} className="flex items-center justify-between gap-4">
                  <div><div className="text-sm font-semibold text-encre">{l}</div><div className="text-xs text-pierre">{h}</div></div>
                  <Toggle checked={s.notifications[k] ?? false} onChange={(v) => set("notifications", { ...s.notifications, [k]: v })} label={l} />
                </div>
              ))}
            </div>
          )}

          {tab === "social" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {["instagram", "facebook", "youtube", "tiktok"].map((k) => (
                <Field key={k} label={k}><input type="url" className={inputCls} value={s.socials[k] ?? ""} onChange={(e) => set("socials", { ...s.socials, [k]: e.target.value })} /></Field>
              ))}
            </div>
          )}

          {tab === "compte" && (
            <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
              <Field label="Nom affiché"><input className={inputCls} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
              <Field label="Email"><input className={inputCls} value={me?.email ?? ""} disabled /></Field>
              <div className="sm:col-span-2 pt-3 border-t border-pierre-100 text-sm font-semibold text-encre">Changer de mot de passe</div>
              <Field label="Mot de passe actuel" span={2}><input type="password" autoComplete="current-password" className={inputCls} value={profile.currentPassword} onChange={(e) => setProfile({ ...profile, currentPassword: e.target.value })} /></Field>
              <Field label="Nouveau mot de passe" help="10 caractères minimum"><input type="password" autoComplete="new-password" className={inputCls} value={profile.newPassword} onChange={(e) => setProfile({ ...profile, newPassword: e.target.value })} /></Field>
              <Field label="Confirmation"><input type="password" autoComplete="new-password" className={inputCls} value={profile.confirm} onChange={(e) => setProfile({ ...profile, confirm: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Button variant="primary" loading={saving} onClick={saveProfile}><Save size={13} /> Mettre à jour mon compte</Button></div>
            </div>
          )}

          {tab === "journal" && (
            !log ? <Loading /> : (
              <div className="divide-y divide-pierre-100 -my-2">
                {log.map((l) => (
                  <div key={l.id} className="py-2.5 flex items-start justify-between gap-4 text-sm">
                    <p className="text-brun-700"><span className="font-semibold text-encre">{l.actor}</span> {l.action} <span className="font-medium">« {l.target} »</span>{l.detail && <span className="text-pierre"> — {l.detail}</span>}</p>
                    <span className="text-xs text-pierre whitespace-nowrap">{fmtDate(l.createdAt, true)}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </fieldset>
      </div>
    </div>
  );
}
