"use client";
import { useState } from "react";
import CrudPage, { Thumb } from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { fmtMAD } from "@/lib/client/api";
import { Hotel, Activity, Utensils, Bus, Star } from "lucide-react";
import type { Accommodation, ActivityItem, Restaurant, TransportOption, TransportRoute } from "@/lib/types";

type Tab = "hebergements" | "activites" | "restaurants" | "transport";
const TABS: { key: Tab; label: string; icon: typeof Hotel }[] = [
  { key: "hebergements", label: "Hébergements", icon: Hotel },
  { key: "activites", label: "Activités", icon: Activity },
  { key: "restaurants", label: "Restaurants", icon: Utensils },
  { key: "transport", label: "Transport", icon: Bus },
];

type A = Accommodation & { status?: string; [k: string]: unknown };
type Ac = ActivityItem & { [k: string]: unknown };
type Re = Restaurant & { [k: string]: unknown };
type Tr = TransportOption & { [k: string]: unknown };
type Ro = TransportRoute & { [k: string]: unknown };

const rating = (r: number, n: number) => <span className="flex items-center gap-1 text-xs"><Star size={11} className="fill-or text-or" />{r} <span className="text-pierre">({n})</span></span>;

function Hebergements() {
  return (
    <CrudPage<A> collection="accommodations" title="Hébergements" singular="Hébergement" sortable
      subtitle={(rows) => `${rows.length} établissements référencés`}
      search={(r) => `${r.name} ${r.location} ${r.type}`}
      filters={[{ label: "Type", all: "Tous les types", options: ["riad", "hotel", "guesthouse", "auberge"], get: (r) => r.type }]}
      stats={(rows) => [
        { label: "Établissements", value: rows.length, color: "#9B2419" },
        { label: "Riads", value: rows.filter((r) => r.type === "riad").length, color: "#C49A3C" },
        { label: "Prix moyen / nuit", value: fmtMAD(rows.reduce((s, r) => s + r.pricePerNight, 0) / Math.max(1, rows.length)), color: "#1E6B5A" },
        { label: "Note moyenne", value: (rows.reduce((s, r) => s + r.rating, 0) / Math.max(1, rows.length)).toFixed(1), color: "#2563EB" },
      ]}
      publicHref={(r) => `/reserver/hebergements?q=${encodeURIComponent(r.name)}`}
      columns={[
        { label: "Établissement", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.image} alt={r.name} /><div><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre">{r.location}</div></div></div> },
        { label: "Type", hide: "md", render: (r) => <span className="text-xs capitalize">{r.type}</span> },
        { label: "Prix / nuit", render: (r) => <span className="text-xs font-bold">{fmtMAD(r.pricePerNight)}</span> },
        { label: "Note", hide: "lg", render: (r) => rating(r.rating, r.reviewCount) },
        { label: "Statut", hide: "lg", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ type: "riad", currency: "MAD", rating: 0, reviewCount: 0, features: [], status: "publié" } as Partial<A>}
      fields={[
        { name: "name", label: "Nom", required: true },
        { name: "type", label: "Type", type: "select", options: ["riad", "hotel", "guesthouse", "auberge"], required: true },
        { name: "destinationId", label: "ID destination", required: true, help: "1 Fès, 2 Marrakech, 3 Chefchaouen, 4 Sahara, 5 Meknès, 6 Essaouira…" },
        { name: "location", label: "Adresse", required: true },
        { name: "pricePerNight", label: "Prix par nuit (MAD)", type: "number", min: 0, required: true },
        { name: "rating", label: "Note", type: "number", min: 0, max: 5, step: 0.1 },
        { name: "image", label: "Photo", type: "image", required: true },
        { name: "features", label: "Équipements", type: "tags", span: 2 },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}

function Activites() {
  const CATS = ["Aventure", "Gastronomie", "Désert", "Artisanat", "Sport", "Culture", "Bien-être"];
  return (
    <CrudPage<Ac> collection="activities" title="Activités & excursions" singular="Activité" sortable
      subtitle={(rows) => `${rows.length} expériences proposées`}
      search={(r) => `${r.name} ${r.destination} ${r.category}`}
      filters={[{ label: "Catégorie", all: "Toutes catégories", options: CATS, get: (r) => r.category }, { label: "Ville", all: "Toutes les villes", options: [], get: (r) => r.destination }]}
      publicHref={(r) => `/reserver/activites?q=${encodeURIComponent(r.name)}`}
      columns={[
        { label: "Activité", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.image} alt={r.name} /><div><div className="font-semibold text-encre max-w-[300px] truncate">{r.name}</div><div className="text-xs text-pierre">{r.destination} · {r.duration}</div></div></div> },
        { label: "Catégorie", hide: "md", render: (r) => <span className="text-xs">{r.category}</span> },
        { label: "Prix / pers.", render: (r) => <span className="text-xs font-bold">{fmtMAD(r.price)}</span> },
        { label: "Note", hide: "lg", render: (r) => rating(r.rating, r.reviews) },
        { label: "Statut", hide: "lg", render: (r) => <Badge value={r.status ?? "publié"} /> },
      ]}
      defaults={{ category: "Culture", rating: 0, reviews: 0, maxPeople: 10, highlights: [], status: "publié" } as Partial<Ac>}
      fields={[
        { name: "name", label: "Nom", required: true, span: 2 },
        { name: "category", label: "Catégorie", type: "select", options: CATS, required: true },
        { name: "destination", label: "Ville", required: true },
        { name: "price", label: "Prix par personne (MAD)", type: "number", min: 0, required: true },
        { name: "duration", label: "Durée", required: true, placeholder: "3h, 2 jours…" },
        { name: "maxPeople", label: "Participants max.", type: "number", min: 1 },
        { name: "rating", label: "Note", type: "number", min: 0, max: 5, step: 0.1 },
        { name: "image", label: "Photo", type: "image", required: true },
        { name: "description", label: "Description", type: "textarea" },
        { name: "highlights", label: "Inclus", type: "tags", span: 2 },
        { name: "status", label: "Statut", type: "select", options: ["publié", "brouillon"], required: true },
      ]}
    />
  );
}

function Restaurants() {
  return (
    <CrudPage<Re> collection="restaurants" title="Restaurants" singular="Restaurant" sortable
      subtitle={(rows) => `${rows.length} tables · ${rows.filter((r) => r.reservable).length} réservables en ligne`}
      search={(r) => `${r.name} ${r.city} ${r.cuisine.join(" ")} ${r.speciality}`}
      filters={[{ label: "Ville", all: "Toutes les villes", options: [], get: (r) => r.city }]}
      publicHref={(r) => `/reserver/restaurants?q=${encodeURIComponent(r.name)}`}
      columns={[
        { label: "Restaurant", render: (r) => <div className="flex items-center gap-3"><Thumb src={r.image} alt={r.name} /><div><div className="font-semibold text-encre">{r.name}</div><div className="text-xs text-pierre">{r.city} · {r.category}</div></div></div> },
        { label: "Prix", hide: "md", render: (r) => <span className="text-xs">{r.priceRange} · ~{fmtMAD(r.avgPrice)}</span> },
        { label: "Note", hide: "lg", render: (r) => rating(r.rating, r.reviews) },
        { label: "En ligne", render: (r) => <Badge value={r.reservable ? "actif" : "inactif"}>{r.reservable ? "Réservable" : "Sur place"}</Badge> },
      ]}
      defaults={{ cuisine: [], priceRange: "€€", avgPrice: 250, rating: 0, reviews: 0, reservable: true, status: "publié" } as Partial<Re>}
      fields={[
        { name: "name", label: "Nom", required: true },
        { name: "city", label: "Ville", required: true },
        { name: "category", label: "Style", required: true },
        { name: "cuisine", label: "Cuisines", type: "tags" },
        { name: "priceRange", label: "Gamme de prix", type: "select", options: ["€", "€€", "€€€", "€€€€"] },
        { name: "avgPrice", label: "Prix moyen / pers. (MAD)", type: "number", min: 0 },
        { name: "openHours", label: "Horaires" },
        { name: "address", label: "Adresse" },
        { name: "speciality", label: "Spécialités", span: 2 },
        { name: "image", label: "Photo", type: "image", required: true },
        { name: "rating", label: "Note", type: "number", min: 0, max: 5, step: 0.1 },
        { name: "reservable", label: "Réservation en ligne", type: "checkbox" },
      ]}
    />
  );
}

function Transport() {
  return (
    <div>
      <CrudPage<Tr> collection="transports" title="Offres de transport" singular="Offre" sortable
        subtitle={(rows) => `${rows.length} modes de transport`}
        columns={[
          { label: "Offre", render: (r) => <div className="flex items-center gap-3"><span className="w-3 h-10 rounded" style={{ background: r.color }} /><div><div className="font-semibold text-encre">{r.title}</div><div className="text-xs text-pierre">{r.subtitle}</div></div></div> },
          { label: "Tarif", render: (r) => <span className="text-xs font-bold">{fmtMAD(r.price)} / {r.unit}</span> },
          { label: "Populaire", hide: "md", render: (r) => (r.popular ? <Badge value="actif">Mis en avant</Badge> : <span className="text-xs text-pierre">—</span>) },
        ]}
        defaults={{ kind: "transfer", unit: "trajet", features: [], color: "#1A6B5A", popular: false } as Partial<Tr>}
        fields={[
          { name: "title", label: "Titre", required: true },
          { name: "kind", label: "Type", type: "select", options: ["car", "transfer", "train", "bus", "4x4"], required: true },
          { name: "subtitle", label: "Sous-titre", span: 2 },
          { name: "description", label: "Description", type: "textarea" },
          { name: "price", label: "Prix (MAD)", type: "number", min: 0, required: true },
          { name: "unit", label: "Unité", type: "select", options: ["jour", "trajet"] },
          { name: "features", label: "Avantages", type: "tags", span: 2 },
          { name: "color", label: "Couleur (hex)" },
          { name: "popular", label: "Mettre en avant", type: "checkbox" },
        ]}
      />
      <CrudPage<Ro> collection="routes" title="Trajets populaires" singular="Trajet" sortable
        subtitle={(rows) => `${rows.length} trajets affichés sur la page transport`}
        columns={[
          { label: "Trajet", render: (r) => <span className="font-semibold text-encre">{r.from} → {r.to}</span> },
          { label: "Mode", render: (r) => <span className="text-xs">{r.mode}</span> },
          { label: "Durée", hide: "md", render: (r) => <span className="text-xs">{r.duration}</span> },
          { label: "Prix", render: (r) => <span className="text-xs font-bold">dès {fmtMAD(r.price)}</span> },
        ]}
        fields={[
          { name: "from", label: "Départ", required: true },
          { name: "to", label: "Arrivée", required: true },
          { name: "mode", label: "Mode", required: true },
          { name: "duration", label: "Durée", required: true },
          { name: "price", label: "Prix (MAD)", type: "number", min: 0, required: true },
        ]}
      />
    </div>
  );
}

export default function AdminPrestations() {
  const [tab, setTab] = useState<Tab>("hebergements");
  return (
    <div>
      <div className="px-6 pt-6">
        <div className="flex gap-1 p-1 bg-white rounded-xl border border-pierre-200/60 w-fit">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${tab === key ? "bg-rouge text-white" : "text-pierre hover:text-encre"}`}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>
      {tab === "hebergements" && <Hebergements />}
      {tab === "activites" && <Activites />}
      {tab === "restaurants" && <Restaurants />}
      {tab === "transport" && <Transport />}
    </div>
  );
}
