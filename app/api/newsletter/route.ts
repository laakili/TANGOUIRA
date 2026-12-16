import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, email, str } from "@/lib/server/http";
import { repo } from "@/lib/server/repo";

export const POST = handle(async (req: Request) => {
  rateLimit(req, "newsletter", 10, 60 * 60_000);
  const b = await body(req);
  const mail = email(b.email);
  const existing = repo.subscribers().findBy("email", mail);
  if (existing) {
    if (!existing.active) repo.subscribers().update(existing.id, { active: true });
    return json({ ok: true, already: existing.active });
  }
  repo.subscribers().create({ email: mail, source: str(b.source, "source", { optional: true, max: 40 }) || "site", language: "fr", active: true });
  return json({ ok: true }, 201);
});
