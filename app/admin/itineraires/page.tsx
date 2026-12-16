"use client";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { Sparkles, Star } from "lucide-react";
import type { Itinerary } from "@/lib/types";

type Row = Itinerary & { status?: string; bookings?: number; userId?: string; [k: string]: unknown };
const BUDGETS = ["economique", "moyen", "premium", "luxe"];

export default function AdminItineraires() {
  return (
    <CrudPage<Row>
      collection="itineraries"
      title="Itinéraires"
      singular="Itinéraire"
      subtitle={(rows) => `${rows.filter((r) => !r.userId).length} circuits catalogue · ${rows.filter((r) => r.userId).length} générés par les voyageurs`}
      sortable
      search={(r) => `${r.title} ${r.destinations.join(" ")} ${r.interests.join(" ")}`}
      filters={[
        { label: "Budget", all: "Tous les budgets", options: BUDGETS, get: (r) => r.budget },
        { label: "Origine", all: "Toutes origines", options: ["Catalogue", "Voyageur"], get: (r) => (r.userId ? "Voyageur" : "Catalogue") },
      ]}
      stats={(rows) => [
        { label: "Circuits", value: rows.length, color: "#9B2419" },
        { label: "Générés par IA", value: rows.filter((r) => r.generatedByAI).length, color: "#C49A3C" },
        { label: "Durée moyenne", value: `${Math.round(rows.reduce((s, r) => s + r.days, 0) / Math.max(1, rows.length))} j`, color: "#1E6B5A" },
        { label: "Réservations", value: rows.reduce((s, r) => s + (r.bookings ?? 0), 0), color: "#2563EB" },
      ]}
      publicHref={(r) => `/itineraires/${r.id}`}
      columns={[
        { label: "Itinéraire", render: (r) => (
          <div className="flex items-center gap-3">
            <Thumb src={r.image} alt={r.title} />
            <div className="min-w-0">
              <div className="font-semibold text-encre truncate max-w-[280px] flex items-center gap-1">{r.generatedByAI && <Sparkles size={11} className="text-or" />}{r.title}</div>
              <div className="text-xs text-pierre truncate max-w-[280px]">{r.destinations.join(" → ")}</div>
            </div>
          </div>
        ) },
        { label: "Durée", render: (r) => <span className="text-xs font-semibold">{r.days} jours</span> },
        { label: "Budget", hide: "md", render: (r) => <span className="text-xs capitalize">{r.budget}</span> },
        { label: "Note", hide: "lg", render: (r) => <span className="flex items-center gap-1 text-xs"><Star size={11} className="fill-or text-or" />{r.rating}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ budget: "moyen", days: 7, interests: [], destinations: [], highlights: [], generatedByAI: false, rating: 4.5, status: "brouillon" } as Partial<Row>}
      fields={[
        { name: "title", label: "Titre", required: true, span: 2 },
        { name: "days", label: "Durée (jours)", type: "number", min: 1, max: 30, required: true },
        { name: "budget", label: "Budget", type: "select", options: BUDGETS, required: true },
        { name: "destinations", label: "Étapes", type: "tags", span: 2, placeholder: "Fès, Meknès, Rabat" },
        { name: "interests", label: "Centres d'intérêt", type: "tags", span: 2 },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "highlights", label: "Points forts", type: "tags", span: 2 },
        { name: "image", label: "Image", type: "image", required: true },
        { name: "rating", label: "Note", type: "number", min: 0, max: 5, step: 0.1 },
        { name: "generatedByAI", label: "Généré par IA", type: "checkbox" },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}
