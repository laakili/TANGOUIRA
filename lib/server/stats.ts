import { repo } from "./repo";
import type { Reservation, Order } from "../types";

const DAY = 86_400_000;
const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

export type Period = "7j" | "30j" | "90j" | "1an";
const PERIOD_DAYS: Record<Period, number> = { "7j": 7, "30j": 30, "90j": 90, "1an": 365 };

const resRevenue = (r: Reservation) => (r.status === "annulé" ? 0 : r.total);
const ordRevenue = (o: Order) => (o.status === "annulée" ? 0 : o.total);
const pct = (cur: number, prev: number): number | null => (prev === 0 ? null : Math.round(((cur - prev) / prev) * 1000) / 10);

function within<T extends { createdAt?: string }>(rows: T[], from: number, to: number) {
  return rows.filter((r) => { const t = Date.parse(r.createdAt!); return t >= from && t < to; });
}

export function buildStats(period: Period = "30j") {
  const now = Date.now();
  const days = PERIOD_DAYS[period];
  const from = now - days * DAY;
  const prevFrom = from - days * DAY;

  const reservations = repo.reservations().list();
  const orders = repo.orders().list();
  const users = repo.users().list();
  const analytics = repo.analytics().list();
  const reviews = repo.reviews().list();
  const messages = repo.messages().list();
  const products = repo.products().list();
  const destinations = repo.destinations().list();
  const tours = repo.tours().list();

  const cur = { res: within(reservations, from, now), ord: within(orders, from, now), usr: within(users, from, now), an: analytics.filter((a) => Date.parse(a.date) >= from) };
  const prev = { res: within(reservations, prevFrom, from), ord: within(orders, prevFrom, from), usr: within(users, prevFrom, from), an: analytics.filter((a) => { const t = Date.parse(a.date); return t >= prevFrom && t < from; }) };

  const revenue = (s: typeof cur) => s.res.reduce((a, r) => a + resRevenue(r), 0) + s.ord.reduce((a, o) => a + ordRevenue(o), 0);
  const visits = (s: typeof cur) => s.an.reduce((a, d) => a + d.visits, 0);
  const pageViews = (s: typeof cur) => s.an.reduce((a, d) => a + d.pageViews, 0);
  const tours360 = (s: typeof cur) => s.an.reduce((a, d) => a + d.tours360, 0);

  const kpis = {
    revenue: { value: revenue(cur), change: pct(revenue(cur), revenue(prev)) },
    reservations: { value: cur.res.length, change: pct(cur.res.length, prev.res.length) },
    orders: { value: cur.ord.length, change: pct(cur.ord.length, prev.ord.length) },
    newUsers: { value: cur.usr.length, change: pct(cur.usr.length, prev.usr.length) },
    visits: { value: visits(cur), change: pct(visits(cur), visits(prev)) },
    pageViews: { value: pageViews(cur), change: pct(pageViews(cur), pageViews(prev)) },
    tours360: { value: tours360(cur), change: pct(tours360(cur), tours360(prev)) },
    conversion: {
      value: visits(cur) ? Math.round(((cur.res.length + cur.ord.length) / visits(cur)) * 10000) / 100 : 0,
      change: null as number | null,
    },
  };

  // Série temporelle : jours (7j / 30j), semaines (90j) ou mois (1an)
  type Point = { label: string; revenue: number; reservations: number; orders: number; visits: number; users: number };
  const series: Point[] = [];
  if (period === "1an") {
    const d = new Date(now);
    for (let i = 11; i >= 0; i--) {
      const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1);
      const end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i + 1, 1);
      const r = within(reservations, start, end), o = within(orders, start, end);
      series.push({
        label: MONTHS[new Date(start).getUTCMonth()],
        revenue: r.reduce((a, x) => a + resRevenue(x), 0) + o.reduce((a, x) => a + ordRevenue(x), 0),
        reservations: r.length, orders: o.length,
        visits: analytics.filter((a) => { const t = Date.parse(a.date); return t >= start && t < end; }).reduce((s, a) => s + a.visits, 0),
        users: within(users, start, end).length,
      });
    }
  } else {
    const step = period === "90j" ? 7 : 1;
    const buckets = Math.ceil(days / step);
    for (let i = buckets - 1; i >= 0; i--) {
      const end = now - i * step * DAY;
      const start = end - step * DAY;
      const r = within(reservations, start, end), o = within(orders, start, end);
      const dt = new Date(end - DAY);
      series.push({
        label: step === 1 ? `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}` : `S${buckets - i}`,
        revenue: r.reduce((a, x) => a + resRevenue(x), 0) + o.reduce((a, x) => a + ordRevenue(x), 0),
        reservations: r.length, orders: o.length,
        visits: analytics.filter((a) => { const t = Date.parse(a.date); return t >= start && t < end; }).reduce((s, a) => s + a.visits, 0),
        users: within(users, start, end).length,
      });
    }
  }

  // Top destinations : réservations de la période par ville + vues des fiches
  const byCity = new Map<string, number>();
  cur.res.forEach((r) => r.city && byCity.set(r.city, (byCity.get(r.city) ?? 0) + 1));
  const topDestinations = destinations
    .map((d) => {
      const key = [...byCity.keys()].find((c) => d.name.startsWith(c) || c.startsWith(d.name.split(" ")[0]));
      return { id: d.id, name: d.name, slug: d.slug, bookings: key ? byCity.get(key)! : 0, views: d.viewCount };
    })
    .sort((a, b) => b.bookings - a.bookings || b.views - a.views)
    .slice(0, 6);

  // Top produits : ventes de la période
  const sales = new Map<string, { qty: number; revenue: number }>();
  cur.ord.filter((o) => o.status !== "annulée").forEach((o) => o.items.forEach((l) => {
    const s = sales.get(l.productId) ?? { qty: 0, revenue: 0 };
    s.qty += l.quantity; s.revenue += l.price * l.quantity; sales.set(l.productId, s);
  }));
  const topProducts = products
    .map((p) => ({ id: p.id, name: p.name, image: p.images[0], stock: p.stock, ...(sales.get(p.id) ?? { qty: 0, revenue: 0 }) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  // Sources, pays, appareils
  const agg = (key: "sources" | "countries" | "devices") => {
    const m = new Map<string, number>();
    cur.an.forEach((d) => Object.entries(d[key]).forEach(([k, v]) => m.set(k, (m.get(k) ?? 0) + v)));
    const total = [...m.values()].reduce((a, b) => a + b, 0) || 1;
    return [...m.entries()].map(([label, value]) => ({ label, value, pct: Math.round((value / total) * 1000) / 10 })).sort((a, b) => b.value - a.value);
  };

  const byType = new Map<string, { count: number; revenue: number }>();
  cur.res.forEach((r) => { const t = byType.get(r.type) ?? { count: 0, revenue: 0 }; t.count++; t.revenue += resRevenue(r); byType.set(r.type, t); });

  return {
    period,
    kpis,
    series,
    topDestinations,
    topProducts,
    topTours: [...tours].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5).map((t) => ({ id: t.id, title: t.title, views: t.viewCount })),
    sources: agg("sources"),
    countries: agg("countries"),
    devices: agg("devices"),
    reservationsByType: [...byType.entries()].map(([type, v]) => ({ type, ...v })),
    engagement: {
      bounceRate: cur.an.length ? Math.round((cur.an.reduce((a, d) => a + d.bounceRate, 0) / cur.an.length) * 10) / 10 : 0,
      avgSessionSec: cur.an.length ? Math.round(cur.an.reduce((a, d) => a + d.avgSessionSec, 0) / cur.an.length) : 0,
      aiItineraries: cur.an.reduce((a, d) => a + d.aiItineraries, 0),
    },
    totals: {
      users: users.length,
      travellers: users.filter((u) => u.role === "voyageur").length,
      destinations: destinations.length,
      tours: tours.length,
      tourViews: tours.reduce((a, t) => a + t.viewCount, 0),
      products: products.length,
      reviews: reviews.length,
      avgRating: Math.round((reviews.filter((r) => r.status === "publié").reduce((a, r) => a + r.rating, 0) / Math.max(1, reviews.filter((r) => r.status === "publié").length)) * 10) / 10,
      subscribers: repo.subscribers().count({ active: true }),
    },
    pending: {
      reservations: reservations.filter((r) => r.status === "en attente").length,
      orders: orders.filter((o) => o.status === "en attente" || o.status === "en préparation").length,
      reviews: reviews.filter((r) => r.status === "en attente").length,
      messages: messages.filter((m) => m.status === "nouveau").length,
      lowStock: products.filter((p) => p.stock <= 5).map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    },
  };
}

/** Flux d'activité récent, fusion de plusieurs collections. */
export function activityFeed(limit = 12) {
  type Item = { kind: "reservation" | "order" | "review" | "message" | "user" | "admin"; text: string; at: string; tone: "success" | "info" | "warning" | "danger"; href: string };
  const items: Item[] = [];
  repo.reservations().list({ orderBy: "created_at", dir: "desc", limit: 8 }).forEach((r) => items.push({ kind: "reservation", text: `Réservation ${r.ref} — ${r.itemName} (${r.total.toLocaleString("fr-FR")} MAD)`, at: r.createdAt!, tone: r.status === "annulé" ? "danger" : r.status === "en attente" ? "warning" : "success", href: "/admin/reservations" }));
  repo.orders().list({ orderBy: "created_at", dir: "desc", limit: 8 }).forEach((o) => items.push({ kind: "order", text: `Commande ${o.ref} — ${o.customerName}, ${o.total.toLocaleString("fr-FR")} MAD`, at: o.createdAt!, tone: o.status === "annulée" ? "danger" : "success", href: "/admin/marketplace" }));
  repo.reviews().list({ orderBy: "created_at", dir: "desc", limit: 6 }).forEach((r) => items.push({ kind: "review", text: `Avis ${r.rating}★ de ${r.author} — ${r.targetName ?? ""}`, at: r.createdAt!, tone: r.status === "en attente" ? "warning" : "info", href: "/admin/avis" }));
  repo.messages().list({ orderBy: "created_at", dir: "desc", limit: 5 }).forEach((m) => items.push({ kind: "message", text: `Message « ${m.subject} » de ${m.name}`, at: m.createdAt!, tone: m.status === "nouveau" ? "warning" : "info", href: "/admin/messages" }));
  repo.users().list({ orderBy: "created_at", dir: "desc", limit: 5 }).forEach((u) => items.push({ kind: "user", text: `Nouveau compte ${u.role} — ${u.name} (${u.country})`, at: u.createdAt!, tone: "info", href: "/admin/users" }));
  repo.log().list({ orderBy: "created_at", dir: "desc", limit: 6 }).forEach((l) => items.push({ kind: "admin", text: `${l.actor} ${l.action} « ${l.target} »${l.detail ? ` (${l.detail})` : ""}`, at: l.createdAt!, tone: "info", href: "/admin" }));
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
