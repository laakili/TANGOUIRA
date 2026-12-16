"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Minus, Plus, Trash2, Lock, CreditCard, Truck, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { cart, useCart } from "@/lib/client/cart";
import { useSession } from "@/lib/client/session";
import { api, toast, fmtMAD } from "@/lib/client/api";

const COUNTRIES = ["Maroc", "France", "Belgique", "Suisse", "Espagne", "Allemagne", "Italie", "Pays-Bas", "Royaume-Uni", "Canada", "États-Unis"];
const inputCls = "w-full px-3 py-2.5 rounded-xl text-sm text-moroccan-800 outline-none border border-moroccan-200 focus:border-primary bg-white";

type Order = { ref: string; total: number; status: string; email: string };

export default function Checkout({ freeShipping }: { freeShipping: number }) {
  const { lines, subtotal } = useCart();
  const { user } = useSession();
  const [f, setF] = useState({ customerName: "", email: "", phone: "", address: "", city: "", country: "Maroc", paymentMethod: (process.env.NEXT_PUBLIC_DEMO === "1") ? "carte" : "à la livraison" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Order | null>(null);

  useEffect(() => {
    if (user) setF((x) => ({ ...x, customerName: x.customerName || user.name, email: x.email || user.email, phone: x.phone || user.phone || "", city: x.city || user.city || "", country: user.country && COUNTRIES.includes(user.country) ? user.country : x.country }));
  }, [user]);

  const shipping = lines.length === 0 ? 0 : subtotal >= freeShipping ? 0 : f.country === "Maroc" ? 35 : 120;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const o = await api<Order>("/api/orders", { body: { ...f, items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })) } });
      setDone(o);
      cart.clear();
      window.scrollTo({ top: 0 });
    } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-cream pt-28 pb-16 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-3xl p-8 text-center shadow-moroccan">
          <CheckCircle2 size={52} className="mx-auto text-vert mb-3" />
          <h1 className="text-3xl font-black text-moroccan-black mb-2" style={{ fontFamily: "var(--font-display)" }}>Merci pour votre commande !</h1>
          <p className="text-moroccan-600 text-sm mb-6">Nos artisans préparent vos pièces avec soin. Un email de confirmation a été envoyé à <b>{done.email}</b>.</p>
          <div className="inline-flex flex-col items-center px-6 py-4 rounded-2xl mb-6" style={{ background: "#FDF8EE", border: "1px solid #EBD9AE" }}>
            <span className="text-xs uppercase tracking-widest text-moroccan-600">Commande</span>
            <span className="text-2xl font-black text-primary">{done.ref}</span>
            <span className="text-sm font-semibold text-moroccan-800 mt-1">{fmtMAD(done.total)} · {done.status}</span>
          </div>
          <div className="flex gap-2 justify-center">
            {user && <Link href="/profil?tab=commandes" className="btn-primary px-5 py-2.5 text-sm">Suivre ma commande</Link>}
            <Link href="/marketplace" className="px-5 py-2.5 rounded-xl border border-moroccan-200 text-sm">Continuer mes achats</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-moroccan-600 hover:text-primary mb-4"><ArrowLeft size={14} /> Retour à la marketplace</Link>
        <h1 className="text-3xl font-black text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>Finaliser ma commande</h1>

        {lines.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <ShoppingBag size={42} className="mx-auto text-moroccan-200 mb-3" />
            <p className="font-semibold text-moroccan-800">Votre panier est vide</p>
            <Link href="/marketplace" className="btn-primary px-5 py-2.5 text-sm mt-5 inline-flex">Découvrir l&apos;artisanat</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-5">
              <section className="bg-white rounded-2xl p-6 border border-moroccan-200">
                <h2 className="font-bold text-moroccan-800 mb-4 flex items-center gap-2"><Truck size={16} /> Livraison</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input required minLength={2} placeholder="Nom complet" value={f.customerName} onChange={(e) => setF({ ...f, customerName: e.target.value })} className={inputCls} autoComplete="name" />
                  <input required type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={inputCls} autoComplete="email" />
                  <input type="tel" placeholder="Téléphone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={inputCls} autoComplete="tel" />
                  <select value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} className={inputCls}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <input required minLength={5} placeholder="Adresse" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} className={`${inputCls} sm:col-span-2`} autoComplete="street-address" />
                  <input required placeholder="Ville" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className={inputCls} autoComplete="address-level2" />
                </div>
              </section>
              <section className="bg-white rounded-2xl p-6 border border-moroccan-200">
                <h2 className="font-bold text-moroccan-800 mb-4 flex items-center gap-2"><CreditCard size={16} /> Paiement</h2>
                <div className="grid sm:grid-cols-3 gap-3">
                  {((process.env.NEXT_PUBLIC_DEMO === "1") ? [["carte", "💳 Carte bancaire (CMI)"], ["paypal", "🅿️ PayPal"], ["à la livraison", "💵 À la livraison"]] : [["à la livraison", "💵 Paiement à la livraison"]]).map(([v, l]) => (
                    <label key={v} className={`px-3 py-3 rounded-xl border-2 text-sm cursor-pointer text-center ${f.paymentMethod === v ? "border-primary bg-primary/5 text-primary font-semibold" : "border-moroccan-200 text-moroccan-700"}`}>
                      <input type="radio" name="pay" value={v} checked={f.paymentMethod === v} onChange={() => setF({ ...f, paymentMethod: v })} className="sr-only" />{l}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-moroccan-500 mt-3 flex items-center gap-1.5"><Lock size={11} /> {(process.env.NEXT_PUBLIC_DEMO === "1") ? "Environnement de démonstration : aucun prélèvement réel n'est effectué." : "Le paiement en ligne par carte arrive bientôt. Vous réglez à la réception de votre commande."}</p>
              </section>
            </div>

            <aside className="lg:col-span-2 bg-white rounded-2xl p-6 border border-moroccan-200 h-fit lg:sticky lg:top-24">
              <h2 className="font-bold text-moroccan-800 mb-4">Récapitulatif</h2>
              <ul className="divide-y divide-moroccan-100 mb-4">
                {lines.map((l) => (
                  <li key={l.productId} className="flex gap-3 py-3">
                    {l.image && <img src={l.image} alt="" className="w-14 h-14 rounded-lg object-cover" />}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-moroccan-800 line-clamp-1">{l.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <button type="button" onClick={() => cart.setQty(l.productId, l.quantity - 1)} className="p-1 rounded border border-moroccan-200" aria-label="Diminuer"><Minus size={10} /></button>
                        <span className="text-xs w-5 text-center">{l.quantity}</span>
                        <button type="button" onClick={() => cart.setQty(l.productId, l.quantity + 1)} disabled={l.quantity >= l.stock} className="p-1 rounded border border-moroccan-200 disabled:opacity-30" aria-label="Augmenter"><Plus size={10} /></button>
                        <button type="button" onClick={() => cart.remove(l.productId)} className="p-1 text-moroccan-400 hover:text-primary ml-1" aria-label="Retirer"><Trash2 size={11} /></button>
                      </div>
                    </div>
                    <div className="text-sm font-bold">{fmtMAD(l.price * l.quantity)}</div>
                  </li>
                ))}
              </ul>
              <div className="space-y-1.5 text-sm border-t border-moroccan-100 pt-3">
                <div className="flex justify-between"><span className="text-moroccan-600">Sous-total</span><span>{fmtMAD(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-moroccan-600">Livraison {f.country === "Maroc" ? "Maroc" : "internationale"}</span><span>{shipping === 0 ? "Offerte" : fmtMAD(shipping)}</span></div>
                <div className="flex justify-between text-lg font-black text-moroccan-black pt-2"><span>Total</span><span>{fmtMAD(subtotal + shipping)}</span></div>
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full justify-center py-3 mt-5">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />} Confirmer la commande
              </button>
              <p className="text-[11px] text-moroccan-500 text-center mt-3">85 % du prix revient directement à l&apos;artisan.</p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
