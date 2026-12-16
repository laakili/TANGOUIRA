"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";
import { cart, useCart } from "@/lib/client/cart";
import { fmtMAD } from "@/lib/client/api";

const FREE_SHIPPING = 1500;

export default function CartDrawer() {
  const { lines, open, subtotal, count } = useCart();
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[220] flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={cart.close} />
          <motion.aside
            initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }} transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="relative w-full max-w-md h-full bg-white flex flex-col shadow-2xl" aria-label="Panier"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-moroccan-100">
              <h2 className="font-black text-lg text-moroccan-black flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
                <ShoppingBag size={18} /> Mon panier <span className="text-sm font-medium text-moroccan-500">({count})</span>
              </h2>
              <button onClick={cart.close} className="p-2 rounded-full hover:bg-moroccan-100" aria-label="Fermer le panier"><X size={18} /></button>
            </div>

            {lines.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <ShoppingBag size={40} className="text-moroccan-200 mb-3" />
                <p className="text-moroccan-700 font-semibold">Votre panier est vide</p>
                <p className="text-moroccan-500 text-sm mb-5">Découvrez les créations de nos artisans.</p>
                <Link href="/marketplace" onClick={cart.close} className="btn-primary px-5 py-2.5 text-sm">Explorer la marketplace</Link>
              </div>
            ) : (
              <>
                <div className="px-5 py-3 text-xs" style={{ background: "#FDF8EE" }}>
                  <div className="flex items-center gap-2 text-moroccan-700 mb-1.5"><Truck size={13} />
                    {subtotal >= FREE_SHIPPING ? "Livraison offerte 🎉" : <>Plus que <b>{fmtMAD(FREE_SHIPPING - subtotal)}</b> pour la livraison offerte</>}
                  </div>
                  <div className="h-1.5 rounded-full bg-moroccan-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%`, background: "#C9A227" }} /></div>
                </div>
                <ul className="flex-1 overflow-y-auto divide-y divide-moroccan-100">
                  {lines.map((l) => (
                    <li key={l.productId} className="flex gap-3 p-4">
                      {l.image && <img src={l.image} alt={l.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <Link href={`/marketplace/produit/${l.productId}`} onClick={cart.close} className="font-semibold text-sm text-moroccan-800 line-clamp-2 hover:text-primary">{l.name}</Link>
                        {l.artisan && <div className="text-xs text-moroccan-500">{l.artisan}</div>}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-moroccan-200 rounded-lg">
                            <button onClick={() => cart.setQty(l.productId, l.quantity - 1)} className="p-1.5" aria-label="Diminuer"><Minus size={12} /></button>
                            <span className="w-7 text-center text-sm font-semibold">{l.quantity}</span>
                            <button onClick={() => cart.setQty(l.productId, l.quantity + 1)} disabled={l.quantity >= l.stock} className="p-1.5 disabled:opacity-30" aria-label="Augmenter"><Plus size={12} /></button>
                          </div>
                          <span className="font-bold text-sm text-moroccan-800">{fmtMAD(l.price * l.quantity)}</span>
                        </div>
                      </div>
                      <button onClick={() => cart.remove(l.productId)} className="self-start p-1.5 text-moroccan-400 hover:text-primary" aria-label="Retirer"><Trash2 size={14} /></button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-moroccan-100 p-5 space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-moroccan-600">Sous-total</span><span className="font-black text-moroccan-black text-lg">{fmtMAD(subtotal)}</span></div>
                  <Link href="/panier" onClick={cart.close} className="btn-primary w-full justify-center py-3">Passer commande</Link>
                  <button onClick={cart.close} className="w-full text-sm text-moroccan-600 hover:text-primary">Continuer mes achats</button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
