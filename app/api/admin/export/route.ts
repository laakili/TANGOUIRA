import { handle, HttpError } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { adminCollection, stripSecrets } from "@/lib/server/admin";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  if (v === undefined || v === null) return "";
  const s = typeof v === "object" ? (Array.isArray(v) ? v.map((x) => (typeof x === "object" ? (x as { name?: string }).name ?? JSON.stringify(x) : x)).join(" | ") : JSON.stringify(v)) : String(v);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Export CSV (séparateur « ; » compatible Excel FR) d'une collection. */
export const GET = handle(async (req: Request) => {
  await requireAdmin();
  const name = new URL(req.url).searchParams.get("collection") ?? "";
  if (!name) throw new HttpError(422, "Collection manquante");
  const rows = adminCollection(name).list({ orderBy: "created_at", dir: "desc" }).map((r) => stripSecrets(name, r));
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const csv = "﻿" + [cols.join(";"), ...rows.map((r) => cols.map((c) => cell((r as Record<string, unknown>)[c])).join(";"))].join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="tangouira-${name}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
});
