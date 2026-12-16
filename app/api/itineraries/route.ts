import { handle, json, body, str, num, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";

/** Enregistre un itinéraire généré dans le compte du voyageur. */
export const POST = handle(async (req: Request) => {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Connectez-vous pour sauvegarder votre itinéraire");
  const b = await body(req);
  if (!Array.isArray(b.program) || b.program.length === 0) throw new HttpError(422, "Programme manquant");
  const saved = repo.itineraries().create({
    title: str(b.title, "titre", { max: 140 }),
    description: str(b.description, "description", { max: 1200 }),
    days: num(b.days, "durée", { min: 1, max: 21, int: true }),
    budget: str(b.budget, "budget", { max: 20 }) as "moyen",
    interests: Array.isArray(b.interests) ? b.interests.slice(0, 8) : [],
    destinations: Array.isArray(b.destinations) ? b.destinations.slice(0, 10) : [],
    highlights: Array.isArray(b.highlights) ? b.highlights.slice(0, 8) : [],
    image: str(b.image, "image", { optional: true, max: 400 }),
    program: b.program,
    estimate: b.estimate,
    generatedByAI: true, rating: 0, userId: user.id, status: "privé",
  } as never);
  repo.users().update(user.id, { points: (user.points ?? 0) + 20 });
  return json(saved, 201);
});
