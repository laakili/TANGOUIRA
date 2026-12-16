import { handle, json, body, num, str, HttpError } from "@/lib/server/http";
import { buildPlan, type Budget } from "@/lib/server/planner";
import { enrichWithClaude } from "@/lib/server/ai";
import { bumpDay } from "@/lib/server/analytics";
import { rateLimit } from "@/lib/server/ratelimit";

export const dynamic = "force-dynamic";

const BUDGETS: Budget[] = ["economique", "moyen", "premium", "luxe"];

export const POST = handle(async (req: Request) => {
  rateLimit(req, "generate", 30, 60 * 60_000);
  const b = await body(req);
  const t0 = Date.now();
  const budget = String(b.budget) as Budget;
  if (!BUDGETS.includes(budget)) throw new HttpError(422, "Budget invalide");
  const interests = Array.isArray(b.interests) ? b.interests.map(String).slice(0, 6) : [];
  const plan = buildPlan({
    days: num(b.days, "durée", { min: 1, max: 21, int: true }),
    budget,
    interests,
    group: str(b.group, "groupe", { optional: true, max: 20 }) || "couple",
    travelers: b.travelers ? num(b.travelers, "voyageurs", { min: 1, max: 12, int: true }) : undefined,
    startCity: str(b.startCity, "ville de départ", { optional: true, max: 40 }) || undefined,
    destinations: Array.isArray(b.destinations) ? b.destinations.map(String).slice(0, 8) : undefined,
  });
  const result = await enrichWithClaude(plan);
  bumpDay((d) => { d.aiItineraries++; });
  return json({ ...result, generatedInMs: Date.now() - t0 });
});
