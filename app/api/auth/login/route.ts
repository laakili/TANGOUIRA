import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, email, str, HttpError } from "@/lib/server/http";
import { authenticate, setSession, publicUser, isAdminRole } from "@/lib/server/auth";

export const POST = handle(async (req: Request) => {
  const b = await body(req);
  rateLimit(req, "login", 8, 15 * 60_000, email(b.email));
  const user = authenticate(email(b.email), str(b.password, "mot de passe", { max: 200 }));
  if (!user) throw new HttpError(401, "Email ou mot de passe incorrect");
  await setSession("user", user.id);
  if (isAdminRole(user.role)) await setSession("admin", user.id);
  return json(publicUser(user));
});
