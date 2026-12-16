import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, email, str } from "@/lib/server/http";
import { repo } from "@/lib/server/repo";
import type { ContactMessage } from "@/lib/types";

const KINDS: ContactMessage["kind"][] = ["contact", "partenariat", "support", "presse"];

export const POST = handle(async (req: Request) => {
  rateLimit(req, "contact", 5, 60 * 60_000);
  const b = await body(req);
  // champ piège anti-spam : rempli uniquement par les robots
  if (b.website) return json({ ok: true }, 201);
  const kind = KINDS.includes(b.kind as ContactMessage["kind"]) ? (b.kind as ContactMessage["kind"]) : "contact";
  const msg = repo.messages().create({
    name: str(b.name, "nom", { min: 2, max: 80 }), email: email(b.email),
    subject: str(b.subject, "sujet", { min: 3, max: 140 }),
    message: str(b.message, "message", { min: 10, max: 4000 }),
    company: str(b.company, "société", { optional: true, max: 120 }) || undefined,
    kind, status: "nouveau",
  } as Partial<ContactMessage> & Record<string, unknown>);
  return json({ ok: true, id: msg.id }, 201);
});
