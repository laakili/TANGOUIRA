"use client";
import { useMemo, useState } from "react";
import { Star, CheckCircle, XCircle, Trash2, MessageSquare } from "lucide-react";
import { useAdminCollection, fmtDate } from "@/lib/client/api";
import { PageHeader, StatGrid, Badge, SearchBox, Select, Loading, Empty, Pager, usePager, Confirm, ExportButton, card, cardShadow } from "@/components/admin/ui";
import type { Review, Testimonial } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = { destination: "Destination", product: "Produit", accommodation: "Hébergement", activity: "Activité", restaurant: "Restaurant", tour: "Visite 360°", itinerary: "Itinéraire" };

export default function AdminAvis() {
  const { rows, loading, update, remove } = useAdminCollection<Review>("reviews", { order: "recent" });
  const tst = useAdminCollection<Testimonial>("testimonials");
  const [status, setStatus] = useState("en attente");
  const [type, setType] = useState("Tous les types");
  const [stars, setStars] = useState("Toutes les notes");
  const [q, setQ] = useState("");
  const [del, setDel] = useState<Review | null>(null);

  const filtered = useMemo(() => rows.filter((r) =>
    (status === "Tous les statuts" || r.status === status) &&
    (type === "Tous les types" || TYPE_LABEL[r.targetType] === type) &&
    (stars === "Toutes les notes" || r.rating === Number(stars[0])) &&
    (!q || `${r.author} ${r.comment} ${r.targetName}`.toLowerCase().includes(q.toLowerCase()))), [rows, status, type, stars, q]);
  const pager = usePager(filtered, 10);
  const pub = rows.filter((r) => r.status === "publié");
  const avg = pub.reduce((s, r) => s + r.rating, 0) / Math.max(1, pub.length);

  const promote = async (r: Review) => {
    await tst.create({ name: r.author, country: r.country ?? "", flag: "🌍", avatar: "", rating: r.rating, text: r.comment, tour: r.targetName ?? "", approved: true }, "Ajouté aux témoignages de la page d'accueil");
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Avis & modération" subtitle={`${rows.length} avis · note moyenne ${avg.toFixed(2)} / 5`}><ExportButton collection="reviews" /></PageHeader>
      {!loading && <StatGrid items={[
        { label: "À modérer", value: rows.filter((r) => r.status === "en attente").length, color: "#C49A3C" },
        { label: "Publiés", value: pub.length, color: "#1E6B5A" },
        { label: "Note moyenne", value: avg.toFixed(1), color: "#9B2419" },
        { label: "Témoignages accueil", value: tst.rows.filter((t) => t.approved !== false).length, color: "#2563EB" },
      ]} />}

      <div className={`${card} overflow-hidden`} style={cardShadow}>
        <div className="p-4 border-b border-pierre-100 flex flex-col sm:flex-row flex-wrap gap-3">
          <SearchBox value={q} onChange={setQ} placeholder="Auteur, contenu, élément noté…" />
          <Select label="Statut" value={status} onChange={(v) => { setStatus(v); pager.setPage(1); }} options={["Tous les statuts", "en attente", "publié", "rejeté"]} />
          <Select label="Type" value={type} onChange={(v) => { setType(v); pager.setPage(1); }} options={["Tous les types", ...Object.values(TYPE_LABEL)]} />
          <Select label="Note" value={stars} onChange={(v) => { setStars(v); pager.setPage(1); }} options={["Toutes les notes", "5 étoiles", "4 étoiles", "3 étoiles", "2 étoiles", "1 étoile"]} />
        </div>
        {loading ? <Loading /> : filtered.length === 0 ? <Empty text={status === "en attente" ? "Aucun avis en attente : tout est modéré 🎉" : "Aucun avis"} /> : (
          <>
            <div className="divide-y divide-pierre-100">
              {pager.slice.map((r) => (
                <div key={r.id} className="p-5 flex flex-col md:flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={13} className={i <= r.rating ? "fill-or text-or" : "text-pierre-200"} />)}</span>
                      <span className="font-semibold text-encre text-sm">{r.author}</span>
                      <span className="text-xs text-pierre">{r.country} · {fmtDate(r.createdAt)}</span>
                      <Badge value={r.status} />
                    </div>
                    {r.title && <p className="font-semibold text-sm text-encre">{r.title}</p>}
                    <p className="text-sm text-brun-700 leading-relaxed">{r.comment}</p>
                    <p className="text-xs text-pierre mt-1.5">{TYPE_LABEL[r.targetType]} : <span className="font-medium text-brun-700">{r.targetName}</span></p>
                  </div>
                  <div className="flex md:flex-col gap-1.5 flex-shrink-0">
                    {r.status !== "publié" && <button onClick={() => update(r.id, { status: "publié" }, "Avis publié")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-vert bg-[#E6F3F0] hover:opacity-80"><CheckCircle size={12} /> Publier</button>}
                    {r.status !== "rejeté" && <button onClick={() => update(r.id, { status: "rejeté" }, "Avis rejeté")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rouge bg-[#FEF1EF] hover:opacity-80"><XCircle size={12} /> Rejeter</button>}
                    {r.status === "publié" && r.rating >= 4 && <button onClick={() => promote(r)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#8A6A1F] bg-[#FDF8EE] hover:opacity-80"><MessageSquare size={12} /> Témoignage</button>}
                    <button onClick={() => setDel(r)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-pierre hover:bg-pierre-100"><Trash2 size={12} /> Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
            <Pager {...pager} unit="avis" />
          </>
        )}
      </div>
      <Confirm open={!!del} onClose={() => setDel(null)} message="Supprimer définitivement cet avis ?" onConfirm={async () => { if (del) await remove(del.id, "Avis supprimé"); }} />
    </div>
  );
}
