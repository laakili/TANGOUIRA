import { handle, json } from "@/lib/server/http";
import { searchAll } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async (req: Request) => {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return json(searchAll(q.slice(0, 80)));
});
