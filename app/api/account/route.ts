import { handle, json, body, str, HttpError } from "@/lib/server/http";
import { currentUser, publicUser } from "@/lib/server/auth";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { repo, getSettings } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

async function me() {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "Non connecté");
  return u;
}

/** Tableau de bord du voyageur : profil, réservations, commandes, favoris, avis. */
export const GET = handle(async () => {
  const u = await me();
  const favs = repo.favorites().list({ where: { userId: u.id } });
  const favorites = favs.map((f) => {
    if (f.targetType === "destination") { const d = repo.destinations().get(f.targetId); return d && { ...f, label: d.name, image: d.image, href: `/explorer/destinations/${d.slug}` }; }
    if (f.targetType === "product") { const p = repo.products().get(f.targetId); return p && { ...f, label: p.name, image: p.images[0], href: `/marketplace/produit/${p.id}` }; }
    if (f.targetType === "tour") { const t = repo.tours().get(f.targetId); return t && { ...f, label: t.title, image: t.thumbnail, href: `/360/visites/${t.id}` }; }
    if (f.targetType === "itinerary") { const t = repo.itineraries().get(f.targetId); return t && { ...f, label: t.title, image: t.image, href: `/itineraires/${t.id}` }; }
    return null;
  }).filter(Boolean);
  // Données professionnelles selon le rôle
  let pro: Record<string, unknown> | null = null;
  const ext = u as typeof u & { artisanId?: string; establishment?: { type: string; id: string } };
  if (u.role === "artisan") {
    const commission = getSettings().commissionRate;
    const products = repo.products().list().filter((p) => (ext.artisanId ? p.artisanId === ext.artisanId : p.artisanName === u.name));
    const ids = new Set(products.map((p) => p.id));
    const orders = repo.orders().list({ orderBy: "created_at", dir: "desc" })
      .filter((o) => o.items.some((l) => ids.has(l.productId)))
      .map((o) => ({ ...o, items: o.items.filter((l) => ids.has(l.productId)) }));
    const valid = orders.filter((o) => o.status !== "annulée");
    const gross = valid.reduce((a, o) => a + o.items.reduce((s, l) => s + l.price * l.quantity, 0), 0);
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - (5 - i));
      const key = d.toISOString().slice(0, 7);
      return { label: d.toLocaleDateString("fr-FR", { month: "short" }), value: valid.filter((o) => o.createdAt!.startsWith(key)).reduce((a, o) => a + o.items.reduce((s, l) => s + l.price * l.quantity, 0), 0) };
    });
    pro = { kind: "artisan", commission, products, orders: orders.slice(0, 30), gross, net: Math.round(gross * (1 - commission / 100)), units: valid.reduce((a, o) => a + o.items.reduce((s, l) => s + l.quantity, 0), 0), months };
  }
  if (u.role === "partenaire" && ext.establishment) {
    const { type, id } = ext.establishment;
    const est = type === "hebergement" ? repo.accommodations().get(id) : type === "restaurant" ? repo.restaurants().get(id) : repo.activities().get(id);
    const bookings = repo.reservations().list({ where: { type, itemId: id }, orderBy: "created_at", dir: "desc" });
    const active = bookings.filter((b) => b.status !== "annulé");
    const today = new Date().toISOString().slice(0, 10);
    pro = {
      kind: "partenaire", establishment: est, bookings: bookings.slice(0, 40),
      revenue: active.reduce((a, b) => a + b.total, 0), upcoming: active.filter((b) => b.startDate >= today).length,
      pending: bookings.filter((b) => b.status === "en attente").length,
      reviews: repo.reviews().list({ where: { targetType: type === "hebergement" ? "accommodation" : type === "restaurant" ? "restaurant" : "activity", targetId: id, status: "publié" }, orderBy: "created_at", dir: "desc" }).slice(0, 10),
    };
  }

  return json({
    pro,
    user: publicUser(u),
    reservations: repo.reservations().list({ where: { userId: u.id }, orderBy: "created_at", dir: "desc" }),
    orders: repo.orders().list({ where: { userId: u.id }, orderBy: "created_at", dir: "desc" }),
    reviews: repo.reviews().list({ where: { userId: u.id }, orderBy: "created_at", dir: "desc" }),
    itineraries: repo.itineraries().list({ where: { userId: u.id }, orderBy: "created_at", dir: "desc" }),
    favorites,
  });
});

export const PATCH = handle(async (req: Request) => {
  const u = await me();
  const b = await body(req);
  const patch: Record<string, unknown> = {};
  if (b.name !== undefined) patch.name = str(b.name, "nom", { min: 2, max: 80 });
  if (b.phone !== undefined) patch.phone = str(b.phone, "téléphone", { optional: true, max: 30 });
  if (b.country !== undefined) patch.country = str(b.country, "pays", { optional: true, max: 60 });
  if (b.city !== undefined) patch.city = str(b.city, "ville", { optional: true, max: 60 });
  if (b.language !== undefined) patch.language = str(b.language, "langue", { max: 5 });
  if (b.newPassword) {
    if (!verifyPassword(String(b.currentPassword ?? ""), u.passwordHash)) throw new HttpError(403, "Mot de passe actuel incorrect");
    patch.passwordHash = hashPassword(str(b.newPassword, "nouveau mot de passe", { min: 8, max: 200 }));
  }
  return json(publicUser(repo.users().update(u.id, patch)!));
});
