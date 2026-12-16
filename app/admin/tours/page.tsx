"use client";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtCompact } from "@/lib/client/api";
import { Headphones, Globe, Video, Camera } from "lucide-react";
import type { VirtualTour } from "@/lib/types";

type Row = VirtualTour & { status?: string; [k: string]: unknown };

export default function AdminTours() {
  return (
    <CrudPage<Row>
      collection="tours"
      title="Visites 360°"
      singular="Visite 360°"
      subtitle={(rows) => `${rows.length} visites virtuelles · ${fmtCompact(rows.reduce((s, r) => s + r.viewCount, 0))} vues`}
      sortable
      search={(r) => `${r.title} ${r.destinationName}`}
      filters={[
        { label: "Ville", all: "Toutes les villes", options: [], get: (r) => r.destinationName },
        { label: "Format", all: "Tous les formats", options: ["360_photo", "360_video"], get: (r) => r.type },
      ]}
      stats={(rows) => {
        const views = rows.reduce((s, r) => s + r.viewCount, 0);
        return [
          { label: "Total", value: rows.length, color: "#9B2419" },
          { label: "Vidéos 360°", value: rows.filter((r) => r.type === "360_video").length, color: "#1E6B5A" },
          { label: "Vues totales", value: fmtCompact(views), color: "#C49A3C" },
          { label: "Vues / visite", value: fmtCompact(Math.round(views / Math.max(1, rows.length))), color: "#2563EB" },
        ];
      }}
      publicHref={(r) => `/360/visites/${r.id}`}
      columns={[
        { label: "Visite", render: (r) => (
          <div className="flex items-center gap-3">
            <Thumb src={r.thumbnail} alt={r.title} />
            <div className="min-w-0">
              <div className="font-semibold text-encre truncate max-w-[280px]">{r.title}</div>
              <div className="text-xs text-pierre">{r.destinationName}</div>
            </div>
          </div>
        ) },
        { label: "Format", hide: "md", render: (r) => <span className="inline-flex items-center gap-1 text-xs">{r.type === "360_video" ? <><Video size={12} /> Vidéo {r.duration}</> : <><Camera size={12} /> Photo</>}</span> },
        { label: "Options", hide: "lg", render: (r) => <span className="flex gap-2 text-pierre">{r.audioguide && <Headphones size={13} aria-label="Audioguide" />}{r.unesco && <Globe size={13} className="text-or" aria-label="UNESCO" />}<span className="text-xs">{r.hotspots?.length ?? 0} points</span></span> },
        { label: "Vues", render: (r) => <span className="text-xs font-semibold">{fmtCompact(r.viewCount)}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ type: "360_photo", viewCount: 0, unesco: false, audioguide: false, hotspots: [], status: "brouillon" } as Partial<Row>}
      fields={[
        { name: "title", label: "Titre", required: true, span: 2 },
        { name: "destinationName", label: "Ville / destination", required: true },
        { name: "destinationId", label: "ID destination", help: "Identifiant de la destination liée" },
        { name: "type", label: "Format", type: "select", required: true, options: [{ value: "360_photo", label: "Photo 360°" }, { value: "360_video", label: "Vidéo 360°" }] },
        { name: "duration", label: "Durée (vidéo)", placeholder: "4:32" },
        { name: "thumbnail", label: "Vignette", type: "image", required: true },
        { name: "panoramaUrl", label: "Panorama équirectangulaire", type: "url", span: 2, help: "Image 2:1 utilisée par la visionneuse 360°" },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "audioguide", label: "Audioguide", type: "checkbox" },
        { name: "unesco", label: "Site UNESCO", type: "checkbox" },
        { name: "viewCount", label: "Vues", type: "number", min: 0 },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}
