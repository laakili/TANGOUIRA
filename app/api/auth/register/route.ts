import { handle, json, body, email, str, HttpError } from "@/lib/server/http";
import { setSession, publicUser } from "@/lib/server/auth";
import { hashPassword } from "@/lib/server/password";
import { repo, getSettings } from "@/lib/server/repo";
import type { User } from "@/lib/types";
import { bumpDay } from "@/lib/server/analytics";
import { rateLimit } from "@/lib/server/ratelimit";

export const POST = handle(async (req: Request) => {
  if (!getSettings().allowSignups) throw new HttpError(403, "Les inscriptions sont temporairement fermées");
  rateLimit(req, "register", 5, 60 * 60_000);
  const b = await body(req);
  const name = str(b.name, "nom", { min: 2, max: 80 });
  const mail = email(b.email);
  const password = str(b.password, "mot de passe", { min: 8, max: 200 });
  const country = str(b.country, "pays", { optional: true, max: 60 }) || "Non renseigné";
  if (repo.users().findBy("email", mail)) throw new HttpError(409, "Un compte existe déjà avec cet email");
  const initials = name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const user = repo.users().create({
    name, email: mail, country, role: "voyageur", status: "actif", avatar: initials,
    passwordHash: hashPassword(password), points: 100, bookings: 0, spent: 0, language: "fr",
    lastLoginAt: new Date().toISOString(),
  } as Partial<User> & Record<string, unknown>);
  if (b.newsletter && !repo.subscribers().findBy("email", mail)) {
    repo.subscribers().create({ email: mail, source: "inscription", language: "fr", active: true });
  }
  bumpDay((d) => { d.signups++; });
  await setSession("user", user.id);
  return json(publicUser(user), 201);
});
