import { handle, json } from "@/lib/server/http";
import { clearSession } from "@/lib/server/auth";

export const POST = handle(async () => {
  await clearSession("user");
  return json({ ok: true });
});
