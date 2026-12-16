import { handle, json, body } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { adminCollection, assertCanWrite, sanitize, stripSecrets, logAction } from "@/lib/server/admin";

export const dynamic = "force-dynamic";

export const GET = handle(async (req: Request, ctx: RouteContext<"/api/admin/c/[collection]">) => {
  await requireAdmin();
  const { collection } = await ctx.params;
  const url = new URL(req.url);
  const order = url.searchParams.get("order");
  const rows = adminCollection(collection).list({
    orderBy: order === "recent" ? "created_at" : "position",
    dir: order === "recent" ? "desc" : "asc",
  });
  return json(rows.map((r) => stripSecrets(collection, r)));
});

export const POST = handle(async (req: Request, ctx: RouteContext<"/api/admin/c/[collection]">) => {
  const admin = await requireAdmin();
  const { collection } = await ctx.params;
  assertCanWrite(admin, collection);
  const data = sanitize(admin, collection, await body(req));
  const created = adminCollection(collection).create(data);
  logAction(admin, "a créé", collection, created);
  return json(stripSecrets(collection, created), 201);
});
