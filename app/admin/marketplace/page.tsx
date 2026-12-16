"use client";
import { useMemo, useState } from "react";
import { Package, ShoppingCart, Users, Eye, Truck, CheckCircle, XCircle, BadgeCheck } from "lucide-react";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { useAdminCollection, fmtMAD, fmtDate, fmtNum } from "@/lib/client/api";
import {
  PageHeader, StatGrid, Badge, Modal, Button, ExportButton, SearchBox, Select, Loading, Empty, Pager, usePager, Field, inputCls, card, cardShadow,
} from "@/components/admin/ui";
import type { Product, Order, OrderStatus, Artisan } from "@/lib/types";

type Tab = "produits" | "commandes" | "artisans";
type P = Product & { status?: string; sales?: number; [k: string]: unknown };
type Ar = Artisan & { [k: string]: unknown };
const CATS = ["Zellige & Poterie", "Textile & Mode", "Maroquinerie", "Épices & Cosmétiques", "Tapis & Textile", "Décoration & Métal", "Bois & Marqueterie"];
const ORDER_STATUSES: OrderStatus[] = ["en attente", "en préparation", "expédiée", "livrée", "annulée"];
const urlParam = (k: string) => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get(k) ?? "" : "");

function Produits() {
  return (
    <CrudPage<P> collection="products" title="Produits" singular="Produit" sortable
      subtitle={(rows) => `${rows.length} produits · ${rows.filter((r) => r.stock <= 5).length} en stock faible`}
      search={(r) => `${r.name} ${r.artisanName} ${r.cooperative} ${r.category} ${r.region}`}
      filters={[
        { label: "Catégorie", all: "Toutes catégories", options: CATS, get: (r) => r.category },
        { label: "Stock", all: "Tous les stocks", options: ["En stock", "Stock faible (≤ 5)", "Rupture"], get: (r) => (r.stock === 0 ? "Rupture" : r.stock <= 5 ? "Stock faible (≤ 5)" : "En stock") },
      ]}
      stats={(rows) => [
        { label: "Produits", value: rows.length, color: "#9B2419" },
        { label: "Unités en stock", value: fmtNum(rows.reduce((s, r) => s + r.stock, 0)), color: "#1E6B5A" },
        { label: "Ventes cumulées", value: fmtNum(rows.reduce((s, r) => s + (r.sales ?? 0), 0)), color: "#C49A3C" },
        { label: "Stock faible", value: rows.filter((r) => r.stock <= 5).length, color: "#2563EB" },
      ]}
      publicHref={(r) => `/marketplace/produit/${r.id}`}
      columns={[
        { label: "Produit", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.images?.[0]} alt={r.name} /><div className="min-w-0"><div className="font-semibold text-encre truncate max-w-[280px]">{r.name}</div><div className="text-xs text-pierre">{r.artisanName} · {r.region}</div></div></div> },
        { label: "Catégorie", hide: "lg", render: (r) => <span className="text-xs">{r.category}</span> },
        { label: "Prix", render: (r) => <span className="text-xs font-bold whitespace-nowrap">{fmtMAD(r.price)}</span> },
        { label: "Stock", render: (r) => <span className={`text-xs font-bold ${r.stock === 0 ? "text-rouge" : r.stock <= 5 ? "text-or" : "text-vert"}`}>{r.stock}</span> },
        { label: "Ventes", hide: "md", render: (r) => <span className="text-xs">{r.sales ?? 0}</span> },
        { label: "Statut", hide: "md", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ currency: "MAD", images: [], tags: [], rating: 0, reviewCount: 0, stock: 10, sales: 0, deliveryMorocco: "2-4 jours", deliveryEurope: "7-10 jours", status: "brouillon", category: CATS[0] } as Partial<P>}
      fields={[
        { name: "name", label: "Nom du produit", required: true, span: 2 },
        { name: "nameAr", label: "Nom en arabe" },
        { name: "category", label: "Catégorie", type: "select", options: CATS, required: true },
        { name: "price", label: "Prix (MAD)", type: "number", min: 0, required: true },
        { name: "stock", label: "Stock", type: "number", min: 0, required: true },
        { name: "artisanId", label: "ID artisan", help: "a1 à a9 — voir l'onglet Artisans" },
        { name: "artisanName", label: "Artisan", required: true },
        { name: "cooperative", label: "Coopérative" },
        { name: "region", label: "Région / ville", required: true },
        { name: "images", label: "Photos", type: "images", required: true },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "story", label: "Histoire de la pièce", type: "textarea" },
        { name: "tags", label: "Étiquettes", type: "tags", span: 2 },
        { name: "deliveryMorocco", label: "Livraison Maroc" },
        { name: "deliveryEurope", label: "Livraison Europe" },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}

function Commandes() {
  const { rows, loading, update } = useAdminCollection<Order>("orders", { order: "recent" });
  const [q, setQ] = useState(() => urlParam("q"));
  const [status, setStatus] = useState("Tous les statuts");
  const [detail, setDetail] = useState<Order | null>(null);
  const [tracking, setTracking] = useState("");

  const filtered = useMemo(() => rows.filter((o) =>
    (status === "Tous les statuts" || o.status === status) &&
    (!q || `${o.ref} ${o.customerName} ${o.email} ${o.city} ${o.country}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, status]);
  const pager = usePager(filtered, 15);
  const valid = rows.filter((o) => o.status !== "annulée");

  const advance = async (o: Order, s: OrderStatus, extra: Partial<Order> = {}) => {
    const row = await update(o.id, { status: s, ...extra }, `Commande ${o.ref} : ${s}`);
    if (detail?.id === o.id) setDetail(row);
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Commandes" subtitle={`${fmtNum(rows.length)} commandes marketplace`}><ExportButton collection="orders" /></PageHeader>
      {!loading && <StatGrid items={[
        { label: "Commandes", value: fmtNum(valid.length), color: "#9B2419" },
        { label: "À traiter", value: rows.filter((o) => o.status === "en attente" || o.status === "en préparation").length, color: "#C49A3C" },
        { label: "En transit", value: rows.filter((o) => o.status === "expédiée").length, color: "#2563EB" },
        { label: "Panier moyen", value: fmtMAD(valid.reduce((s, o) => s + o.total, 0) / Math.max(1, valid.length)), color: "#1E6B5A" },
      ]} />}
      <div className={`${card} overflow-hidden`} style={cardShadow}>
        <div className="p-4 border-b border-pierre-100 flex flex-col sm:flex-row gap-3">
          <SearchBox value={q} onChange={(v) => { setQ(v); pager.setPage(1); }} placeholder="Référence, client, ville…" />
          <Select label="Statut" value={status} onChange={(v) => { setStatus(v); pager.setPage(1); }} options={["Tous les statuts", ...ORDER_STATUSES]} />
        </div>
        {loading ? <Loading /> : filtered.length === 0 ? <Empty /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                  {["Réf.", "Client", "Articles", "Date", "Total", "Statut", ""].map((h, i) => <th key={i} className={`px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide ${i === 2 ? "hidden md:table-cell" : i === 3 ? "hidden lg:table-cell" : ""}`}>{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-pierre-100">
                  {pager.slice.map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAF8F4]">
                      <td className="px-4 py-3 text-xs font-bold text-pierre">{o.ref}</td>
                      <td className="px-4 py-3"><div className="font-semibold text-encre">{o.customerName}</div><div className="text-xs text-pierre">{o.city}, {o.country}</div></td>
                      <td className="px-4 py-3 hidden md:table-cell text-xs text-brun-700 max-w-[240px] truncate">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-xs">{fmtDate(o.createdAt)}</td>
                      <td className="px-4 py-3 font-bold whitespace-nowrap">{fmtMAD(o.total)}</td>
                      <td className="px-4 py-3"><Badge value={o.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {(o.status === "en attente") && <button onClick={() => advance(o, "en préparation")} className="p-1.5 rounded-lg text-vert hover:bg-[#E6F3F0]" title="Valider"><CheckCircle size={14} /></button>}
                          {o.status === "en préparation" && <button onClick={() => { setDetail(o); setTracking(o.trackingNumber ?? ""); }} className="p-1.5 rounded-lg text-[#2563EB] hover:bg-[#EFF6FF]" title="Expédier"><Truck size={14} /></button>}
                          {o.status === "expédiée" && <button onClick={() => advance(o, "livrée")} className="p-1.5 rounded-lg text-vert hover:bg-[#E6F3F0]" title="Marquer livrée"><Package size={14} /></button>}
                          {(o.status === "en attente" || o.status === "en préparation") && <button onClick={() => advance(o, "annulée")} className="p-1.5 rounded-lg text-rouge hover:bg-[#FEF1EF]" title="Annuler"><XCircle size={14} /></button>}
                          <button onClick={() => { setDetail(o); setTracking(o.trackingNumber ?? ""); }} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100" title="Détails"><Eye size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager {...pager} unit="commandes" />
          </>
        )}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} wide title={detail ? `Commande ${detail.ref}` : ""}
        footer={detail && <>
          <Button variant="outline" onClick={() => setDetail(null)}>Fermer</Button>
          {detail.status === "en préparation" && <Button variant="primary" onClick={() => advance(detail, "expédiée", { trackingNumber: tracking || `MA${Date.now().toString().slice(-9)}MA` })}><Truck size={13} /> Expédier</Button>}
        </>}>
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between"><Badge value={detail.status} /><span className="text-xs text-pierre">Passée le {fmtDate(detail.createdAt, true)} · {detail.paymentMethod}</span></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><div className="text-[11px] font-bold uppercase text-pierre">Client</div><div className="font-semibold">{detail.customerName}</div><div className="text-pierre">{detail.email}</div></div>
              <div><div className="text-[11px] font-bold uppercase text-pierre">Livraison</div><div>{detail.address}</div><div>{detail.city}, {detail.country}</div></div>
            </div>
            <div className="divide-y divide-pierre-100 border border-pierre-100 rounded-xl">
              {detail.items.map((l, i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                  <Thumb src={l.image} alt={l.name} />
                  <div className="flex-1 min-w-0"><div className="font-medium truncate">{l.name}</div><div className="text-xs text-pierre">{l.quantity} × {fmtMAD(l.price)}</div></div>
                  <div className="font-bold">{fmtMAD(l.price * l.quantity)}</div>
                </div>
              ))}
              <div className="p-3 text-right space-y-0.5">
                <div className="text-xs text-pierre">Sous-total {fmtMAD(detail.subtotal)} · Livraison {detail.shipping ? fmtMAD(detail.shipping) : "offerte"}</div>
                <div className="font-black text-encre">Total {fmtMAD(detail.total)}</div>
              </div>
            </div>
            {(detail.status === "en préparation" || detail.trackingNumber) && (
              <Field label="Numéro de suivi">
                <input className={inputCls} value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Généré automatiquement si vide" disabled={detail.status !== "en préparation"} />
              </Field>
            )}
            <Field label="Changer le statut">
              <select className={inputCls} value={detail.status} onChange={(e) => advance(detail, e.target.value as OrderStatus)}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Artisans() {
  return (
    <CrudPage<Ar> collection="artisans" title="Artisans & coopératives" singular="Artisan" sortable
      subtitle={(rows) => `${rows.length} artisans · ${rows.filter((r) => r.verified).length} vérifiés`}
      search={(r) => `${r.name} ${r.cooperative} ${r.region} ${r.craft}`}
      columns={[
        { label: "Artisan", render: (r) => <div><div className="font-semibold text-encre flex items-center gap-1">{r.name}{r.verified && <BadgeCheck size={13} className="text-vert" />}</div><div className="text-xs text-pierre">{r.cooperative}</div></div> },
        { label: "Métier", render: (r) => <span className="text-xs">{r.craft}</span> },
        { label: "Région", hide: "md", render: (r) => <span className="text-xs">{r.region}</span> },
        { label: "Depuis", hide: "lg", render: (r) => <span className="text-xs">{r.since}</span> },
      ]}
      extraActions={(r, { update }) => (
        <button onClick={() => update(r.id, { verified: !r.verified }, r.verified ? "Vérification retirée" : "Artisan vérifié")} className="p-1.5 rounded-lg hover:bg-pierre-100" title={r.verified ? "Retirer la vérification" : "Vérifier"}>
          <BadgeCheck size={13} className={r.verified ? "text-vert" : "text-pierre"} />
        </button>
      )}
      defaults={{ verified: false, since: new Date().getFullYear() } as Partial<Ar>}
      fields={[
        { name: "name", label: "Nom", required: true },
        { name: "cooperative", label: "Coopérative / atelier", required: true },
        { name: "craft", label: "Métier", required: true },
        { name: "region", label: "Région", required: true },
        { name: "since", label: "Actif depuis", type: "number", min: 1950, max: 2030 },
        { name: "verified", label: "Vérifié", type: "checkbox" },
        { name: "bio", label: "Présentation", type: "textarea" },
      ]}
    />
  );
}

export default function AdminMarketplace() {
  const [tab, setTab] = useState<Tab>(() => (urlParam("tab") as Tab) || "produits");
  return (
    <div>
      <div className="px-6 pt-6">
        <div className="flex gap-1 p-1 bg-white rounded-xl border border-pierre-200/60 w-fit">
          {([["produits", "Produits", Package], ["commandes", "Commandes", ShoppingCart], ["artisans", "Artisans", Users]] as const).map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${tab === k ? "bg-rouge text-white" : "text-pierre hover:text-encre"}`}><Icon size={13} /> {l}</button>
          ))}
        </div>
      </div>
      {tab === "produits" && <Produits />}
      {tab === "commandes" && <Commandes />}
      {tab === "artisans" && <Artisans />}
    </div>
  );
}
