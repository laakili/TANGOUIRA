"use client";
import type { Product } from "@/lib/types";
import { notFound } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Star, ShoppingCart, Truck, Shield, Award, MapPin, Play, Package } from "lucide-react";
import { cart } from "@/lib/client/cart";
import { toast } from "@/lib/client/api";
import { FavoriteButton, ShareButton } from "@/components/ui/Actions";


export default function ProductPage({ id, products }: { id: string; products: Product[] }) {
  const product = products.find((p) => p.id === id);
  if (!product) notFound();

  return <ProductDetail product={product} products={products} />;
}

function ProductDetail({ product, products }: { product: Product; products: Product[] }) {
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);

  function handleCart() {
    if (product.stock < 1) { toast.error("Produit en rupture de stock"); return; }
    cart.add({ productId: product.id, name: product.name, price: product.price, image: product.images[0], stock: product.stock, artisan: product.artisanName }, qty);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  }

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-moroccan-200 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-moroccan-600">
            <Link href="/" className="hover:text-primary">Accueil</Link>
            <span>/</span>
            <Link href="/marketplace" className="hover:text-primary">Marketplace</Link>
            <span>/</span>
            <span className="text-moroccan-800 font-medium line-clamp-1">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Images */}
          <div>
            {/* Main image */}
            <div className="relative rounded-2xl overflow-hidden bg-moroccan-100 mb-3" style={{ aspectRatio: "1" }}>
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <FavoriteButton targetType="product" targetId={product.id} className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform text-moroccan-600" />
            </div>
            {/* Thumbnails */}
            <div className="flex gap-2">
              {product.images.map((img: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === i ? "border-primary" : "border-moroccan-200 hover:border-moroccan-400"
                  }`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
              {/* Video thumbnail */}
              <button className="w-20 h-20 rounded-xl overflow-hidden border-2 border-moroccan-200 hover:border-primary transition-all relative bg-moroccan-100">
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Play size={18} className="text-moroccan-400" />
                  <span className="text-[10px] text-moroccan-400 mt-1">Vidéo</span>
                </div>
              </button>
            </div>
          </div>

          {/* Product info */}
          <div>
            {/* Category & badges */}
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-moroccan-100 text-moroccan-600 text-xs font-medium rounded-full">
                {product.category}
              </span>
              {product.stock <= 5 && (
                <span className="px-3 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-full">
                  ⚠️ Plus que {product.stock} en stock
                </span>
              )}
            </div>

            <h1
              className="text-3xl font-bold text-moroccan-black mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={star <= Math.round(product.rating) ? "text-ochre fill-current" : "text-moroccan-200 fill-current"}
                  />
                ))}
              </div>
              <span className="font-semibold text-moroccan-800">{product.rating}</span>
              <span className="text-moroccan-600 text-sm">({product.reviewCount} avis vérifiés)</span>
            </div>

            {/* Artisan info */}
            <div className="flex items-center gap-3 p-4 bg-sand-light rounded-xl mb-5">
              <div className="w-12 h-12 rounded-full bg-terracotta/20 flex items-center justify-center text-terracotta font-bold text-lg">
                {product.artisanName.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-moroccan-800 text-sm">{product.artisanName}</div>
                <div className="text-moroccan-600 text-xs">{product.cooperative}</div>
                <div className="flex items-center gap-1 text-moroccan-600 text-xs">
                  <MapPin size={10} />
                  {product.region}
                </div>
              </div>
              <Award size={18} className="ml-auto text-ochre" />
            </div>

            {/* Price */}
            <div className="mb-5">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-moroccan-black">{product.price}</span>
                <span className="text-xl text-moroccan-600">MAD</span>
                <span className="text-moroccan-600 text-sm">(≈ {Math.round(product.price / 11)} EUR)</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-moroccan-600 leading-relaxed mb-5">{product.description}</p>

            {/* Delivery */}
            <div className="p-4 bg-white rounded-xl border border-moroccan-200 mb-5">
              <h4 className="font-semibold text-moroccan-800 text-sm mb-3 flex items-center gap-2">
                <Truck size={15} className="text-primary" />
                Livraison
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-moroccan-600">🇲🇦 Maroc</span>
                  <span className="font-medium text-moroccan-800">{product.deliveryMorocco}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-moroccan-600">🌍 International</span>
                  <span className="font-medium text-moroccan-800">{product.deliveryEurope}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-moroccan-600">🏪 Retrait sur place</span>
                  <span className="font-medium text-teal">Gratuit</span>
                </div>
              </div>
            </div>

            {/* Qty + Cart */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border border-moroccan-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-12 text-moroccan-600 hover:text-primary hover:bg-moroccan-100 transition-colors font-bold"
                >
                  −
                </button>
                <span className="w-12 text-center font-semibold text-moroccan-800">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="w-10 h-12 text-moroccan-600 hover:text-primary hover:bg-moroccan-100 transition-colors font-bold"
                >
                  +
                </button>
              </div>
              <button
                onClick={handleCart}
                disabled={product.stock < 1}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all ${
                  addedToCart ? "bg-teal text-white" : "bg-primary text-white hover:bg-primary-dark"
                }`}
              >
                <ShoppingCart size={18} />
                {product.stock < 1 ? "Rupture de stock" : addedToCart ? "✓ Ajouté au panier !" : `Ajouter au panier — ${(product.price * qty).toLocaleString("fr-FR")} MAD`}
              </button>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <FavoriteButton targetType="product" targetId={product.id} label className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 hover:text-primary text-sm font-medium transition-all" />
              <ShareButton title={product.name} label className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 hover:text-primary text-sm font-medium transition-all" />
            </div>

            {/* Trust */}
            <div className="flex items-center gap-3 mt-5 pt-5 border-t border-moroccan-200">
              {[
                { icon: <Shield size={14} />, text: "Paiement sécurisé" },
                { icon: <Package size={14} />, text: "Emballage soigné" },
                { icon: <Award size={14} />, text: "Artisanat certifié" },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-1.5 text-moroccan-600 text-xs">
                  <span className="text-teal">{icon}</span>
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Story section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div
            className="rounded-2xl p-8 zellige-bg"
            style={{ background: "linear-gradient(135deg, #F5EDE0, #E8D5B7)" }}
          >
            <h3
              className="text-2xl font-bold text-moroccan-black mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Histoire de l&apos;artisan
            </h3>
            <p className="text-moroccan-600 leading-relaxed mb-4">{product.story}</p>
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag: string) => (
                <span key={tag} className="px-3 py-1 bg-white/60 text-moroccan-600 text-xs rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3
              className="text-xl font-bold text-moroccan-black mb-5"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Avis clients
            </h3>
            <div className="space-y-4">
              {[
                { name: "Marie T.", country: "🇫🇷", rating: 5, text: "Magnifique pièce artisanale, exactement comme décrit. Livraison rapide et emballage parfait.", date: "Il y a 2 semaines" },
                { name: "Ahmed K.", country: "🇩🇪", rating: 5, text: "Qualité exceptionnelle. On sent vraiment le savoir-faire traditionnel. Je recommande vivement !", date: "Il y a 1 mois" },
                { name: "Sarah L.", country: "🇨🇦", rating: 4, text: "Très beau produit, authentique et unique. Légère différence avec la photo mais c'est normal pour l'artisanat.", date: "Il y a 2 mois" },
              ].map((review) => (
                <div key={review.name} className="p-4 bg-white rounded-xl border border-moroccan-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                        {review.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-moroccan-800 text-sm">{review.country} {review.name}</div>
                        <div className="text-moroccan-600 text-xs">{review.date}</div>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={12} className={s <= review.rating ? "text-ochre fill-current" : "text-moroccan-200 fill-current"} />
                      ))}
                    </div>
                  </div>
                  <p className="text-moroccan-600 text-sm">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div>
            <h3
              className="text-2xl font-bold text-moroccan-black mb-6"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Produits similaires
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((p) => (
                <Link key={p.id} href={`/marketplace/produit/${p.id}`}>
                  <div className="card-hover flex gap-3 p-3 bg-white rounded-2xl border border-moroccan-200 cursor-pointer">
                    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-moroccan-800 text-sm line-clamp-2 mb-1">{p.name}</h4>
                      <div className="flex items-center gap-0.5 mb-1">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} size={10} className={s <= Math.round(p.rating) ? "text-ochre fill-current" : "text-moroccan-200 fill-current"} />
                        ))}
                      </div>
                      <div className="text-moroccan-800 font-bold text-sm">{p.price} MAD</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
