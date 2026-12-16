import { handle, json, body } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { adminCollection, assertCanWrite } from "@/lib/server/admin";

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/admin/c/[collection]/[id]/move">) => {
  const admin = await requireAdmin();
  const { collection, id } = await ctx.params;
  assertCanWrite(admin, collection);
  const { direction } = await body<{ direction: "up" | "down" }>(req);
  adminCollection(collection).move(id, direction === "up" ? "up" : "down");
  return json({ ok: true });
});
