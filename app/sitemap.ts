import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getDestinations, getTours, getProducts, getItineraries, getPosts } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority = 0.6, freq: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly") =>
    ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: freq, priority });
  return [
    page("/", 1, "daily"),
    ...["/explorer/destinations", "/explorer/categories", "/explorer/carte", "/360/visites", "/360/videos", "/360/galerie", "/itineraires", "/itineraires/creer",
      "/marketplace", "/reserver/hebergements", "/reserver/activites", "/reserver/restaurants", "/reserver/transport", "/podcasts", "/blog",
      "/fan-experience-2030", "/partenaires", "/a-propos", "/contact"].map((p) => page(p, 0.8)),
    ...["/mentions-legales", "/confidentialite", "/credits-photos"].map((p) => page(p, 0.2, "yearly")),
    ...getDestinations().map((d) => ({ ...page(`/explorer/destinations/${d.slug}`, 0.7), lastModified: new Date((d as { updatedAt?: string }).updatedAt ?? now) })),
    ...getTours().map((t) => page(`/360/visites/${t.id}`, 0.5)),
    ...getProducts().map((p) => ({ ...page(`/marketplace/produit/${p.id}`, 0.6), lastModified: new Date((p as { updatedAt?: string }).updatedAt ?? now) })),
    ...getItineraries().map((i) => page(`/itineraires/${i.id}`, 0.6)),
    ...getPosts().map((p) => ({ ...page(`/blog/${p.slug}`, 0.6, "monthly"), lastModified: new Date(p.updatedAt ?? now) })),
  ];
}
