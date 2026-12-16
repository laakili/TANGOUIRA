"use client";
import { useState } from "react";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtMAD, fmtNum, fmtDate } from "@/lib/client/api";
import { Ticket, Building2, CalendarDays } from "lucide-react";
import type { FanPack, HostCity } from "@/lib/types";

type Pack = FanPack & { [k: string]: unknown };
type City = HostCity & { [k: string]: unknown };
type Ev = { id: string; title: string; city: string; date: string; capacity: number; registered: number; status: string; cover?: string; description?: string; [k: string]: unknown };

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const Bar = ({ value, max }: { value: number; max: number }) => (
  <div className="w-28">
    <div className="h-1.5 rounded-full bg-pierre-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct(value, max)}%`, background: pct(value, max) >= 100 ? "#9B2419" : "#1E6B5A" }} /></div>
    <div className="text-[10px] text-pierre mt-0.5">{fmtNum(value)} / {fmtNum(max)} ({pct(value, max)} %)</div>
  </div>
);

export default function AdminFanExperience() {
  const [tab, setTab] = useState<"packs" | "villes" | "events">("packs");
  return (
    <div>
      <div className="px-6 pt-6">
        <div className="flex gap-1 p-1 bg-white rounded-xl border border-pierre-200/60 w-fit">
          {([["packs", "Packs supporters", Ticket], ["villes", "Villes hôtes", Building2], ["events", "Événements", CalendarDays]] as const).map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold ${tab === k ? "bg-rouge text-white" : "text-pierre hover:text-encre"}`}><Icon size={13} /> {l}</button>
          ))}
        </div>
      </div>

      {tab === "packs" && (
        <CrudPage<Pack> collection="fan_packs" title="Packs supporters CDM 2030" singular="Pack" sortable
          subtitle={(rows) => `${fmtNum(rows.reduce((s, r) => s + (r.sold ?? 0), 0))} packs vendus`}
          stats={(rows) => [
            { label: "Packs", value: rows.length, color: "#9B2419" },
            { label: "Vendus", value: fmtNum(rows.reduce((s, r) => s + (r.sold ?? 0), 0)), color: "#1E6B5A" },
            { label: "Chiffre d'affaires", value: fmtMAD(rows.reduce((s, r) => s + (r.sold ?? 0) * r.price, 0)), color: "#C49A3C" },
            { label: "Places restantes", value: fmtNum(rows.reduce((s, r) => s + (r.stock ?? 0) - (r.sold ?? 0), 0)), color: "#2563EB" },
          ]}
          publicHref={() => "/fan-experience-2030"}
          columns={[
            { label: "Pack", render: (r) => <div className="flex items-center gap-3"><span className="text-2xl">{r.image}</span><div><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre">{r.duration} · {r.includes.length} prestations</div></div></div> },
            { label: "Prix", render: (r) => <span className="text-xs font-bold">{fmtMAD(r.price)}</span> },
            { label: "Ventes", render: (r) => <Bar value={r.sold ?? 0} max={r.stock ?? 0} /> },
          ]}
          defaults={{ includes: [], image: "🎫", stock: 500, sold: 0 } as Partial<Pack>}
          fields={[
            { name: "name", label: "Nom", required: true },
            { name: "image", label: "Icône (emoji)" },
            { name: "price", label: "Prix (MAD)", type: "number", min: 0, required: true },
            { name: "duration", label: "Durée", required: true },
            { name: "stock", label: "Places disponibles", type: "number", min: 0 },
            { name: "sold", label: "Places vendues", type: "number", min: 0 },
            { name: "includes", label: "Inclus", type: "tags", span: 2 },
          ]}
        />
      )}

      {tab === "villes" && (
        <CrudPage<City> collection="host_cities" title="Villes hôtes" singular="Ville hôte" sortable
          subtitle={(rows) => `${rows.length} villes · ${rows.reduce((s, r) => s + (r.matches ?? 0), 0)} matchs`}
          columns={[
            { label: "Ville", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.image} alt={r.name} /><div><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre">{r.stadium}</div></div></div> },
            { label: "Capacité", render: (r) => <span className="text-xs font-bold">{fmtNum(r.capacity)} places</span> },
            { label: "Matchs", hide: "md", render: (r) => <span className="text-xs">{r.matches ?? "—"}</span> },
            { label: "Fan zone", hide: "lg", render: (r) => <span className="text-xs">{r.fanZone ?? "—"}</span> },
          ]}
          fields={[
            { name: "name", label: "Ville", required: true },
            { name: "stadium", label: "Stade", required: true },
            { name: "capacity", label: "Capacité", type: "number", min: 0, required: true },
            { name: "matches", label: "Nombre de matchs", type: "number", min: 0 },
            { name: "fanZone", label: "Fan zone", span: 2 },
            { name: "image", label: "Photo", type: "image", required: true },
          ]}
        />
      )}

      {tab === "events" && (
        <CrudPage<Ev> collection="fan_events" title="Événements supporters" singular="Événement" order="position" sortable
          subtitle={(rows) => `${rows.length} événements · ${fmtNum(rows.reduce((s, r) => s + r.registered, 0))} inscrits`}
          search={(r) => `${r.title} ${r.city}`}
          filters={[{ label: "Statut", all: "Tous les statuts", options: ["ouvert", "complet", "brouillon"], get: (r) => r.status }]}
          columns={[
            { label: "Événement", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.cover} alt={r.title} /><div><div className="font-semibold text-encre max-w-[300px] truncate">{r.title}</div><div className="text-xs text-pierre">{r.city} · {fmtDate(r.date)}</div></div></div> },
            { label: "Inscriptions", render: (r) => <Bar value={r.registered} max={r.capacity} /> },
            { label: "Statut", render: (r) => <Badge value={r.status === "ouvert" ? "actif" : r.status === "complet" ? "annulé" : "brouillon"}>{r.status}</Badge> },
          ]}
          defaults={{ status: "brouillon", registered: 0, capacity: 1000 } as Partial<Ev>}
          fields={[
            { name: "title", label: "Titre", required: true, span: 2 },
            { name: "city", label: "Ville", required: true },
            { name: "date", label: "Date", type: "date", required: true },
            { name: "capacity", label: "Capacité", type: "number", min: 0 },
            { name: "registered", label: "Inscrits", type: "number", min: 0 },
            { name: "status", label: "Statut", type: "select", options: ["ouvert", "complet", "brouillon"], required: true },
            { name: "cover", label: "Visuel", type: "image" },
            { name: "description", label: "Description", type: "textarea" },
          ]}
        />
      )}
    </div>
  );
}
