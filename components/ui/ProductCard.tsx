"use client";
import Link from "next/link";
import { ShoppingCart, Star, MapPin } from "lucide-react";
import { cart } from "@/lib/client/cart";
import { FavoriteButton } from "@/components/ui/Actions";
import { useState } from "react";
import type { Product } from "@/lib/types";

interface Props { product: Product }

export default function ProductCard({ product: p }: Props) {
  const [added, setAdded] = useState(false);

  function handleCart(e: React.MouseEvent) {
    e.preventDefault();
    if (p.stock < 1) return;
    cart.add({ productId: p.id, name: p.name, price: p.price, image: p.images[0], stock: p.stock, artisan: p.artisanName });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <Link href={`/marketplace/produit/${p.id}`} className="block group">
      <div className="card bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(25,18,8,.07)" }}>

        {/* Image */}
        <div className="relative h-52 overflow-hidden bg-pierre-100">
          <img
            src={p.images[0]}
            alt={p.name}
            className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
            loading="lazy"
          />

          {/* Wishlist */}
          <FavoriteButton targetType="product" targetId={p.id} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all bg-white text-[#897869]" />

          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <span className="badge-dark">{p.category}</span>
          </div>

          {/* Low stock */}
          {p.stock <= 5 && (
            <div className="absolute bottom-3 left-3">
              <span className="badge-rouge">⚡ Plus que {p.stock}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="text-brun-700 font-semibold text-sm leading-snug mb-2 line-clamp-2">
            {p.name}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex">
              {[1,2,3,4,5].map((s) => (
                <Star
                  key={s}
                  size={10}
                  className={s <= Math.round(p.rating) ? "text-or fill-current" : "text-pierre-300 fill-current"}
                />
              ))}
            </div>
            <span className="text-pierre text-[10px]">({p.reviewCount})</span>
          </div>

          {/* Artisan */}
          <div className="flex items-center gap-1 text-pierre text-xs mb-4">
            <MapPin size={10} />
            <span className="truncate">{p.artisanName} · {p.region}</span>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-lg font-black text-encre">{p.price}</span>
              <span className="text-pierre text-xs ml-1">MAD</span>
              <div className="text-pierre text-[10px]">≈ {Math.round(p.price / 11)} EUR</div>
            </div>
            <button
              onClick={handleCart}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all"
              style={added
                ? { background: "#1E6B5A", color: "white" }
                : { background: "linear-gradient(135deg, #C9A227, #A07A18)", color: "#1C0505" }
              }
            >
              <ShoppingCart size={12} />
              {p.stock < 1 ? "Épuisé" : added ? "Ajouté ✓" : "Ajouter"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
