"use client";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtCompact } from "@/lib/client/api";
import { Star, Globe } from "lucide-react";
import type { Destination } from "@/lib/types";

type Row = Destination & { status?: string; [k: string]: unknown };

const REGIONS = ["Fès-Meknès", "Marrakech-Safi", "Tanger-Tétouan-Al Hoceïma", "Drâa-Tafilalet", "Souss-Massa", "Rabat-Salé-Kénitra", "Casablanca-Settat", "Oriental", "Béni Mellal-Khénifra", "Guelmim-Oued Noun", "Laâyoune-Sakia El Hamra", "Dakhla-Oued Ed-Dahab"];

export default function AdminDestinations() {
  return (
    <CrudPage<Row>
      collection="destinations"
      title="Destinations"
      singular="Destination"
      subtitle={(rows) => `${rows.length} destinations · ${rows.filter((r) => r.unesco).length} sites UNESCO`}
      sortable
      search={(r) => `${r.name} ${r.region} ${r.tagline}`}
      filters={[
        { label: "Région", all: "Toutes les régions", options: REGIONS, get: (r) => r.region },
        { label: "Statut", all: "Tous les statuts", options: ["publié", "brouillon", "en révision"], get: (r) => r.status ?? "publié" },
      ]}
      stats={(rows) => [
        { label: "Total", value: rows.length, color: "#9B2419" },
        { label: "Publiées", value: rows.filter((r) => (r.status ?? "publié") === "publié").length, color: "#1E6B5A" },
        { label: "UNESCO", value: rows.filter((r) => r.unesco).length, color: "#C49A3C" },
        { label: "Vues cumulées", value: fmtCompact(rows.reduce((s, r) => s + (r.viewCount ?? 0), 0)), color: "#2563EB" },
      ]}
      publicHref={(r) => `/explorer/destinations/${r.slug}`}
      columns={[
        { label: "Destination", render: (r) => (
          <div className="flex items-center gap-3">
            <Thumb src={r.image} alt={r.name} />
            <div className="min-w-0">
              <div className="font-semibold text-encre flex items-center gap-1.5">{r.name}{r.unesco && <Globe size={11} className="text-or" aria-label="UNESCO" />}</div>
              <div className="text-xs text-pierre truncate max-w-[220px]">{r.tagline}</div>
            </div>
          </div>
        ) },
        { label: "Région", hide: "md", render: (r) => <span className="text-xs text-brun-700">{r.region}</span> },
        { label: "Note", hide: "lg", render: (r) => <span className="flex items-center gap-1 text-xs font-semibold"><Star size={11} className="fill-or text-or" />{r.rating} <span className="text-pierre font-normal">({r.reviewCount})</span></span> },
        { label: "Vues", hide: "lg", render: (r) => <span className="text-xs">{fmtCompact(r.viewCount ?? 0)}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ status: "brouillon", unesco: false, rating: 0, reviewCount: 0, viewCount: 0, favoriteCount: 0, images: [], highlights: [], category: [], coordinates: { lat: 31.79, lng: -7.09 }, practicalInfo: { entryFee: "", hours: "", bestTime: "", transport: "" }, weather: { temp: 22, condition: "Ensoleillé" } } as Partial<Row>}
      fields={[
        { name: "name", label: "Nom", required: true },
        { name: "nameAr", label: "Nom en arabe" },
        { name: "slug", label: "Slug (URL)", help: "Généré automatiquement si vide" },
        { name: "region", label: "Région", type: "select", options: REGIONS, required: true },
        { name: "tagline", label: "Accroche", span: 2, required: true },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "image", label: "Image principale", type: "image", required: true },
        { name: "images", label: "Galerie", type: "images" },
        { name: "highlights", label: "Incontournables", type: "tags", span: 2 },
        { name: "category", label: "Catégories", type: "tags", placeholder: "culture, désert, balnéaire…" },
        { name: "bestSeason", label: "Meilleure saison" },
        { name: "coordinates.lat", label: "Latitude", type: "number", min: 20, max: 36 },
        { name: "coordinates.lng", label: "Longitude", type: "number", min: -18, max: 0 },
        { name: "practicalInfo.entryFee", label: "Tarif d'entrée" },
        { name: "practicalInfo.hours", label: "Horaires" },
        { name: "practicalInfo.bestTime", label: "Meilleur moment" },
        { name: "practicalInfo.transport", label: "Transport" },
        { name: "weather.temp", label: "Température moyenne (°C)", type: "number" },
        { name: "weather.condition", label: "Climat" },
        { name: "rating", label: "Note moyenne", type: "number", min: 0, max: 5, step: 0.1 },
        { name: "unesco", label: "Patrimoine UNESCO", type: "checkbox" },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon", "en révision"], required: true },
      ]}
    />
  );
}
