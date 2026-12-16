import { handle, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";
import { activityFeed } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  await requireAdmin();
  const counts = {
    reservations: repo.reservations().count({ status: "en attente" }),
    orders: repo.orders().count({ status: "en attente" }) + repo.orders().count({ status: "en préparation" }),
    reviews: repo.reviews().count({ status: "en attente" }),
    messages: repo.messages().count({ status: "nouveau" }),
  };
  return json({ counts, total: Object.values(counts).reduce((a, b) => a + b, 0), feed: activityFeed(8) });
});
