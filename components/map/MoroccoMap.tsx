"use client";
import { useEffect, useState, useRef } from "react";
import {
  MapContainer, TileLayer, Marker, Popup,
  LayersControl, LayerGroup, useMap, ZoomControl, useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ── Fix Leaflet default icon in Next.js ──────────────────────────
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:       "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// ── Custom icons ─────────────────────────────────────────────────
function makeIcon(color: string, emoji: string) {
  return L.divIcon({
    className: "",
    html: `<div style="
      background:${color};
      width:34px;height:34px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);border:3px solid white;
      box-shadow:0 3px 12px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
    ">
      <span style="transform:rotate(45deg);font-size:14px;line-height:1">${emoji}</span>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -36],
  });
}

const ICONS = {
  culture:      makeIcon("#C9A227", "🏛️"),
  nature:       makeIcon("#2D7A3A", "🏔️"),
  beach:        makeIcon("#1A6B9A", "🏖️"),
  food:         makeIcon("#C45E1A", "🍽️"),
  hotel:        makeIcon("#6B3FA0", "🏨"),
  fan:          makeIcon("#C9192B", "⚽"),
  artisan:      makeIcon("#8B4513", "🏺"),
  admin_new:    makeIcon("#FF4444", "📍"),
};

// ── POI data ─────────────────────────────────────────────────────
export type Layer = "culture" | "nature" | "beach" | "food" | "hotel" | "fan" | "artisan";

export interface POI {
  id: string;
  name: string;
  lat: number;
  lng: number;
  layer: Layer;
  desc: string;
  rating?: number;
  tag?: string;
  adminAdded?: boolean;
}

const DEFAULT_POIS: POI[] = [
  // Culture
  { id:"c1", name:"Médina de Fès", lat:34.0619, lng:-4.9717, layer:"culture", desc:"Plus grande médina médiévale du monde — UNESCO", rating:4.9, tag:"UNESCO" },
  { id:"c2", name:"Médina de Marrakech", lat:31.6296, lng:-7.9811, layer:"culture", desc:"Jemaa el-Fna, souks et palais — UNESCO", rating:4.8, tag:"UNESCO" },
  { id:"c3", name:"Volubilis", lat:34.0745, lng:-5.5558, layer:"culture", desc:"Cité romaine antique — UNESCO", rating:4.7, tag:"UNESCO" },
  { id:"c4", name:"Médina de Meknès", lat:33.8935, lng:-5.5473, layer:"culture", desc:"Porte Bab Mansour, greniers royaux — UNESCO", rating:4.6, tag:"UNESCO" },
  { id:"c5", name:"Kasbah des Oudayas", lat:34.0285, lng:-6.8426, layer:"culture", desc:"Forteresse almoravide à Rabat — UNESCO", rating:4.7, tag:"UNESCO" },
  { id:"c6", name:"Aït Benhaddou", lat:31.0470, lng:-7.1299, layer:"culture", desc:"Ksar fortifié en terre cuite — UNESCO", rating:4.9, tag:"UNESCO" },
  { id:"c7", name:"Tour Hassan & Mausolée", lat:34.0242, lng:-6.8208, layer:"culture", desc:"Minaret inachevé du XIIe siècle, Rabat", rating:4.6 },
  { id:"c8", name:"Palais Bahia", lat:31.6221, lng:-7.9834, layer:"culture", desc:"Chef-d'œuvre de l'architecture andalouse, Marrakech", rating:4.5 },
  { id:"c9", name:"Chefchaouen", lat:35.1688, lng:-5.2636, layer:"culture", desc:"La ville bleue du Rif", rating:4.8 },

  // Nature
  { id:"n1", name:"Erg Chebbi — Merzouga", lat:31.0980, lng:-3.9749, layer:"nature", desc:"Dunes du Sahara jusqu'à 150m de hauteur", rating:4.9 },
  { id:"n2", name:"Gorges du Todra", lat:31.5890, lng:-5.5852, layer:"nature", desc:"Failles calcaires spectaculaires de 300m", rating:4.8 },
  { id:"n3", name:"Cascade d'Ouzoud", lat:32.0094, lng:-6.7194, layer:"nature", desc:"Plus hautes chutes d'eau du Maroc (110m)", rating:4.7 },
  { id:"n4", name:"Parc Toubkal", lat:31.0600, lng:-7.9150, layer:"nature", desc:"Plus haut sommet d'Afrique du Nord (4167m)", rating:4.8 },
  { id:"n5", name:"Forêt de Cèdres d'Ifrane", lat:33.5228, lng:-5.1124, layer:"nature", desc:"Cèdres millénaires, singes magots", rating:4.5 },
  { id:"n6", name:"Gorges du Dadès", lat:31.3756, lng:-6.0100, layer:"nature", desc:"Vallée des kasbahs et formations rocheuses", rating:4.7 },

  // Balnéaire
  { id:"b1", name:"Agadir", lat:30.4278, lng:-9.5981, layer:"beach", desc:"300 jours de soleil, plage de 8km", rating:4.6 },
  { id:"b2", name:"Essaouira", lat:31.5127, lng:-9.7690, layer:"beach", desc:"La cité des Alizés, spot de windsurf", rating:4.8 },
  { id:"b3", name:"Plage Legzira", lat:29.7770, lng:-10.0560, layer:"beach", desc:"Arches naturelles rouges sur l'Atlantique", rating:4.9 },
  { id:"b4", name:"Dakhla", lat:23.7136, lng:-15.9362, layer:"beach", desc:"Lagon turquoise, kitesurf mondial", rating:4.7 },
  { id:"b5", name:"Asilah", lat:35.4674, lng:-6.0347, layer:"beach", desc:"Médina blanche, art mural, plages", rating:4.6 },

  // Gastronomie
  { id:"f1", name:"Jemaa el-Fna — Marrakech", lat:31.6259, lng:-7.9893, layer:"food", desc:"Place des conteurs, nourriture de rue", rating:4.8 },
  { id:"f2", name:"Souk Semmarine — Fès", lat:34.0633, lng:-4.9765, layer:"food", desc:"Épices, olives, pâtisseries traditionnelles", rating:4.7 },
  { id:"f3", name:"Derb Omar — Casablanca", lat:33.5855, lng:-7.6205, layer:"food", desc:"Quartier gastronomique de Casa", rating:4.5 },

  // Hébergements
  { id:"h1", name:"La Mamounia", lat:31.6217, lng:-7.9981, layer:"hotel", desc:"Palace 5★ légendaire de Marrakech", rating:5.0 },
  { id:"h2", name:"Riad Fès Palais Médiéval", lat:34.0621, lng:-4.9731, layer:"hotel", desc:"Riad 5★ au cœur de la médina", rating:4.9 },
  { id:"h3", name:"Palais Faraj", lat:34.0638, lng:-4.9702, layer:"hotel", desc:"Vue panoramique sur Fès el-Bali", rating:4.8 },
  { id:"h4", name:"Kasbah Tamadot", lat:31.1200, lng:-7.8900, layer:"hotel", desc:"Retraite de luxe dans l'Atlas", rating:4.9 },

  // Fan Zones 2030
  { id:"fw1", name:"Stade Hassan II — Casablanca", lat:33.5566, lng:-7.6233, layer:"fan", desc:"Futur plus grand stade du monde (115 000 places) — CDM 2030", rating:5.0, tag:"CDM 2030" },
  { id:"fw2", name:"Stade Prince Moulay Abdellah — Rabat", lat:34.0070, lng:-6.8548, layer:"fan", desc:"Stade national rénové — CDM 2030", rating:4.7, tag:"CDM 2030" },
  { id:"fw3", name:"Stade Marrakech", lat:31.6040, lng:-8.0218, layer:"fan", desc:"Stade de la ville rouge — CDM 2030", rating:4.6, tag:"CDM 2030" },
  { id:"fw4", name:"Stade Tanger Ibn Batouta", lat:35.7225, lng:-5.9006, layer:"fan", desc:"Vue sur le Détroit de Gibraltar — CDM 2030", rating:4.7, tag:"CDM 2030" },
  { id:"fw5", name:"Grand Stade d'Agadir", lat:30.3988, lng:-9.5530, layer:"fan", desc:"Stade du Souss — CDM 2030", rating:4.5, tag:"CDM 2030" },
  { id:"fw6", name:"Stade de Fès", lat:34.0218, lng:-5.0227, layer:"fan", desc:"Stade Fès rénové — CDM 2030", rating:4.6, tag:"CDM 2030" },

  // Artisanat
  { id:"a1", name:"Tanneries Chouara — Fès", lat:34.0665, lng:-4.9702, layer:"artisan", desc:"Plus anciennes tanneries du monde (XIe siècle)", rating:4.8 },
  { id:"a2", name:"Coopérative Argan — Essaouira", lat:31.5060, lng:-9.7579, layer:"artisan", desc:"Huile d'argan pure, cosmétiques naturels", rating:4.7 },
  { id:"a3", name:"Ateliers Zellige — Fès", lat:34.0590, lng:-4.9800, layer:"artisan", desc:"Carreaux de faïence géométriques artisanaux", rating:4.9 },
  { id:"a4", name:"Souk des Tapis — Marrakech", lat:31.6260, lng:-7.9870, layer:"artisan", desc:"Tapis berbères et kilims authentiques", rating:4.6 },
];

const LAYER_CONFIG: Record<Layer, { label: string; emoji: string; color: string }> = {
  culture:  { label: "Culture & Histoire", emoji: "🏛️", color: "#C9A227" },
  nature:   { label: "Nature & Aventure",  emoji: "🏔️", color: "#2D7A3A" },
  beach:    { label: "Plages & Balnéaire", emoji: "🏖️", color: "#1A6B9A" },
  food:     { label: "Gastronomie",        emoji: "🍽️", color: "#C45E1A" },
  hotel:    { label: "Hébergements",       emoji: "🏨", color: "#6B3FA0" },
  fan:      { label: "Fan Zones 2030",     emoji: "⚽", color: "#C9192B" },
  artisan:  { label: "Artisanat",          emoji: "🏺", color: "#8B4513" },
};

// ── City slug detection from coordinates ─────────────────────────
const CITY_MAP = [
  { slug:"fes",          name:"Fès",          lat:34.020, lng:-5.007, r:0.35 },
  { slug:"marrakech",    name:"Marrakech",     lat:31.629, lng:-7.981, r:0.35 },
  { slug:"chefchaouen",  name:"Chefchaouen",   lat:35.169, lng:-5.264, r:0.25 },
  { slug:"sahara",       name:"Merzouga",      lat:31.098, lng:-3.975, r:0.50 },
  { slug:"meknes",       name:"Meknès",        lat:33.894, lng:-5.547, r:0.35 },
  { slug:"essaouira",    name:"Essaouira",     lat:31.509, lng:-9.759, r:0.30 },
  { slug:"casablanca",   name:"Casablanca",    lat:33.573, lng:-7.589, r:0.40 },
  { slug:"rabat",        name:"Rabat",         lat:34.021, lng:-6.841, r:0.30 },
  { slug:"tanger",       name:"Tanger",        lat:35.759, lng:-5.834, r:0.35 },
  { slug:"agadir",       name:"Agadir",        lat:30.428, lng:-9.598, r:0.35 },
  { slug:"ouarzazate",   name:"Ouarzazate",    lat:30.934, lng:-6.937, r:0.40 },
];

function detectCity(lat: number, lng: number) {
  let best = CITY_MAP[0];
  let bestDist = Infinity;
  for (const c of CITY_MAP) {
    const d = Math.hypot(lat - c.lat, lng - c.lng);
    if (d < bestDist) { bestDist = d; best = c; }
  }
  return bestDist < 1.5 ? best : null;
}

// ── Section links builder ─────────────────────────────────────────
interface SectionLink {
  section: string;
  icon: string;
  label: string;
  sub: string;
  href: string;
  color: string;
}

function buildEcosystemLinks(poi: POI): SectionLink[] {
  const city    = detectCity(poi.lat, poi.lng);
  const cSlug   = city?.slug ?? "";
  const cName   = city?.name ?? "";
  const q       = (p: string) => (cSlug ? `${p}?ville=${cSlug}` : p);
  const gmaps   = `https://www.google.com/maps/dir/?api=1&destination=${poi.lat},${poi.lng}`;

  const explorer: SectionLink = {
    section:"Explorer", icon:"🗺️", color:"#C9A227",
    label:"Explorer",
    sub: cName ? `Destination ${cName}` : "Toutes les destinations",
    href: cSlug ? `/explorer/destinations/${cSlug}` : "/explorer/destinations",
  };
  const visite360: SectionLink = {
    section:"360°", icon:"🌐", color:"#1A6B9A",
    label:"Visite 360°",
    sub: cName ? `Vues immersives de ${cName}` : "Galerie virtuelle",
    href: `/360/visites`,
  };
  const itineraire: SectionLink = {
    section:"Itinéraires", icon:"✨", color:"#2D7A3A",
    label:"Créer un itinéraire",
    sub: cName ? `Inclure ${cName} dans mon voyage` : "Planifier avec l'IA",
    href: cSlug ? `/itineraires/creer?destination=${cSlug}` : "/itineraires/creer",
  };
  const hebergement: SectionLink = {
    section:"Réserver", icon:"🏨", color:"#6B3FA0",
    label:"Hébergements",
    sub: cName ? `Riads & hôtels à ${cName}` : "Rechercher un hébergement",
    href: q("/reserver/hebergements"),
  };
  const activites: SectionLink = {
    section:"Réserver", icon:"🎭", color:"#6B3FA0",
    label:"Activités & Guides",
    sub: cName ? `Excursions à ${cName}` : "Réserver une activité",
    href: q("/reserver/activites"),
  };
  const restaurant: SectionLink = {
    section:"Réserver", icon:"🍽️", color:"#C45E1A",
    label:"Restaurants",
    sub: cName ? `Tables à ${cName}` : "Trouver un restaurant",
    href: q("/reserver/restaurants"),
  };
  const transport: SectionLink = {
    section:"Réserver", icon:"🚌", color:"#6B3FA0",
    label:"Transport",
    sub: cName ? `Rejoindre ${cName}` : "Bus, train, voiture",
    href: q("/reserver/transport"),
  };
  const marketplace: SectionLink = {
    section:"Marketplace", icon:"🛍️", color:"#8B4513",
    label:"Artisanat local",
    sub: cName ? `Produits de ${cName}` : "Boutique en ligne",
    href: cSlug ? `/marketplace?region=${cSlug}` : "/marketplace",
  };
  const fan2030: SectionLink = {
    section:"Fan 2030", icon:"⚽", color:"#C9192B",
    label:"Fan Zone 2030",
    sub: cName ? `Fan Zone de ${cName}` : "Coupe du Monde 2030",
    href: `/fan-experience-2030`,
  };
  const blog: SectionLink = {
    section:"Blog", icon:"📖", color:"#475569",
    label:"Guide de voyage",
    sub: cName ? `Articles sur ${cName}` : "Conseils pratiques",
    href: `/blog`,
  };
  const podcast: SectionLink = {
    section:"Podcast", icon:"🎙️", color:"#7C3AED",
    label:"Audio guide",
    sub: "Écoutez l'histoire du lieu",
    href: `/podcasts`,
  };
  const itineraire_lire: SectionLink = {
    section:"Itinéraires", icon:"📋", color:"#2D7A3A",
    label:"Itinéraires suggérés",
    sub: cName ? `Voyages incluant ${cName}` : "Voir tous les itinéraires",
    href: cSlug ? `/itineraires?destination=${cSlug}` : "/itineraires",
  };
  const itineraire_gdmaps: SectionLink = {
    section:"Navigation", icon:"📍", color:"#EA4335",
    label:"Y aller (Maps)",
    sub: `${poi.lat.toFixed(4)}, ${poi.lng.toFixed(4)}`,
    href: gmaps,
  };

  const map: Record<Layer, SectionLink[]> = {
    culture: [explorer, visite360, itineraire, itineraire_lire, activites, hebergement, podcast, blog, itineraire_gdmaps],
    nature:  [explorer, itineraire, activites, hebergement, transport, blog, itineraire_gdmaps],
    beach:   [explorer, itineraire, hebergement, activites, restaurant, transport, blog, itineraire_gdmaps],
    food:    [restaurant, explorer, marketplace, itineraire, blog, itineraire_gdmaps],
    hotel:   [hebergement, explorer, itineraire, transport, activites, itineraire_gdmaps],
    fan:     [fan2030, hebergement, transport, explorer, itineraire, blog, itineraire_gdmaps],
    artisan: [marketplace, explorer, visite360, activites, itineraire, blog, itineraire_gdmaps],
  };

  return map[poi.layer] ?? [explorer, itineraire, itineraire_gdmaps];
}

// ── Fit Morocco bounds on load ───────────────────────────────────
function FitBounds() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds([[27.5, -13.5], [35.9, -1.0]], { padding: [20, 20] });
  }, [map]);
  return null;
}

