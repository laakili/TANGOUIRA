import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, HttpError } from "@/lib/server/http";
import { assistantReply, type ChatTurn } from "@/lib/server/assistant";

export const dynamic = "force-dynamic";

export const POST = handle(async (req: Request) => {
  rateLimit(req, "assistant", 40, 60 * 60_000);
  const b = await body<{ messages?: ChatTurn[] }>(req);
  const messages = (b.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }))
    .slice(-12);
  if (!messages.length || messages[messages.length - 1].role !== "user") throw new HttpError(422, "Message manquant");
  // l'API exige un premier tour utilisateur
  while (messages[0]?.role === "assistant") messages.shift();
  return json(await assistantReply(messages));
});
