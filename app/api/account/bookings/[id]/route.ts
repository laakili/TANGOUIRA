import { handle, json, body, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";
import type { ReservationStatus } from "@/lib/types";

/** Un partenaire confirme ou refuse une réservation reçue pour son établissement. */
export const PATCH = handle(async (req: Request, ctx: RouteContext<"/api/account/bookings/[id]">) => {
  const u = await currentUser();
  const est = (u as { establishment?: { type: string; id: string } } | null)?.establishment;
  if (!u || u.role !== "partenaire" || !est) throw new HttpError(403, "Réservé aux partenaires");
  const { id } = await ctx.params;
  const r = repo.reservations().get(id);
  if (!r || r.type !== est.type || r.itemId !== est.id) throw new HttpError(404, "Réservation introuvable");
  const { status } = await body<{ status: ReservationStatus }>(req);
  if (!["confirmé", "annulé"].includes(status) || r.status !== "en attente") throw new HttpError(422, "Action impossible sur cette réservation");
  return json(repo.reservations().update(id, { status, paymentStatus: status === "confirmé" ? "payé" : r.paymentStatus }));
});
