import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, str, email, num, dateStr, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo, getSettings } from "@/lib/server/repo";
import type { Reservation, ReservationType } from "@/lib/types";

export const dynamic = "force-dynamic";

const TYPES: ReservationType[] = ["hebergement", "activite", "restaurant", "transport", "fan_pack", "itineraire"];

/** Résout la prestation réservée et son prix depuis la base (jamais depuis le client). */
function resolveItem(type: ReservationType, id: string) {
  switch (type) {
    case "hebergement": {
      const a = repo.accommodations().get(id);
      if (!a) break;
      const city = repo.destinations().get(a.destinationId)?.name;
      return { name: a.name, city, price: a.pricePerNight, perNight: true };
    }
    case "activite": {
      const a = repo.activities().get(id);
      if (a) return { name: a.name, city: a.destination, price: a.price, maxPeople: a.maxPeople };
      break;
    }
    case "restaurant": {
      const r = repo.restaurants().get(id);
      if (r && !r.reservable) throw new HttpError(422, "Ce restaurant ne prend pas de réservation en ligne");
      if (r) return { name: r.name, city: r.city, price: r.avgPrice };
      break;
    }
    case "transport": {
      if (id.startsWith("route:")) {
        const r = repo.routes().get(id.slice(6));
        if (r) return { name: `${r.mode} ${r.from} → ${r.to}`, city: r.from, price: r.price };
        break;
      }
      const t = repo.transports().get(id);
      if (t) return { name: t.title, city: undefined, price: t.price, perUnit: true };
      break;
    }
    case "fan_pack": {
      const p = repo.fanPacks().get(id);
      if (p) return { name: p.name, city: "Casablanca", price: p.price, pack: p };
      break;
    }
    case "itineraire": {
      const i = repo.itineraries().get(id);
      const perDay = { economique: 650, moyen: 1300, premium: 2600, luxe: 5200 }[i?.budget ?? "moyen"];
      if (i) return { name: i.title, city: i.destinations[0], price: perDay * i.days };
      break;
    }
  }
  throw new HttpError(404, "Prestation introuvable");
}

export const POST = handle(async (req: Request) => {
  rateLimit(req, "reservation", 20, 60 * 60_000);
  const b = await body(req);
  if (getSettings().maintenance) throw new HttpError(503, "Le site est en maintenance, réessayez plus tard");
  const type = str(b.type, "type") as ReservationType;
  if (!TYPES.includes(type)) throw new HttpError(422, "Type de réservation invalide");
  const item = resolveItem(type, str(b.itemId, "prestation"));
  const user = await currentUser();

  const customerName = str(b.customerName ?? user?.name, "nom", { min: 2, max: 80 });
  const mail = email(b.email ?? user?.email);
  const phone = str(b.phone, "téléphone", { optional: true, max: 30 });
  const startDate = dateStr(b.startDate, "date d'arrivée", { notPast: true });
  const guests = num(b.guests ?? 1, "voyageurs", { min: 1, max: 30, int: true });
  if ("maxPeople" in item && item.maxPeople && guests > item.maxPeople) throw new HttpError(422, `Maximum ${item.maxPeople} participants pour cette activité`);

  let endDate: string | undefined;
  let units = guests;
  if ("perNight" in item && item.perNight) {
    endDate = dateStr(b.endDate, "date de départ");
    const nights = Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000);
    if (nights < 1) throw new HttpError(422, "La date de départ doit suivre la date d'arrivée");
    if (nights > 30) throw new HttpError(422, "Séjour limité à 30 nuits");
    units = nights;
  } else if ("perUnit" in item && item.perUnit) {
    units = num(b.units ?? 1, "durée", { min: 1, max: 30, int: true });
  } else if (type === "itineraire") {
    units = guests;
  }

  if ("pack" in item && item.pack) {
    const left = (item.pack.stock ?? 0) - (item.pack.sold ?? 0);
    if (left < guests) throw new HttpError(409, "Plus assez de places disponibles pour ce pack");
    repo.fanPacks().update(item.pack.id, { sold: (item.pack.sold ?? 0) + guests });
  }

  const total = Math.round(item.price * units * (type === "hebergement" && guests > 2 ? 1.4 : 1));
  const count = repo.reservations().count();
  const r = repo.reservations().create({
    ref: `TGR-${type[0].toUpperCase()}${10240 + count + 1}`,
    type, itemId: String(b.itemId), itemName: item.name, city: item.city,
    userId: user?.id, customerName, email: mail, phone, country: user?.country,
    startDate, endDate, time: str(b.time, "heure", { optional: true, max: 5 }) || undefined,
    guests, unitPrice: item.price, total, currency: "MAD",
    status: type === "restaurant" ? "confirmé" : "en attente",
    paymentStatus: "en attente",
    notes: str(b.notes, "notes", { optional: true, max: 500 }) || undefined,
  } as Partial<Reservation> & Record<string, unknown>);

  if (user) {
    repo.users().update(user.id, { bookings: (user.bookings ?? 0) + 1, points: (user.points ?? 0) + Math.round(total / 20) });
  }
  return json(r, 201);
});

/** Retrouver une réservation : référence + email. */
export const GET = handle(async (req: Request) => {
  const url = new URL(req.url);
  const ref = str(url.searchParams.get("ref"), "référence", { max: 30 }).toUpperCase();
  const mail = email(url.searchParams.get("email"));
  const r = repo.reservations().findBy("ref", ref);
  if (!r || r.email !== mail) throw new HttpError(404, "Aucune réservation ne correspond à ces informations");
  return json(r);
});
