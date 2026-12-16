import { handle, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { buildStats, activityFeed, type Period } from "@/lib/server/stats";
import { repo } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async (req: Request) => {
  await requireAdmin();
  const p = new URL(req.url).searchParams.get("period") as Period | null;
  const period: Period = p && ["7j", "30j", "90j", "1an"].includes(p) ? p : "30j";
  const strip = <T extends { passwordHash?: string }>(u: T) => { const { passwordHash: _h, ...rest } = u; void _h; return rest; };
  return json({
    ...buildStats(period),
    activity: activityFeed(14),
    recentUsers: repo.users().list({ orderBy: "created_at", dir: "desc", limit: 6 }).map(strip),
    recentOrders: repo.orders().list({ orderBy: "created_at", dir: "desc", limit: 6 }),
    upcoming: repo.reservations().list({ where: { status: "confirmé" } })
      .filter((r) => r.startDate >= new Date().toISOString().slice(0, 10))
      .sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 6),
  });
});
