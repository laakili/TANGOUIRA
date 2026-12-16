import { collection, db } from "./db";
import type {
  Destination, VirtualTour, Product, Itinerary, Accommodation,
} from "../data";
import type {
  ActivityItem, Restaurant, TransportOption, TransportRoute, Post, Partner, Testimonial,
  PodcastItem, HostCity, FanPack, User, Reservation, Order, Review, Subscriber,
  ContactMessage, AnalyticsDay, SiteSettings, Artisan, Favorite, LogEntry,
} from "../types";
import type { HeroSlide } from "../heroData";

type WithStatus = { status?: string };
const published = <T extends WithStatus>(rows: T[]) => rows.filter((r) => !r.status || r.status === "publié");

export const repo = {
  destinations: () => collection<Destination & WithStatus>("destinations"),
  tours: () => collection<VirtualTour & WithStatus>("tours"),
  products: () => collection<Product & WithStatus & { sales?: number }>("products"),
  artisans: () => collection<Artisan>("artisans"),
  itineraries: () => collection<Itinerary & WithStatus & { bookings?: number; program?: ItineraryDay[]; userId?: string }>("itineraries"),
  accommodations: () => collection<Accommodation & WithStatus>("accommodations"),
  activities: () => collection<ActivityItem>("activities"),
  restaurants: () => collection<Restaurant>("restaurants"),
  transports: () => collection<TransportOption>("transports"),
  routes: () => collection<TransportRoute>("routes"),
  podcasts: () => collection<PodcastItem>("podcasts"),
  posts: () => collection<Post>("posts"),
  partners: () => collection<Partner>("partners"),
  testimonials: () => collection<Testimonial>("testimonials"),
  heroSlides: () => collection<HeroSlide>("hero_slides"),
  hostCities: () => collection<HostCity>("host_cities"),
  fanPacks: () => collection<FanPack>("fan_packs"),
  fanEvents: () => collection<{ id: string; [k: string]: unknown }>("fan_events"),
  users: () => collection<User>("users"),
  reservations: () => collection<Reservation>("reservations"),
  orders: () => collection<Order>("orders"),
  reviews: () => collection<Review>("reviews"),
  subscribers: () => collection<Subscriber>("subscribers"),
  messages: () => collection<ContactMessage>("messages"),
  favorites: () => collection<Favorite>("favorites"),
  analytics: () => collection<AnalyticsDay>("analytics_daily"),
  settings: () => collection<SiteSettings>("settings"),
  log: () => collection<LogEntry>("activity_log"),
};

export interface ItineraryDay { day: number; city: string; title: string; morning: string; afternoon: string; evening: string; stay?: string }

// ─── Lectures publiques ────────────────────────────────────────────────────

export const getDestinations = () => published(repo.destinations().list());
export const getDestination = (slug: string) => {
  const d = repo.destinations().findBy("slug", slug);
  return d && (!d.status || d.status === "publié") ? d : null;
};
export const getTours = () => published(repo.tours().list());
export const getTour = (id: string) => repo.tours().get(id);
export const getProducts = () => published(repo.products().list());
export const getProduct = (id: string) => repo.products().get(id);
export const getItineraries = () => published(repo.itineraries().list()).filter((i) => !i.userId);
export const getItinerary = (id: string) => repo.itineraries().get(id);
export const getAccommodations = () => published(repo.accommodations().list());
export const getActivities = () => published(repo.activities().list());
export const getRestaurants = () => published(repo.restaurants().list());
export const getTransports = () => repo.transports().list();
export const getRoutes = () => repo.routes().list();
export const getPodcasts = () => published(repo.podcasts().list());
export const getPosts = () => published(repo.posts().list({ orderBy: "created_at", dir: "desc" }));
export const getPost = (slug: string) => repo.posts().findBy("slug", slug) ?? repo.posts().get(slug);
export const getPartners = () => repo.partners().list().filter((p) => p.status === "actif");
export const getTestimonials = () => repo.testimonials().list().filter((t) => t.approved !== false);
export const getHeroSlides = () => repo.heroSlides().list().filter((s) => s.active);
export const getFanExperience = () => ({ hostCities: repo.hostCities().list(), packs: repo.fanPacks().list() });
export const getSettings = () => repo.settings().get("site")!;
export const getArtisans = () => repo.artisans().list();

