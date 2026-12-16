import { rateLimit } from "@/lib/server/ratelimit";
import { handle, json, body, str, email, num, HttpError } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { repo, getSettings } from "@/lib/server/repo";
import { transaction } from "@/lib/server/db";
import { isDemo } from "@/lib/server/mode";
import type { Order, OrderLine } from "@/lib/types";

export const dynamic = "force-dynamic";

export const POST = handle(async (req: Request) => {
  rateLimit(req, "order", 10, 60 * 60_000);
  const b = await body<Record<string, unknown> & { items?: { productId: string; quantity: number }[] }>(req);
  const settings = getSettings();
  if (settings.maintenance) throw new HttpError(503, "Le site est en maintenance, réessayez plus tard");
  if (!Array.isArray(b.items) || b.items.length === 0) throw new HttpError(422, "Votre panier est vide");
  if (b.items.length > 30) throw new HttpError(422, "Trop d'articles dans le panier");

  const user = await currentUser();
  const customerName = str(b.customerName ?? user?.name, "nom", { min: 2, max: 80 });
  const mail = email(b.email ?? user?.email);
  const address = str(b.address, "adresse", { min: 5, max: 200 });
  const city = str(b.city, "ville", { max: 80 });
  const country = str(b.country, "pays", { max: 60 });
  // Hors démo, seul le paiement à la livraison est proposé tant qu'aucun prestataire de paiement n'est branché.
  const paymentMethod = (isDemo && ["carte", "paypal", "à la livraison"].includes(String(b.paymentMethod)) ? b.paymentMethod : "à la livraison") as Order["paymentMethod"];

  const order = transaction(() => {
    const lines: OrderLine[] = b.items!.map((it) => {
      const p = repo.products().get(String(it.productId));
      if (!p || (p.status && p.status !== "publié")) throw new HttpError(404, "Un produit du panier n'est plus disponible");
      const quantity = num(it.quantity, "quantité", { min: 1, max: 20, int: true });
      if (p.stock < quantity) throw new HttpError(409, `Stock insuffisant pour « ${p.name} » (${p.stock} restant)`);
      repo.products().update(p.id, { stock: p.stock - quantity, sales: (p.sales ?? 0) + quantity });
      return { productId: p.id, name: p.name, price: p.price, quantity, image: p.images[0] };
    });
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const shipping = subtotal >= settings.freeShippingThreshold ? 0 : country.toLowerCase() === "maroc" ? 35 : 120;
    const n = repo.orders().count();
    return repo.orders().create({
      ref: `CMD-${50100 + n + 1}`, userId: user?.id, customerName, email: mail,
      phone: str(b.phone, "téléphone", { optional: true, max: 30 }) || undefined,
      address, city, country, items: lines, subtotal, shipping, total: subtotal + shipping,
      currency: "MAD", status: paymentMethod === "à la livraison" ? "en attente" : "en préparation", paymentMethod,
    } as Partial<Order> & Record<string, unknown>);
  });

  if (user) repo.users().update(user.id, { spent: (user.spent ?? 0) + order.total, points: (user.points ?? 0) + Math.round(order.total / 20) });
  return json(order, 201);
});
