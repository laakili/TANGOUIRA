import { handle, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/auth";
import { repo } from "@/lib/server/repo";

export const dynamic = "force-dynamic";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Recherche transversale dans l'admin : réservations, commandes, utilisateurs, catalogue. */
export const GET = handle(async (req: Request) => {
  await requireAdmin();
  const q = norm((new URL(req.url).searchParams.get("q") ?? "").trim());
  if (q.length < 2) return json([]);
  const has = (...f: (string | undefined)[]) => f.some((x) => x && norm(x).includes(q));
  const out: { type: string; label: string; sub: string; href: string }[] = [];
  repo.reservations().list({ orderBy: "created_at", dir: "desc" }).filter((r) => has(r.ref, r.customerName, r.email, r.itemName)).slice(0, 5)
    .forEach((r) => out.push({ type: "Réservation", label: `${r.ref} — ${r.customerName}`, sub: `${r.itemName} · ${r.status}`, href: `/admin/reservations?q=${encodeURIComponent(r.ref)}` }));
  repo.orders().list({ orderBy: "created_at", dir: "desc" }).filter((o) => has(o.ref, o.customerName, o.email)).slice(0, 5)
    .forEach((o) => out.push({ type: "Commande", label: `${o.ref} — ${o.customerName}`, sub: `${o.total} MAD · ${o.status}`, href: `/admin/marketplace?tab=commandes&q=${encodeURIComponent(o.ref)}` }));
  repo.users().list().filter((u) => has(u.name, u.email)).slice(0, 5)
    .forEach((u) => out.push({ type: "Utilisateur", label: u.name, sub: `${u.email} · ${u.role}`, href: `/admin/users?q=${encodeURIComponent(u.email)}` }));
  repo.destinations().list().filter((d) => has(d.name, d.region)).slice(0, 3)
    .forEach((d) => out.push({ type: "Destination", label: d.name, sub: d.region, href: `/admin/destinations?q=${encodeURIComponent(d.name)}` }));
  repo.products().list().filter((p) => has(p.name, p.artisanName)).slice(0, 3)
    .forEach((p) => out.push({ type: "Produit", label: p.name, sub: `${p.price} MAD · stock ${p.stock}`, href: `/admin/marketplace?q=${encodeURIComponent(p.name)}` }));
  return json(out.slice(0, 14));
});