export function getReviews(targetType: Review["targetType"], targetId: string) {
  return repo.reviews().list({ where: { targetType, targetId, status: "publié" }, orderBy: "created_at", dir: "desc" });
}

export function ratingSummary(targetType: Review["targetType"], targetId: string) {
  const row = db().prepare(
    `SELECT COUNT(*) AS n, AVG(json_extract(data,'$.rating')) AS avg FROM reviews
     WHERE json_extract(data,'$.targetType') = ? AND json_extract(data,'$.targetId') = ? AND json_extract(data,'$.status') = 'publié'`,
  ).get(targetType, targetId) as { n: number; avg: number | null };
  return { count: row.n, average: row.avg ? Math.round(row.avg * 10) / 10 : null };
}

export function platformCounters() {
  const q = (sql: string) => (db().prepare(sql).get() as { n: number }).n;
  return {
    destinations: q("SELECT COUNT(*) n FROM destinations"),
    tours: q("SELECT COUNT(*) n FROM tours"),
    products: q("SELECT COUNT(*) n FROM products"),
    artisans: q("SELECT COUNT(*) n FROM artisans"),
    travellers: q("SELECT COUNT(*) n FROM users WHERE json_extract(data,'$.role') = 'voyageur'"),
    reservations: q("SELECT COUNT(*) n FROM reservations WHERE json_extract(data,'$.status') != 'annulé'"),
    reviews: q("SELECT COUNT(*) n FROM reviews WHERE json_extract(data,'$.status') = 'publié'"),
    tourViews: q("SELECT COALESCE(SUM(json_extract(data,'$.viewCount')),0) n FROM tours"),
  };
}

export function searchAll(query: string, limit = 6) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const nq = norm(q);
  const hit = (...fields: (string | undefined)[]) => fields.some((f) => f && norm(f).includes(nq));
  type Hit = { type: string; label: string; sub: string; href: string; image?: string };
  const out: Hit[] = [];
  getDestinations().filter((d) => hit(d.name, d.region, d.tagline)).forEach((d) => out.push({ type: "Destination", label: d.name, sub: d.region, href: `/explorer/destinations/${d.slug}`, image: d.image }));
  getTours().filter((t) => hit(t.title, t.destinationName)).forEach((t) => out.push({ type: "Visite 360°", label: t.title, sub: t.destinationName, href: `/360/visites/${t.id}`, image: t.thumbnail }));
  getProducts().filter((p) => hit(p.name, p.category, p.region)).forEach((p) => out.push({ type: "Artisanat", label: p.name, sub: `${p.price} MAD`, href: `/marketplace/produit/${p.id}`, image: p.images[0] }));
  getActivities().filter((a) => hit(a.name, a.destination, a.category)).forEach((a) => out.push({ type: "Activité", label: a.name, sub: a.destination, href: `/reserver/activites?q=${encodeURIComponent(a.name)}`, image: a.image }));
  getAccommodations().filter((a) => hit(a.name, a.location)).forEach((a) => out.push({ type: "Hébergement", label: a.name, sub: a.location, href: `/reserver/hebergements?q=${encodeURIComponent(a.name)}`, image: a.image }));
  getItineraries().filter((i) => hit(i.title, ...i.destinations)).forEach((i) => out.push({ type: "Itinéraire", label: i.title, sub: `${i.days} jours`, href: `/itineraires/${i.id}`, image: i.image }));
  getPosts().filter((p) => hit(p.title, p.category)).forEach((p) => out.push({ type: "Article", label: p.title, sub: p.category, href: `/blog/${p.slug}`, image: p.image }));
  return out.slice(0, limit * 3);
}
