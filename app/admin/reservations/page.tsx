"use client";
import { useMemo, useState } from "react";
import { CheckCircle, XCircle, Eye, Trash2, Hotel, Activity, Utensils, Bus, Trophy, Map, LayoutList, Flag } from "lucide-react";
import { useAdminCollection, fmtMAD, fmtDate, fmtNum } from "@/lib/client/api";
import {
  PageHeader, StatGrid, Badge, Modal, Confirm, Button, ExportButton, SearchBox, Select, Loading, Empty,
  Pager, usePager, Field, inputCls, card, cardShadow,
} from "@/components/admin/ui";
import type { Reservation, ReservationType, ReservationStatus } from "@/lib/types";

const TYPES: { key: ReservationType | "all"; label: string; icon: typeof Hotel }[] = [
  { key: "all", label: "Toutes", icon: LayoutList },
  { key: "hebergement", label: "Hébergements", icon: Hotel },
  { key: "activite", label: "Activités", icon: Activity },
  { key: "restaurant", label: "Restaurants", icon: Utensils },
  { key: "transport", label: "Transport", icon: Bus },
  { key: "fan_pack", label: "Packs CDM", icon: Trophy },
  { key: "itineraire", label: "Circuits", icon: Map },
];
const STATUSES: ReservationStatus[] = ["en attente", "confirmé", "terminé", "annulé"];
const PAYMENTS = ["payé", "en attente", "remboursé"] as const;

const urlParam = (k: string) => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get(k) ?? "" : "");

