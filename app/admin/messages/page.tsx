"use client";
import { useMemo, useState } from "react";
import { Reply, Check, Trash2, Users, Inbox } from "lucide-react";
import { useAdminCollection, fmtDate, timeAgo, fmtNum } from "@/lib/client/api";
import { PageHeader, StatGrid, Badge, SearchBox, Select, Loading, Empty, Pager, usePager, Confirm, ExportButton, Toggle, card, cardShadow } from "@/components/admin/ui";
import type { ContactMessage, Subscriber } from "@/lib/types";

function Inbox_() {
  const { rows, loading, update, remove } = useAdminCollection<ContactMessage>("messages", { order: "recent" });
  const [kind, setKind] = useState("Tous les types");
  const [status, setStatus] = useState("Tous les statuts");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<ContactMessage | null>(null);
  const [del, setDel] = useState<ContactMessage | null>(null);

  const filtered = useMemo(() => rows.filter((m) =>
    (kind === "Tous les types" || m.kind === kind) && (status === "Tous les statuts" || m.status === status) &&
    (!q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q.toLowerCase()))), [rows, kind, status, q]);
  const pager = usePager(filtered, 12);

  const openMsg = async (m: ContactMessage) => {
    setSel(m);
    if (m.status === "nouveau") { const u = await update(m.id, { status: "lu" }, false); setSel(u); }
  };

  return (
    <>
      {!loading && <StatGrid items={[
        { label: "Messages", value: rows.length, color: "#9B2419" },
        { label: "Non lus", value: rows.filter((m) => m.status === "nouveau").length, color: "#C49A3C" },
        { label: "Partenariats", value: rows.filter((m) => m.kind === "partenariat").length, color: "#1E6B5A" },
        { label: "Traités", value: rows.filter((m) => m.status === "traité").length, color: "#2563EB" },
      ]} />}
      <div className={`${card} overflow-hidden grid lg:grid-cols-5`} style={cardShadow}>
        <div className="lg:col-span-2 border-r border-pierre-100">
          <div className="p-3 border-b border-pierre-100 space-y-2">
            <SearchBox value={q} onChange={setQ} placeholder="Rechercher…" />
            <div className="flex gap-2">
              <Select label="Type" value={kind} onChange={setKind} options={["Tous les types", "contact", "partenariat", "support", "presse"]} />
              <Select label="Statut" value={status} onChange={setStatus} options={["Tous les statuts", "nouveau", "lu", "traité"]} />
            </div>
          </div>
          {loading ? <Loading /> : filtered.length === 0 ? <Empty /> : (
            <>
              <div className="divide-y divide-pierre-100 max-h-[560px] overflow-y-auto">
                {pager.slice.map((m) => (
                  <button key={m.id} onClick={() => openMsg(m)} className={`w-full text-left px-4 py-3 hover:bg-[#FAF8F4] ${sel?.id === m.id ? "bg-[#FAF8F4]" : ""}`}>
                    <div className="flex items-center gap-2">
                      {m.status === "nouveau" && <span className="w-2 h-2 rounded-full bg-rouge flex-shrink-0" />}
                      <span className={`text-sm truncate flex-1 ${m.status === "nouveau" ? "font-bold text-encre" : "text-brun-700"}`}>{m.name}</span>
                      <span className="text-[10px] text-pierre whitespace-nowrap">{timeAgo(m.createdAt)}</span>
                    </div>
                    <div className="text-xs text-encre truncate mt-0.5">{m.subject}</div>
                    <div className="text-xs text-pierre truncate">{m.message}</div>
                  </button>
                ))}
              </div>
              <Pager {...pager} unit="messages" />
            </>
          )}
        </div>
        <div className="lg:col-span-3 p-6">
          {!sel ? <Empty text="Sélectionnez un message" /> : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-encre text-lg">{sel.subject}</h2>
                  <p className="text-sm text-pierre">{sel.name} &lt;{sel.email}&gt;{sel.company && ` · ${sel.company}`}</p>
                  <p className="text-xs text-pierre mt-0.5">{fmtDate(sel.createdAt, true)}</p>
                </div>
                <div className="flex gap-2"><Badge value={sel.kind}>{sel.kind}</Badge><Badge value={sel.status} /></div>
              </div>
              <p className="text-sm text-brun-700 whitespace-pre-line leading-relaxed bg-[#FAF8F4] rounded-xl p-4">{sel.message}</p>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${sel.email}?subject=${encodeURIComponent("Re: " + sel.subject)}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rouge text-white"><Reply size={13} /> Répondre par email</a>
                {sel.status !== "traité" && <button onClick={async () => setSel(await update(sel.id, { status: "traité" }, "Message marqué comme traité"))} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-pierre-200 text-vert"><Check size={13} /> Marquer traité</button>}
                <button onClick={() => setDel(sel)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-pierre hover:bg-pierre-100"><Trash2 size={13} /> Supprimer</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Confirm open={!!del} onClose={() => setDel(null)} message="Supprimer ce message ?" onConfirm={async () => { if (del) { await remove(del.id, "Message supprimé"); setSel(null); } }} />
    </>
  );
}

function Newsletter() {
  const { rows, loading, update } = useAdminCollection<Subscriber>("subscribers", { order: "recent" });
  const [q, setQ] = useState("");
  const filtered = rows.filter((s) => !q || s.email.includes(q.toLowerCase()));
  const pager = usePager(filtered, 15);
  const bySource = Object.entries(rows.reduce<Record<string, number>>((a, s) => ({ ...a, [s.source]: (a[s.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  return (
    <>
      {!loading && <StatGrid items={[
        { label: "Abonnés actifs", value: fmtNum(rows.filter((s) => s.active).length), color: "#9B2419" },
        { label: "Nouveaux (30 j)", value: rows.filter((s) => Date.parse(s.createdAt ?? "") > Date.now() - 30 * 86_400_000).length, color: "#1E6B5A" },
        { label: "Désinscrits", value: rows.filter((s) => !s.active).length, color: "#C49A3C" },
        { label: "1re source", value: bySource[0]?.[0] ?? "—", color: "#2563EB" },
      ]} />}
      <div className={`${card} overflow-hidden`} style={cardShadow}>
        <div className="p-4 border-b border-pierre-100 flex gap-3"><SearchBox value={q} onChange={setQ} placeholder="Email…" /><ExportButton collection="subscribers" /></div>
        {loading ? <Loading /> : (
          <>
            <table className="w-full text-sm">
              <thead><tr style={{ background: "#FAF8F4", borderBottom: "1px solid #E2D4C4" }}>{["Email", "Source", "Langue", "Inscription", "Actif"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-bold text-pierre uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-pierre-100">
                {pager.slice.map((s) => (
                  <tr key={s.id}><td className="px-4 py-2.5 font-medium text-encre">{s.email}</td><td className="px-4 py-2.5 text-xs">{s.source}</td><td className="px-4 py-2.5 text-xs uppercase">{s.language}</td><td className="px-4 py-2.5 text-xs">{fmtDate(s.createdAt)}</td>
                    <td className="px-4 py-2.5"><Toggle checked={s.active} onChange={(v) => update(s.id, { active: v }, v ? "Abonnement réactivé" : "Abonné désinscrit")} label="Actif" /></td></tr>
                ))}
              </tbody>
            </table>
            <Pager {...pager} unit="abonnés" />
          </>
        )}
      </div>
    </>
  );
}

export default function AdminMessages() {
  const [tab, setTab] = useState<"inbox" | "newsletter">("inbox");
  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Messages & newsletter" subtitle="Demandes reçues via les formulaires du site">
        <div className="flex gap-1 p-1 bg-white rounded-xl border border-pierre-200/60">
          <button onClick={() => setTab("inbox")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold ${tab === "inbox" ? "bg-rouge text-white" : "text-pierre"}`}><Inbox size={13} /> Boîte de réception</button>
          <button onClick={() => setTab("newsletter")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold ${tab === "newsletter" ? "bg-rouge text-white" : "text-pierre"}`}><Users size={13} /> Newsletter</button>
        </div>
      </PageHeader>
      {tab === "inbox" ? <Inbox_ /> : <Newsletter />}
    </div>
  );
}
