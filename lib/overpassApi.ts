import type { POI, Layer } from "@/components/map/MoroccoMap";

const ENDPOINT = "https://overpass-api.de/api/interpreter";
// Morocco bounding box  [south, west, north, east]
const BBOX = "27.5,-13.5,35.9,-1.0";

// ── Build Overpass QL query ───────────────────────────────────────
function buildQuery(filters: string[], limit = 60): string {
  const parts = filters.map(f => `node[${f}]["name"](${BBOX});`).join("\n  ");
  return `[out:json][timeout:30];\n(\n  ${parts}\n);\nout body ${limit};`;
}

// ── Parse raw Overpass element ────────────────────────────────────
function parseEl(el: any, layer: Layer): POI | null {
  if (!el.lat || !el.lon || !el.tags?.name) return null;
  const t = el.tags;
  const name = t.name || t["name:fr"] || t["name:en"];
  if (!name) return null;

  const rating =
    t.stars ? Math.min(5, parseFloat(t.stars)) :
    t["rating"] ? parseFloat(t["rating"]) :
    layer === "culture" && t.heritage ? 4.7 :
    layer === "hotel"   && t.tourism === "hotel" ? 4.2 :
    undefined;

  return {
    id:   `osm_${el.id}`,
    name,
    lat:  el.lat,
    lng:  el.lon,
    layer,
    desc: buildDesc(t, layer),
    rating,
    tag:  t["heritage:operator"] === "UNESCO" || t["heritage"] === "1" ? "UNESCO" : undefined,
  };
}

function buildDesc(t: any, layer: Layer): string {
  const parts: string[] = [];
  if (t.description)      parts.push(t.description);
  if (t["description:fr"]) parts.push(t["description:fr"]);
  if (t.wikipedia)        parts.push(`Wikipedia: ${t.wikipedia.replace("fr:", "")}`);
  if (layer === "hotel")  {
    if (t.stars)     parts.push(`${t.stars}★`);
    if (t.rooms)     parts.push(`${t.rooms} chambres`);
    if (t.phone)     parts.push(t.phone);
  }
  if (layer === "food") {
    if (t.cuisine)   parts.push(`Cuisine : ${t.cuisine}`);
    if (t.opening_hours) parts.push(t.opening_hours);
  }
  if (layer === "nature") {
    if (t.ele)       parts.push(`Altitude : ${t.ele} m`);
    if (t.natural)   parts.push(t.natural);
  }
  if (layer === "beach") {
    if (t.surface)   parts.push(`Surface : ${t.surface}`);
    if (t.access)    parts.push(`Accès : ${t.access}`);
  }
  return parts.join(" · ") || `Point d'intérêt — ${layer}`;
}

// ── One fetcher per layer ─────────────────────────────────────────
async function fetchLayer(query: string, layer: Layer): Promise<POI[]> {
  const res  = await fetch(ENDPOINT, {
    method:  "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body:    `data=${encodeURIComponent(query)}`,
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  const json = await res.json();
  return (json.elements as any[])
    .map(el => parseEl(el, layer))
    .filter((p): p is POI => p !== null)
    .slice(0, 60);
}

// ── Public API ────────────────────────────────────────────────────
export async function fetchCulture(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"tourism"="museum"',
    '"tourism"="attraction"',
    '"historic"="monument"',
    '"historic"="ruins"',
    '"historic"="archaeological_site"',
    '"historic"="fort"',
    '"heritage"="1"',
    '"tourism"="viewpoint"',
  ], 80), "culture");
}

export async function fetchNature(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"natural"="peak"',
    '"waterway"="waterfall"',
    '"natural"="cave_entrance"',
    '"leisure"="nature_reserve"',
    '"tourism"="camp_site"',
  ], 50), "nature");
}

export async function fetchBeach(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"natural"="beach"',
    '"leisure"="beach_resort"',
  ], 50), "beach");
}

export async function fetchFood(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"amenity"="restaurant"',
    '"amenity"="cafe"',
    '"cuisine"="moroccan"',
  ], 60), "food");
}

export async function fetchHotels(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"tourism"="hotel"',
    '"tourism"="hostel"',
    '"tourism"="guest_house"',
    '"tourism"="motel"',
  ], 60), "hotel");
}

export async function fetchFanZones(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"leisure"="stadium"',
    '"leisure"="sports_centre"',
    '"sport"="soccer"',
  ], 30), "fan");
}

export async function fetchArtisan(): Promise<POI[]> {
  return fetchLayer(buildQuery([
    '"craft"="pottery"',
    '"craft"="leather"',
    '"craft"="jeweller"',
    '"craft"="weaver"',
    '"shop"="craft"',
    '"shop"="art"',
    '"shop"="carpet"',
  ], 50), "artisan");
}

// ── Load all layers concurrently ──────────────────────────────────
export async function fetchAllPOIs(): Promise<POI[]> {
  const results = await Promise.allSettled([
    fetchCulture(),
    fetchNature(),
    fetchBeach(),
    fetchFood(),
    fetchHotels(),
    fetchFanZones(),
    fetchArtisan(),
  ]);

  return results.flatMap(r => r.status === "fulfilled" ? r.value : []);
}