export default function AdminReservations() {
  const { rows, loading, update, remove } = useAdminCollection<Reservation>("reservations", { order: "recent" });
  const [type, setType] = useState<ReservationType | "all">("all");
  const [status, setStatus] = useState<string>(() => urlParam("status") || "Tous les statuts");
  const [when, setWhen] = useState("Toutes les dates");
  const [q, setQ] = useState(() => urlParam("q"));
  const [detail, setDetail] = useState<Reservation | null>(null);
  const [draft, setDraft] = useState<Partial<Reservation>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Reservation | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const filtered = useMemo(() => {
    const nq = q.toLowerCase();
    return rows.filter((r) =>
      (type === "all" || r.type === type) &&
      (status === "Tous les statuts" || r.status === status) &&
      (when === "Toutes les dates" || (when === "À venir" ? r.startDate >= today : r.startDate < today)) &&
      (!nq || `${r.ref} ${r.customerName} ${r.email} ${r.itemName} ${r.city ?? ""}`.toLowerCase().includes(nq)));
  }, [rows, type, status, when, q, today]);
  const pager = usePager(filtered, 15);

  const active = rows.filter((r) => r.status !== "annulé");
  const open = (r: Reservation) => { setDetail(r); setDraft({ status: r.status, paymentStatus: r.paymentStatus, startDate: r.startDate, endDate: r.endDate, guests: r.guests, notes: r.notes ?? "" }); };
  const setStatusQuick = (r: Reservation, s: ReservationStatus) =>
    update(r.id, { status: s, ...(s === "confirmé" ? { paymentStatus: "payé" } : s === "annulé" && r.paymentStatus === "payé" ? { paymentStatus: "remboursé" } : {}) } as Partial<Reservation>, `Réservation ${r.ref} : ${s}`);

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Réservations" subtitle={`${fmtNum(rows.length)} réservations · ${rows.filter((r) => r.status === "en attente").length} en attente de confirmation`}>
        <ExportButton collection="reservations" />
      </PageHeader>

      {!loading && (
        <StatGrid items={[
          { label: "Réservations actives", value: fmtNum(active.length), color: "#9B2419" },
          { label: "En attente", value: rows.filter((r) => r.status === "en attente").length, color: "#C49A3C" },
          { label: "Arrivées à venir", value: rows.filter((r) => r.status === "confirmé" && r.startDate >= today).length, color: "#1E6B5A" },
          { label: "Chiffre d'affaires", value: fmtMAD(active.reduce((s, r) => s + r.total, 0)), color: "#2563EB" },
        ]} />
      )}

      <div className={`${card} overflow-hidden`} style={cardShadow}>
        <div className="flex border-b border-pierre-100 overflow-x-auto">
          {TYPES.map(({ key, label, icon: Icon }) => {
            const n = key === "all" ? rows.length : rows.filter((r) => r.type === key).length;
            return (
              <button key={key} onClick={() => { setType(key); pager.setPage(1); }}
                className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${type === key ? "text-rouge border-b-2 border-rouge -mb-px" : "text-pierre hover:text-encre"}`}>
                <Icon size={13} /> {label}
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ background: type === key ? "#FEF1EF" : "#F4F4F2", color: type === key ? "#9B2419" : "#897869" }}>{n}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-b border-pierre-100 flex flex-col sm:flex-row gap-3">
          <SearchBox value={q} onChange={(v) => { setQ(v); pager.setPage(1); }} placeholder="Référence, client, email, prestation…" />
          <Select label="Statut" value={status} onChange={(v) => { setStatus(v); pager.setPage(1); }} options={["Tous les statuts", ...STATUSES]} />
          <Select label="Date" value={when} onChange={(v) => { setWhen(v); pager.setPage(1); }} options={["Toutes les dates", "À venir", "Passées"]} />
        </div>

        {loading ? <Loading /> : filtered.length === 0 ? <Empty text="Aucune réservation ne correspond" /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid #E2D4C4", background: "#FAF8F4" }}>
                    {["Réf.", "Client", "Prestation", "Date", "Pers.", "Total", "Statut", ""].map((h, i) => (
                      <th key={i} className={`px-4 py-3 text-left text-xs font-bold text-pierre uppercase tracking-wide ${i === 2 ? "hidden md:table-cell" : i === 3 || i === 4 ? "hidden lg:table-cell" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-pierre-100">
                  {pager.slice.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAF8F4] transition-colors">
                      <td className="px-4 py-3 text-xs font-bold text-pierre whitespace-nowrap">{r.ref}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-encre">{r.customerName}</div>
                        <div className="text-xs text-pierre">{r.email}</div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell"><div className="text-sm text-encre max-w-[220px] truncate">{r.itemName}</div><div className="text-xs text-pierre">{r.city}</div></td>
                      <td className="px-4 py-3 hidden lg:table-cell text-xs text-brun-700 whitespace-nowrap">{fmtDate(r.startDate)}{r.endDate && <> → {fmtDate(r.endDate)}</>}{r.time && <> · {r.time}</>}</td>
                      <td className="px-4 py-3 hidden lg:table-cell font-semibold">{r.guests}</td>
                      <td className="px-4 py-3 font-bold text-encre whitespace-nowrap">{fmtMAD(r.total)}</td>
                      <td className="px-4 py-3"><Badge value={r.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {r.status === "en attente" && <button onClick={() => setStatusQuick(r, "confirmé")} className="p-1.5 rounded-lg text-vert hover:bg-[#E6F3F0]" title="Confirmer"><CheckCircle size={14} /></button>}
                          {r.status === "confirmé" && r.startDate < today && <button onClick={() => setStatusQuick(r, "terminé")} className="p-1.5 rounded-lg text-pierre hover:bg-pierre-100" title="Marquer terminé"><Flag size={14} /></button>}
                          {(r.status === "en attente" || r.status === "confirmé") && <button onClick={() => setStatusQuick(r, "annulé")} className="p-1.5 rounded-lg text-rouge hover:bg-[#FEF1EF]" title="Annuler"><XCircle size={14} /></button>}
                          <button onClick={() => open(r)} className="p-1.5 rounded-lg text-pierre hover:text-encre hover:bg-pierre-100" title="Détails"><Eye size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager {...pager} unit="réservations" />
          </>
        )}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} wide title={detail ? `Réservation ${detail.ref}` : ""}
        footer={detail && <>
          <Button variant="danger" onClick={() => { setToDelete(detail); setDetail(null); }}><Trash2 size={13} /> Supprimer</Button>
          <span className="flex-1" />
          <Button variant="outline" onClick={() => setDetail(null)}>Fermer</Button>
          <Button variant="primary" loading={saving} onClick={async () => { setSaving(true); try { await update(detail.id, draft); setDetail(null); } finally { setSaving(false); } }}>Enregistrer</Button>
        </>}>
        {detail && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <Info label="Client" value={detail.customerName} />
              <Info label="Email" value={detail.email} />
              <Info label="Téléphone" value={detail.phone || "—"} />
              <Info label="Pays" value={detail.country || "—"} />
              <Info label="Prestation" value={detail.itemName} />
              <Info label="Ville" value={detail.city || "—"} />
              <Info label="Prix unitaire" value={fmtMAD(detail.unitPrice)} />
              <Info label="Total" value={fmtMAD(detail.total)} />
              <Info label="Créée le" value={fmtDate(detail.createdAt, true)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-pierre-100">
              <Field label="Statut"><select className={inputCls} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as ReservationStatus })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Paiement"><select className={inputCls} value={draft.paymentStatus} onChange={(e) => setDraft({ ...draft, paymentStatus: e.target.value as Reservation["paymentStatus"] })}>{PAYMENTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Date d'arrivée / début"><input type="date" className={inputCls} value={draft.startDate ?? ""} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} /></Field>
              {detail.endDate !== undefined && <Field label="Date de départ"><input type="date" className={inputCls} value={draft.endDate ?? ""} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} /></Field>}
              <Field label="Voyageurs"><input type="number" min={1} className={inputCls} value={draft.guests ?? 1} onChange={(e) => setDraft({ ...draft, guests: Number(e.target.value) })} /></Field>
              <Field label="Notes internes / demandes" span={2}><textarea className={`${inputCls} min-h-[70px]`} value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></Field>
            </div>
          </div>
        )}
      </Modal>

      <Confirm open={!!toDelete} onClose={() => setToDelete(null)} message={<>Supprimer la réservation <strong>{toDelete?.ref}</strong> ? Préférez l&apos;annulation pour conserver l&apos;historique.</>}
        onConfirm={async () => { if (toDelete) await remove(toDelete.id, "Réservation supprimée"); }} />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><div className="text-[11px] font-bold uppercase tracking-wide text-pierre">{label}</div><div className="text-encre font-medium break-words">{value}</div></div>;
}
