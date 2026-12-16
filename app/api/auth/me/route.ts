import { handle, json } from "@/lib/server/http";
import { currentUser, publicUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const u = await currentUser();
  return json(u ? publicUser(u) : null);
});
