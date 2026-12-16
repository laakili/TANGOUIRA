import { handle, json, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";

/** Annulation d'une réservation par son titulaire (jusqu'à 48 h avant). */
export const DELETE = handle(async (_req: Request, ctx: RouteContext<"/api/reservations/[id]">) => {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "Non connecté");
  const { id } = await ctx.params;
  const r = repo.reservations().get(id);
  if (!r || r.userId !== u.id) throw new HttpError(404, "Réservation introuvable");
  if (r.status === "annulé" || r.status === "terminé") throw new HttpError(422, "Cette réservation ne peut plus être annulée");
  if (Date.parse(r.startDate) - Date.now() < 48 * 3_600_000) throw new HttpError(422, "Annulation possible jusqu'à 48 h avant la date prévue");
  return json(repo.reservations().update(id, { status: "annulé", paymentStatus: r.paymentStatus === "payé" ? "remboursé" : r.paymentStatus }));
});
