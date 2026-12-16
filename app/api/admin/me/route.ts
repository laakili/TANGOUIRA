import { handle, json, body, str, HttpError } from "@/lib/server/http";
import { currentAdmin, requireAdmin, publicUser } from "@/lib/server/auth";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { repo } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const a = await currentAdmin();
  if (!a) throw new HttpError(401, "Non connecté");
  return json(publicUser(a));
});

/** Mise à jour de son propre profil administrateur. */
export const PATCH = handle(async (req: Request) => {
  const a = await requireAdmin();
  const b = await body(req);
  const patch: Record<string, unknown> = {};
  if (b.name !== undefined) {
    patch.name = str(b.name, "nom", { min: 2, max: 80 });
    patch.avatar = String(patch.name).split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  }
  if (b.newPassword) {
    if (!verifyPassword(String(b.currentPassword ?? ""), a.passwordHash)) throw new HttpError(403, "Mot de passe actuel incorrect");
    patch.passwordHash = hashPassword(str(b.newPassword, "nouveau mot de passe", { min: 10, max: 200 }));
  }
  const u = repo.users().update(a.id, patch)!;
  repo.log().create({ actor: u.name, action: b.newPassword ? "a changé son mot de passe" : "a modifié son profil", target: u.email });
  return json(publicUser(u));
});
