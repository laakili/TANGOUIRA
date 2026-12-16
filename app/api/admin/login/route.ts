import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, email, str, HttpError } from "@/lib/server/http";
import { authenticate, isAdminRole, setSession, publicUser } from "@/lib/server/auth";

export const POST = handle(async (req: Request) => {
  const b = await body(req);
  rateLimit(req, "admin-login", 5, 15 * 60_000, email(b.email));
  const user = authenticate(email(b.email), str(b.password, "mot de passe", { max: 200 }));
  if (!user || !isAdminRole(user.role)) throw new HttpError(401, "Identifiants incorrects. Vérifiez votre email et mot de passe.");
  await setSession("admin", user.id);
  return json(publicUser(user));
});