// ── Expose map instance via ref ───────────────────────────────────
function MapRef({ mapRef }: { mapRef: React.RefObject<L.Map | null> }) {
  const map = useMap();
  useEffect(() => { mapRef.current = map; }, [map, mapRef]);
  return null;
}

// ── Click handler child ───────────────────────────────────────────
function ClickHandler({ onMapClick }: { onMapClick: (e: L.LeafletMouseEvent) => void }) {
  useMapEvents({ click: onMapClick });
  return null;
}

// ── Main component ───────────────────────────────────────────────
interface Props {
  adminMode?: boolean;
  compact?: boolean;
}

export default function MoroccoMap({ adminMode = false, compact = false }: Props) {
  const [pois, setPois]               = useState<POI[]>(DEFAULT_POIS);
  const [loading, setLoading]         = useState(true);
  const [loadStatus, setLoadStatus]   = useState<string>("Connexion à OpenStreetMap…");
  const [apiError, setApiError]       = useState(false);
  const [selected, setSelected]       = useState<POI | null>(null);
  const [addingLayer, setAddingLayer] = useState<Layer>("culture");
  const [addForm, setAddForm]         = useState({ name: "", desc: "" });
  const [pendingLatLng, setPendingLatLng] = useState<[number, number] | null>(null);
  const [search, setSearch]           = useState("");
  const [adminPois, setAdminPois]     = useState<POI[]>([]);
  const mapRef = useRef<L.Map | null>(null);

  // ── Load from Overpass API on mount ─────────────────────────────
  useEffect(() => {
    let cancelled = false;

    // Default POIs indexed by layer for fallback
    const defaultByLayer: Record<Layer, POI[]> = {
      culture: DEFAULT_POIS.filter(p => p.layer === "culture"),
      nature:  DEFAULT_POIS.filter(p => p.layer === "nature"),
      beach:   DEFAULT_POIS.filter(p => p.layer === "beach"),
      food:    DEFAULT_POIS.filter(p => p.layer === "food"),
      hotel:   DEFAULT_POIS.filter(p => p.layer === "hotel"),
      fan:     DEFAULT_POIS.filter(p => p.layer === "fan"),
      artisan: DEFAULT_POIS.filter(p => p.layer === "artisan"),
    };

    // Holds best-known data per layer — starts with defaults
    const byLayer: Record<Layer, POI[]> = { ...defaultByLayer };

    function mergePois() {
      const all = (Object.values(byLayer) as POI[][]).flat();
      if (!cancelled) setPois([...all, ...adminPois]);
    }

    async function loadLayer(
      fetchFn: () => Promise<POI[]>,
      layer: Layer,
      label: string
    ) {
      if (cancelled) return;
      setLoadStatus(`Chargement ${label}…`);
      try {
        const data = await fetchFn();
        if (!cancelled) {
          // Use API data if non-empty, otherwise keep defaults for this layer
          byLayer[layer] = data.length > 0 ? data : defaultByLayer[layer];
          mergePois();
        }
      } catch {
        // keep defaults for this layer silently
      }
    }

    async function load() {
      try {
        const api = await import("@/lib/overpassApi");
        // Load all layers concurrently — each updates pois as it resolves
        await Promise.all([
          loadLayer(api.fetchCulture,  "culture",  "Culture & Histoire"),
          loadLayer(api.fetchNature,   "nature",   "Nature & Aventure"),
          loadLayer(api.fetchBeach,    "beach",    "Plages & Balnéaire"),
          loadLayer(api.fetchFood,     "food",     "Gastronomie"),
          loadLayer(api.fetchHotels,   "hotel",    "Hébergements"),
          loadLayer(api.fetchFanZones, "fan",      "Fan Zones 2030"),
          loadLayer(api.fetchArtisan,  "artisan",  "Artisanat"),
        ]);
        if (!cancelled) { setLoading(false); setLoadStatus(""); }
      } catch {
        if (!cancelled) { setApiError(true); setLoading(false); }
      }
    }

    load();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = pois.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.desc.toLowerCase().includes(search.toLowerCase())
  );

  function handleMapClick(e: L.LeafletMouseEvent) {
    if (!adminMode) return;
    setPendingLatLng([e.latlng.lat, e.latlng.lng]);
  }

  function addPOI() {
    if (!pendingLatLng || !addForm.name) return;
    const newPoi: POI = {
      id: `admin_${Date.now()}`,
      name: addForm.name,
      lat: pendingLatLng[0],
      lng: pendingLatLng[1],
      layer: addingLayer,
      desc: addForm.desc,
      adminAdded: true,
    };
    setAdminPois(prev => [...prev, newPoi]);
    setPois(prev => [...prev, newPoi]);
    setPendingLatLng(null);
    setAddForm({ name: "", desc: "" });
  }

  function removePOI(id: string) {
    setAdminPois(prev => prev.filter(p => p.id !== id));
    setPois(prev => prev.filter(p => p.id !== id));
    if (selected?.id === id) setSelected(null);
  }

  function flyTo(poi: POI) {
    mapRef.current?.flyTo([poi.lat, poi.lng], 13, { duration: 1.2 });
    setSelected(poi);
  }

  return (
    <div className={`flex ${compact ? "h-[480px]" : "h-screen"} w-full overflow-hidden rounded-2xl`} style={{ fontFamily: "system-ui, sans-serif", position: "relative", zIndex: 0, isolation: "isolate" }}>

      {/* ── Sidebar ── */}
      {!compact && (
        <div className="w-[320px] flex-shrink-0 flex flex-col overflow-hidden" style={{ background: "#1C0505", borderRight: "1px solid rgba(201,162,39,.2)" }}>

          {/* Header */}
          <div className="p-4 border-b" style={{ borderColor: "rgba(201,162,39,.2)" }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: "rgba(201,162,39,.2)" }}>
                <span style={{ color: "#C9A227", fontSize: 12 }}>🗺️</span>
              </div>
              <span className="font-bold text-sm" style={{ color: "#C9A227" }}>TANGOUIRA — Carte</span>
              {adminMode && (
                <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(201,162,39,.15)", color: "#C9A227", border: "1px solid rgba(201,162,39,.3)" }}>
                  ADMIN
                </span>
              )}
            </div>
            <input
              type="text"
              placeholder="Rechercher un lieu..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: "rgba(255,255,255,.07)", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.2)" }}
            />
          </div>

          {/* Stats */}
          {/* Loading / error status */}
          {loading && (
            <div className="px-3 py-2 border-b flex items-center gap-2" style={{ borderColor: "rgba(201,162,39,.15)", background: "rgba(201,162,39,.05)" }}>
              <div className="w-3 h-3 rounded-full border animate-spin flex-shrink-0" style={{ borderColor: "rgba(201,162,39,.3)", borderTopColor: "#C9A227" }} />
              <span className="text-[10px]" style={{ color: "rgba(201,162,39,.8)" }}>{loadStatus}</span>
            </div>
          )}
          {apiError && (
            <div className="px-3 py-2 border-b text-[10px]" style={{ borderColor: "rgba(201,162,39,.15)", background: "rgba(255,80,80,.08)", color: "#f87171" }}>
              ⚠️ API indisponible — données locales affichées
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 p-3 border-b" style={{ borderColor: "rgba(201,162,39,.15)" }}>
            {[
              { v: filtered.length, l: "POIs" },
              { v: filtered.filter(p => p.tag === "UNESCO").length, l: "UNESCO" },
              { v: filtered.filter(p => p.tag === "CDM 2030").length, l: "CDM 2030" },
            ].map(({ v, l }) => (
              <div key={l} className="text-center py-2 rounded-lg" style={{ background: "rgba(201,162,39,.07)" }}>
                <div className="text-base font-black" style={{ color: "#C9A227" }}>{v}</div>
                <div className="text-[10px]" style={{ color: "rgba(245,230,200,.5)" }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Layer legend */}
          <div className="p-3 border-b flex flex-wrap gap-1.5" style={{ borderColor: "rgba(201,162,39,.15)" }}>
            {(Object.entries(LAYER_CONFIG) as [Layer, typeof LAYER_CONFIG[Layer]][]).map(([key, cfg]) => (
              <div
                key={key}
                className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium cursor-pointer"
                style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.color}40`, color: cfg.color }}
                onClick={() => flyTo(filtered.find(p => p.layer === key) ?? filtered[0])}
              >
                {cfg.emoji} {cfg.label}
              </div>
            ))}
          </div>

          {/* Admin — add POI */}
          {adminMode && (
            <div className="p-3 border-b" style={{ background: "rgba(201,162,39,.05)", borderColor: "rgba(201,162,39,.2)" }}>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: "#C9A227" }}>
                ➕ Ajouter un point — Cliquez sur la carte
              </div>
              {pendingLatLng && (
                <div className="space-y-2">
                  <div className="text-[10px]" style={{ color: "rgba(245,230,200,.5)" }}>
                    📍 {pendingLatLng[0].toFixed(4)}, {pendingLatLng[1].toFixed(4)}
                  </div>
                  <input
                    placeholder="Nom du lieu *"
                    value={addForm.name}
                    onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                    style={{ background: "rgba(255,255,255,.08)", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.3)" }}
                  />
                  <input
                    placeholder="Description"
                    value={addForm.desc}
                    onChange={e => setAddForm(f => ({ ...f, desc: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                    style={{ background: "rgba(255,255,255,.08)", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.3)" }}
                  />
                  <select
                    value={addingLayer}
                    onChange={e => setAddingLayer(e.target.value as Layer)}
                    className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                    style={{ background: "#2A0808", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.3)" }}
                  >
                    {(Object.entries(LAYER_CONFIG) as [Layer, typeof LAYER_CONFIG[Layer]][]).map(([k, v]) => (
                      <option key={k} value={k}>{v.emoji} {v.label}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={addPOI}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold"
                      style={{ background: "linear-gradient(135deg,#C9A227,#A07A18)", color: "#1C0505" }}
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => setPendingLatLng(null)}
                      className="px-3 py-1.5 rounded-lg text-xs"
                      style={{ background: "rgba(255,255,255,.08)", color: "#F5E6C8" }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* POI list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filtered.map(poi => (
              <div
                key={poi.id}
                onClick={() => flyTo(poi)}
                className="group flex items-start gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all"
                style={{
                  background: selected?.id === poi.id ? "rgba(201,162,39,.15)" : "rgba(255,255,255,.03)",
                  border: `1px solid ${selected?.id === poi.id ? "rgba(201,162,39,.4)" : "transparent"}`,
                }}
              >
                <span className="text-base flex-shrink-0 mt-0.5">{LAYER_CONFIG[poi.layer].emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold truncate" style={{ color: "#F5E6C8" }}>{poi.name}</span>
                    {poi.tag && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full flex-shrink-0 font-bold" style={{ background: "rgba(201,162,39,.2)", color: "#C9A227" }}>{poi.tag}</span>
                    )}
                  </div>
                  <div className="text-[10px] mt-0.5 line-clamp-1" style={{ color: "rgba(245,230,200,.45)" }}>{poi.desc}</div>
                  {poi.rating && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-[10px]" style={{ color: "#C9A227" }}>★</span>
                      <span className="text-[10px] font-semibold" style={{ color: "#C9A227" }}>{poi.rating}</span>
                    </div>
                  )}
                </div>
                {adminMode && poi.adminAdded && (
                  <button
                    onClick={e => { e.stopPropagation(); removePOI(poi.id); }}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 text-xs px-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Map ── */}
      <div className="flex-1 relative">
        <MapContainer
          center={[31.5, -7.0]}
          zoom={6}
          zoomControl={false}
          className="w-full h-full"
          style={{ background: "#1a1a2e" }}
        >
          <FitBounds />
          <MapRef mapRef={mapRef} />
          {adminMode && <ClickHandler onMapClick={handleMapClick} />}
          <ZoomControl position="bottomright" />

          {/* ── Tile layers ── */}
          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="🗺️ Streets (OSM)">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© <a href="https://openstreetmap.org">OpenStreetMap</a>'
                maxZoom={19}
              />
            </LayersControl.BaseLayer>

            <LayersControl.BaseLayer name="🛰️ Satellite (ESRI)">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution="© ESRI World Imagery"
                maxZoom={19}
              />
            </LayersControl.BaseLayer>

            <LayersControl.BaseLayer name="🌄 Terrain (ESRI)">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
                attribution="© ESRI World Topo"
                maxZoom={19}
              />
            </LayersControl.BaseLayer>

            <LayersControl.BaseLayer name="🌙 Dark (CartoDB)">
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='© <a href="https://carto.com">CARTO</a>'
                maxZoom={19}
              />
            </LayersControl.BaseLayer>

            <LayersControl.BaseLayer name="🖼️ Aquarelle (Stamen)">
              <TileLayer
                url="https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg"
                attribution='© <a href="https://stadiamaps.com">Stadia Maps</a>'
                maxZoom={16}
              />
            </LayersControl.BaseLayer>

            {/* ── Overlay layers ── */}
            {(Object.entries(LAYER_CONFIG) as [Layer, typeof LAYER_CONFIG[Layer]][]).map(([layerKey, cfg]) => (
              <LayersControl.Overlay checked name={`${cfg.emoji} ${cfg.label}`} key={layerKey}>
                <LayerGroup>
                  {filtered.filter(p => p.layer === layerKey).map(poi => (
                    <Marker
                      key={poi.id}
                      position={[poi.lat, poi.lng]}
                      icon={poi.adminAdded ? ICONS.admin_new : ICONS[layerKey]}
                      eventHandlers={{ click: () => setSelected(poi) }}
                    >
                      <Popup maxWidth={300} className="tangouira-popup">
                        {(() => {
                          const links = buildEcosystemLinks(poi);
                          const city  = detectCity(poi.lat, poi.lng);
                          return (
                            <div style={{ fontFamily: "system-ui", width: 272 }}>

                              {/* ── Header ── */}
                              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                                <div style={{ width:36, height:36, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0, background:`${cfg.color}18`, border:`1px solid ${cfg.color}30` }}>
                                  {cfg.emoji}
                                </div>
                                <div style={{ flex:1, minWidth:0 }}>
                                  <strong style={{ fontSize:13, color:"#1C0505", display:"block", lineHeight:1.3, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{poi.name}</strong>
                                  <span style={{ fontSize:10, color:cfg.color, fontWeight:700 }}>{cfg.label}{city ? ` · ${city.name}` : ""}</span>
                                </div>
                              </div>

                              {/* ── Badges ── */}
                              <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:6 }}>
                                {poi.tag && <span style={{ background:"rgba(201,162,39,.15)", color:"#A07A18", fontSize:9, padding:"2px 7px", borderRadius:99, fontWeight:700 }}>🏅 {poi.tag}</span>}
                                {poi.rating && <span style={{ background:"rgba(201,162,39,.1)", color:"#C9A227", fontSize:9, padding:"2px 7px", borderRadius:99, fontWeight:700 }}>★ {poi.rating}/5</span>}
                                {poi.adminAdded && <span style={{ background:"rgba(255,68,68,.1)", color:"#dc2626", fontSize:9, padding:"2px 7px", borderRadius:99, fontWeight:700 }}>Admin</span>}
                              </div>

                              {/* ── Description ── */}
                              <p style={{ fontSize:11, color:"#5C4A36", margin:"0 0 10px", lineHeight:1.6 }}>{poi.desc}</p>

                              {/* ── Divider ── */}
                              <div style={{ fontSize:9, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.12em", color:"#9B8775", marginBottom:6 }}>
                                Accès rapide TANGOUIRA
                              </div>

                              {/* ── Ecosystem links ── */}
                              <div style={{ display:"flex", flexDirection:"column", gap:4, marginBottom: adminMode && poi.adminAdded ? 8 : 0 }}>
                                {links.map((lk) => (
                                  <a
                                    key={lk.label + lk.href}
                                    href={lk.href}
                                    target={lk.href.startsWith("http") ? "_blank" : undefined}
                                    rel={lk.href.startsWith("http") ? "noopener noreferrer" : undefined}
                                    style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 8px", borderRadius:8, textDecoration:"none", background:"#faf7f2", border:`1px solid #ede5d8`, transition:"background .15s" }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${lk.color}12`; (e.currentTarget as HTMLElement).style.borderColor = `${lk.color}40`; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#faf7f2"; (e.currentTarget as HTMLElement).style.borderColor = "#ede5d8"; }}
                                  >
                                    <span style={{ width:24, height:24, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0, background:`${lk.color}15` }}>
                                      {lk.icon}
                                    </span>
                                    <div style={{ flex:1, minWidth:0 }}>
                                      <div style={{ fontSize:11, fontWeight:700, color:"#1C0505", lineHeight:1.2 }}>{lk.label}</div>
                                      <div style={{ fontSize:10, color:"#9B8775", lineHeight:1.2, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{lk.sub}</div>
                                    </div>
                                    <span style={{ fontSize:11, color:lk.color, flexShrink:0 }}>→</span>
                                  </a>
                                ))}
                              </div>

                              {/* ── Admin delete ── */}
                              {adminMode && poi.adminAdded && (
                                <button onClick={() => removePOI(poi.id)} style={{ width:"100%", padding:"5px 0", borderRadius:8, background:"#fee2e2", color:"#dc2626", fontSize:11, fontWeight:700, border:"none", cursor:"pointer" }}>
                                  🗑️ Supprimer ce point
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </Popup>
                    </Marker>
                  ))}
                </LayerGroup>
              </LayersControl.Overlay>
            ))}
          </LayersControl>

          {/* Pending admin marker */}
          {adminMode && pendingLatLng && (
            <Marker position={pendingLatLng} icon={ICONS.admin_new} />
          )}
        </MapContainer>

        {/* Loading overlay on map */}
        {loading && (
          <div className="absolute inset-0 z-[1000] flex flex-col items-center justify-center pointer-events-none" style={{ background: "rgba(28,5,5,.55)", backdropFilter: "blur(2px)" }}>
            <div className="flex flex-col items-center gap-3 px-6 py-4 rounded-2xl" style={{ background: "rgba(28,5,5,.9)", border: "1px solid rgba(201,162,39,.3)" }}>
              <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(201,162,39,.25)", borderTopColor: "#C9A227" }} />
              <span className="text-xs font-semibold" style={{ color: "#C9A227" }}>{loadStatus}</span>
              <span className="text-[10px]" style={{ color: "rgba(245,230,200,.4)" }}>Overpass API · OpenStreetMap</span>
            </div>
          </div>
        )}

        {/* Compact overlay info */}
        {compact && (
          <div className="absolute bottom-3 left-3 z-[1000] px-3 py-2 rounded-xl text-xs font-medium" style={{ background: "rgba(28,5,5,.85)", color: "#C9A227", border: "1px solid rgba(201,162,39,.3)", backdropFilter: "blur(8px)" }}>
            🗺️ {pois.length} points · 5 couches · ESRI + OSM {loading && "· chargement…"}
          </div>
        )}
      </div>
    </div>
  );
}
