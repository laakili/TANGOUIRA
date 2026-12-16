"use client";
import CrudPage from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtDate } from "@/lib/client/api";
import type { Partner } from "@/lib/types";

type Row = Partner & { [k: string]: unknown };
const CATS = ["Institutionnel", "Transport", "Hébergement", "Technologie", "Artisanat", "Événementiel", "Paiement", "Activités"];

export default function AdminPartenaires() {
  return (
    <CrudPage<Row>
      collection="partners"
      title="Partenaires"
      singular="Partenaire"
      subtitle={(rows) => `${rows.filter((r) => r.status === "actif").length} partenaires actifs`}
      sortable
      search={(r) => `${r.name} ${r.description} ${r.category}`}
      filters={[
        { label: "Catégorie", all: "Toutes catégories", options: CATS, get: (r) => r.category },
        { label: "Statut", all: "Tous les statuts", options: ["actif", "en négociation", "inactif"], get: (r) => r.status },
      ]}
      stats={(rows) => [
        { label: "Partenaires", value: rows.length, color: "#9B2419" },
        { label: "Actifs", value: rows.filter((r) => r.status === "actif").length, color: "#1E6B5A" },
        { label: "En négociation", value: rows.filter((r) => r.status === "en négociation").length, color: "#C49A3C" },
        { label: "Commission moy.", value: `${(rows.filter((r) => r.commission).reduce((s, r) => s + (r.commission ?? 0), 0) / Math.max(1, rows.filter((r) => r.commission).length)).toFixed(1)} %`, color: "#2563EB" },
      ]}
      publicHref={() => "/partenaires"}
      columns={[
        { label: "Partenaire", render: (r) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FAF8F4] border border-pierre-200 flex items-center justify-center text-xl">{r.logo}</div>
            <div><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre">{r.description}</div></div>
          </div>
        ) },
        { label: "Catégorie", hide: "md", render: (r) => <span className="text-xs">{r.category}</span> },
        { label: "Depuis", hide: "lg", render: (r) => <span className="text-xs">{fmtDate(r.since)}</span> },
        { label: "Commission", hide: "lg", render: (r) => <span className="text-xs">{r.commission ? `${r.commission} %` : "—"}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status} /> },
      ]}
      defaults={{ status: "en négociation", logo: "🤝", since: new Date().toISOString().slice(0, 10), category: "Hébergement" } as Partial<Row>}
      fields={[
        { name: "name", label: "Nom", required: true },
        { name: "logo", label: "Logo (emoji)", help: "Un emoji représentatif" },
        { name: "description", label: "Description", required: true, span: 2 },
        { name: "category", label: "Catégorie", type: "select", options: CATS, required: true },
        { name: "status", label: "Statut", type: "select", options: ["actif", "en négociation", "inactif"], required: true },
        { name: "website", label: "Site web", type: "url" },
        { name: "contact", label: "Email de contact", type: "email" },
        { name: "since", label: "Partenaire depuis", type: "date" },
        { name: "commission", label: "Commission (%)", type: "number", min: 0, max: 50, step: 0.5 },
      ]}
    />
  );
}
