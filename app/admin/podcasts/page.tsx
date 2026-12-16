"use client";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtCompact } from "@/lib/client/api";
import type { PodcastItem } from "@/lib/types";

type Row = PodcastItem & { [k: string]: unknown };

export default function AdminPodcasts() {
  return (
    <CrudPage<Row>
      collection="podcasts"
      title="Podcasts"
      singular="Podcast"
      subtitle={(rows) => `${rows.length} séries · ${rows.reduce((s, r) => s + r.episodes, 0)} épisodes`}
      sortable
      search={(r) => `${r.title} ${r.series} ${r.host ?? ""}`}
      filters={[{ label: "Série", all: "Toutes les séries", options: ["Villes Impériales", "Artisanat Marocain", "Gastronomie", "Musiques du Maroc", "Patrimoine", "Coupe du Monde 2030"], get: (r) => r.series }]}
      stats={(rows) => [
        { label: "Podcasts", value: rows.length, color: "#9B2419" },
        { label: "Épisodes", value: rows.reduce((s, r) => s + r.episodes, 0), color: "#C49A3C" },
        { label: "Écoutes", value: fmtCompact(rows.reduce((s, r) => s + (r.listens ?? 0), 0)), color: "#1E6B5A" },
        { label: "Publiés", value: rows.filter((r) => (r.status ?? "publié") === "publié").length, color: "#2563EB" },
      ]}
      publicHref={() => "/podcasts"}
      columns={[
        { label: "Podcast", render: (r) => (
          <div className="flex items-center gap-3">
            <Thumb src={r.image} alt={r.title} />
            <div className="min-w-0">
              <div className="font-semibold text-encre truncate max-w-[300px]">{r.title}</div>
              <div className="text-xs text-pierre">{r.series} · {r.host ?? "—"}</div>
            </div>
          </div>
        ) },
        { label: "Épisodes", hide: "md", render: (r) => <span className="text-xs">{r.episodes} × {r.duration}</span> },
        { label: "Écoutes", hide: "md", render: (r) => <span className="text-xs font-semibold">{fmtCompact(r.listens ?? 0)}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ episodes: 1, listens: 0, status: "brouillon" } as Partial<Row>}
      fields={[
        { name: "title", label: "Titre", required: true, span: 2 },
        { name: "series", label: "Série", required: true },
        { name: "host", label: "Animateur·rice" },
        { name: "duration", label: "Durée d'un épisode", placeholder: "35 min", required: true },
        { name: "episodes", label: "Nombre d'épisodes", type: "number", min: 1 },
        { name: "image", label: "Visuel", type: "image", required: true },
        { name: "audioUrl", label: "URL audio (MP3)", type: "url", span: 2 },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}
