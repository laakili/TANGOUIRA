import { handle, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { assertCanWrite } from "@/lib/server/admin";
import { repo } from "@/lib/server/repo";
import { transaction } from "@/lib/server/db";
import { defaultHeroSlides } from "@/lib/heroData";

/** Restaure les slides Hero par défaut. */
export const POST = handle(async () => {
  const admin = await requireAdmin();
  assertCanWrite(admin, "hero_slides");
  transaction(() => {
    repo.heroSlides().list().forEach((s) => repo.heroSlides().remove(s.id));
    defaultHeroSlides.forEach((s) => repo.heroSlides().create({ ...s }, { id: s.id }));
  });
  repo.log().create({ actor: admin.name, action: "a restauré", target: "les slides Hero par défaut" });
  return json({ ok: true });
});
