"use client";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtCompact, fmtDate } from "@/lib/client/api";
import { Star } from "lucide-react";
import type { Post } from "@/lib/types";

type Row = Post & { [k: string]: unknown };
const CATS = ["Guide", "Aventure", "Gastronomie", "Artisanat", "CDM 2030", "Découverte"];

export default function AdminBlog() {
  return (
    <CrudPage<Row>
      collection="posts"
      title="Blog & Guides"
      singular="Article"
      order="recent"
      subtitle={(rows) => `${rows.filter((r) => r.status === "publié").length} articles publiés · ${rows.filter((r) => r.status !== "publié").length} brouillons`}
      search={(r) => `${r.title} ${r.author} ${r.category} ${(r.tags ?? []).join(" ")}`}
      filters={[
        { label: "Catégorie", all: "Toutes catégories", options: CATS, get: (r) => r.category },
        { label: "Statut", all: "Tous les statuts", options: ["publié", "brouillon", "en révision"], get: (r) => r.status },
      ]}
      stats={(rows) => [
        { label: "Articles", value: rows.length, color: "#9B2419" },
        { label: "Publiés", value: rows.filter((r) => r.status === "publié").length, color: "#1E6B5A" },
        { label: "Lectures", value: fmtCompact(rows.reduce((s, r) => s + (r.views ?? 0), 0)), color: "#C49A3C" },
        { label: "Brouillons", value: rows.filter((r) => r.status !== "publié").length, color: "#2563EB" },
      ]}
      publicHref={(r) => (r.status === "publié" ? `/blog/${r.slug}` : null)}
      extraActions={(r, { update }) => (
        <button onClick={() => update(r.id, { featured: !r.featured }, r.featured ? "Retiré de la une" : "Mis à la une")} title={r.featured ? "Retirer de la une" : "Mettre à la une"} className="p-1.5 rounded-lg hover:bg-pierre-100">
          <Star size={13} className={r.featured ? "fill-or text-or" : "text-pierre"} />
        </button>
      )}
      columns={[
        { label: "Article", render: (r) => (
          <div className="flex items-center gap-3">
            <Thumb src={r.image} alt={r.title} />
            <div className="min-w-0">
              <div className="font-semibold text-encre truncate max-w-[320px]">{r.title}</div>
              <div className="text-xs text-pierre">{r.author} · {r.readTime}</div>
            </div>
          </div>
        ) },
        { label: "Catégorie", hide: "md", render: (r) => <span className="text-xs">{r.category}</span> },
        { label: "Publication", hide: "lg", render: (r) => <span className="text-xs">{fmtDate(r.publishedAt)}</span> },
        { label: "Lectures", hide: "lg", render: (r) => <span className="text-xs font-semibold">{fmtCompact(r.views ?? 0)}</span> },
        { label: "Statut", render: (r) => <Badge value={r.status} /> },
      ]}
      defaults={{ status: "brouillon", category: "Guide", author: "Équipe TANGOUIRA", readTime: "5 min", views: 0, tags: [], publishedAt: new Date().toISOString().slice(0, 10) } as Partial<Row>}
      fields={[
        { name: "title", label: "Titre", required: true, span: 2 },
        { name: "slug", label: "Slug (URL)", help: "Généré depuis le titre si vide" },
        { name: "category", label: "Catégorie", type: "select", options: CATS, required: true },
        { name: "author", label: "Auteur", required: true },
        { name: "readTime", label: "Temps de lecture" },
        { name: "publishedAt", label: "Date de publication", type: "date" },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon", "en révision"], required: true },
        { name: "image", label: "Image de couverture", type: "image", required: true },
        { name: "excerpt", label: "Chapô", type: "textarea", required: true },
        { name: "content", label: "Contenu (Markdown : ## titre, **gras**)", type: "markdown", required: true },
        { name: "tags", label: "Mots-clés", type: "tags", span: 2 },
        { name: "featured", label: "À la une", type: "checkbox" },
      ]}
    />
  );
}
