import { handle, json, body, str, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const user = await currentUser();
  if (!user) return json([]);
  return json(repo.favorites().list({ where: { userId: user.id } }));
});

/** Bascule un favori. Renvoie l'état final. */
export const POST = handle(async (req: Request) => {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Connectez-vous pour enregistrer vos favoris");
  const b = await body(req);
  const targetType = str(b.targetType, "type", { max: 30 });
  const targetId = str(b.targetId, "cible", { max: 40 });
  const [existing] = repo.favorites().list({ where: { userId: user.id, targetType, targetId } });
  if (existing) {
    repo.favorites().remove(existing.id);
    return json({ favorite: false });
  }
  repo.favorites().create({ userId: user.id, targetType, targetId });
  return json({ favorite: true }, 201);
});
