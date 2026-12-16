"use client";
import CrudPage from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtMAD, fmtDate, timeAgo } from "@/lib/client/api";
import { Ban, CheckCircle } from "lucide-react";
import type { User } from "@/lib/types";

type Row = User & { [k: string]: unknown };
const ROLES = ["voyageur", "artisan", "partenaire", "moderator", "admin", "super_admin"];
const ROLE_LABEL: Record<string, string> = { voyageur: "Voyageur", artisan: "Artisan", partenaire: "Partenaire", moderator: "Modérateur", admin: "Administrateur", super_admin: "Super admin" };
const ROLE_COLOR: Record<string, string> = { super_admin: "#9B2419", admin: "#9B2419", moderator: "#7C3AED", artisan: "#C49A3C", partenaire: "#1E6B5A", voyageur: "#2563EB" };

export default function AdminUsers() {
  return (
    <CrudPage<Row>
      collection="users"
      title="Utilisateurs"
      singular="Utilisateur"
      order="recent"
      pageSize={15}
      subtitle={(rows) => `${rows.length} comptes · ${rows.filter((r) => r.role === "voyageur").length} voyageurs`}
      search={(r) => `${r.name} ${r.email} ${r.country} ${r.city ?? ""}`}
      filters={[
        { label: "Rôle", all: "Tous les rôles", options: ROLES, get: (r) => r.role },
        { label: "Statut", all: "Tous les statuts", options: ["actif", "en attente", "suspendu"], get: (r) => r.status },
        { label: "Pays", all: "Tous les pays", options: [], get: (r) => r.country },
      ]}
      stats={(rows) => {
        const month = Date.now() - 30 * 86_400_000;
        return [
          { label: "Comptes", value: rows.length, color: "#9B2419" },
          { label: "Inscrits (30 j)", value: rows.filter((r) => Date.parse(r.createdAt ?? "") > month).length, color: "#1E6B5A" },
          { label: "Actifs (30 j)", value: rows.filter((r) => Date.parse(r.lastLoginAt ?? "") > month).length, color: "#C49A3C" },
          { label: "Suspendus", value: rows.filter((r) => r.status === "suspendu").length, color: "#2563EB" },
        ];
      }}
      extraActions={(r, { update }) => r.status === "suspendu" ? (
        <button onClick={() => update(r.id, { status: "actif" }, `${r.name} réactivé`)} className="p-1.5 rounded-lg text-vert hover:bg-[#E6F3F0]" title="Réactiver"><CheckCircle size={13} /></button>
      ) : (
        <button onClick={() => update(r.id, { status: "suspendu" }, `${r.name} suspendu`)} className="p-1.5 rounded-lg text-pierre hover:text-rouge hover:bg-[#FEF1EF]" title="Suspendre"><Ban size={13} /></button>
      )}
      columns={[
        { label: "Utilisateur", render: (r) => (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: ROLE_COLOR[r.role] }}>{r.avatar ?? r.name.charAt(0)}</div>
            <div className="min-w-0"><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre truncate max-w-[220px]">{r.email}</div></div>
          </div>
        ) },
        { label: "Rôle", render: (r) => <span className="text-xs font-bold" style={{ color: ROLE_COLOR[r.role] }}>{ROLE_LABEL[r.role]}</span> },
        { label: "Pays", hide: "md", render: (r) => <span className="text-xs">{r.country}</span> },
        { label: "Activité", hide: "lg", render: (r) => <span className="text-xs">{r.bookings ?? 0} rés. · {fmtMAD(r.spent ?? 0)}</span> },
        { label: "Inscription", hide: "lg", render: (r) => <span className="text-xs" title={`Dernière connexion ${timeAgo(r.lastLoginAt)}`}>{fmtDate(r.createdAt)}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status} /> },
      ]}
      defaults={{ role: "voyageur", status: "actif", country: "Maroc", language: "fr", points: 0, bookings: 0, spent: 0 } as Partial<Row>}
      fields={[
        { name: "name", label: "Nom complet", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "password", label: "Mot de passe", type: "password", help: "8 caractères minimum. Laisser vide pour ne pas changer." },
        { name: "role", label: "Rôle", type: "select", options: ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] })), required: true },
        { name: "status", label: "Statut", type: "select", options: ["actif", "en attente", "suspendu"], required: true },
        { name: "country", label: "Pays" },
        { name: "city", label: "Ville" },
        { name: "phone", label: "Téléphone" },
        { name: "language", label: "Langue", type: "select", options: ["fr", "ar", "en", "es"] },
        { name: "points", label: "Points fidélité", type: "number", min: 0 },
      ]}
      validate={(d) => (d.password && String(d.password).length < 8 ? "Le mot de passe doit contenir au moins 8 caractères" : null)}
    />
  );
}
