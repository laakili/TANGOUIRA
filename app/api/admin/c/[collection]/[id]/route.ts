import { handle, json, body, HttpError } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { adminCollection, assertCanWrite, sanitize, stripSecrets, logAction } from "@/lib/server/admin";

export const dynamic = "force-dynamic";

type Ctx = RouteContext<"/api/admin/c/[collection]/[id]">;

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { collection, id } = await ctx.params;
  const row = adminCollection(collection).get(id);
  if (!row) throw new HttpError(404, "Élément introuvable");
  return json(stripSecrets(collection, row));
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const admin = await requireAdmin();
  const { collection, id } = await ctx.params;
  assertCanWrite(admin, collection);
  const col = adminCollection(collection);
  const existing = col.get(id);
  if (!existing) throw new HttpError(404, "Élément introuvable");
  const patch = sanitize(admin, collection, await body(req), existing);
  if (collection === "users" && id === admin.id && (patch.status === "suspendu" || (patch.role && patch.role !== admin.role))) {
    throw new HttpError(422, "Vous ne pouvez pas suspendre ou rétrograder votre propre compte");
  }
  const updated = col.update(id, patch)!;
  const detail = typeof patch.status === "string" ? `statut → ${patch.status}` : undefined;
  logAction(admin, "a modifié", collection, updated, detail);
  return json(stripSecrets(collection, updated));
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const admin = await requireAdmin();
  const { collection, id } = await ctx.params;
  assertCanWrite(admin, collection);
  if (collection === "settings") throw new HttpError(422, "Les paramètres ne peuvent pas être supprimés");
  if (collection === "users" && id === admin.id) throw new HttpError(422, "Vous ne pouvez pas supprimer votre propre compte");
  const col = adminCollection(collection);
  const existing = col.get(id);
  if (!existing) throw new HttpError(404, "Élément introuvable");
  col.remove(id);
  logAction(admin, "a supprimé", collection, existing);
  return json({ ok: true });
});
