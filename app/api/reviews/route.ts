import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, str, num, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo, getReviews, ratingSummary } from "@/lib/server/repo";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPES: Review["targetType"][] = ["destination", "product", "accommodation", "activity", "restaurant", "tour", "itinerary"];

const TARGETS: Record<Review["targetType"], () => { get(id: string): { name?: string; title?: string } | null }> = {
  destination: repo.destinations, product: repo.products, accommodation: repo.accommodations,
  activity: repo.activities, restaurant: repo.restaurants, tour: repo.tours, itinerary: repo.itineraries,
};

export const GET = handle(async (req: Request) => {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") as Review["targetType"];
  const id = url.searchParams.get("id") ?? "";
  if (!TYPES.includes(type)) throw new HttpError(422, "Type invalide");
  return json({ reviews: getReviews(type, id).slice(0, 50), summary: ratingSummary(type, id) });
});

export const POST = handle(async (req: Request) => {
  rateLimit(req, "review", 10, 60 * 60_000);
  const b = await body(req);
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Connectez-vous pour laisser un avis");
  const targetType = str(b.targetType, "type") as Review["targetType"];
  if (!TYPES.includes(targetType)) throw new HttpError(422, "Type invalide");
  const targetId = str(b.targetId, "cible", { max: 40 });
  const target = TARGETS[targetType]().get(targetId);
  if (!target) throw new HttpError(404, "Élément introuvable");
  const already = repo.reviews().list({ where: { targetType, targetId, userId: user.id } });
  if (already.length) throw new HttpError(409, "Vous avez déjà laissé un avis ici");
  const review = repo.reviews().create({
    targetType, targetId, targetName: target.name ?? target.title, userId: user.id, author: user.name,
    country: user.country, rating: num(b.rating, "note", { min: 1, max: 5, int: true }),
    title: str(b.title, "titre", { optional: true, max: 120 }) || undefined,
    comment: str(b.comment, "commentaire", { min: 10, max: 1500 }),
    status: "en attente",
  } as Partial<Review> & Record<string, unknown>);
  return json(review, 201);
});
