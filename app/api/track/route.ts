import { bumpDay, inc, countryFrom, deviceFrom, sourceFrom, isBot } from "@/lib/server/analytics";
import { rateLimit } from "@/lib/server/ratelimit";

export const dynamic = "force-dynamic";

type Hit =
  | { t: "view"; path: string; ref?: string; newSession?: boolean; newVisitor?: boolean; sessionPages?: number }
  | { t: "end"; duration: number };

/** Mesure d'audience interne, anonyme : aucun identifiant n'est stocké côté serveur. */
export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return new Response(null, { status: 204 });
  try { rateLimit(req, "track", 120, 60_000); } catch { return new Response(null, { status: 204 }); }
  let hit: Hit;
  try { hit = JSON.parse(await req.text()); } catch { return new Response(null, { status: 204 }); }

  if (hit.t === "view" && typeof hit.path === "string" && hit.path.startsWith("/") && !hit.path.startsWith("/admin")) {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    bumpDay((d) => {
      d.pageViews++;
      if (hit.path.startsWith("/360/visites/")) d.tours360++;
      if (hit.newSession) {
        d.visits++;
        d._singlePage = (d._singlePage ?? 0) + 1;
        inc(d.sources, sourceFrom(hit.ref ?? "", host.split(":")[0]));
        inc(d.countries, countryFrom(req.headers.get("accept-language")));
        inc(d.devices, deviceFrom(ua));
      } else if (hit.sessionPages === 2) {
        d._singlePage = Math.max(0, (d._singlePage ?? 0) - 1);
      }
      if (hit.newVisitor) d.uniqueVisitors++;
    });
  } else if (hit.t === "end" && Number.isFinite(hit.duration) && hit.duration > 0 && hit.duration < 4 * 3600) {
    bumpDay((d) => { d._durTotal = (d._durTotal ?? 0) + Math.round(hit.duration); d._durCount = (d._durCount ?? 0) + 1; });
  }
  return new Response(null, { status: 204 });
}
