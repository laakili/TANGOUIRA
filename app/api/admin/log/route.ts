import { handle, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  await requireAdmin();
  return json(repo.log().list({ orderBy: "created_at", dir: "desc", limit: 100 }));
});
