import Link from "next/link";
import { ArrowRight, ShoppingBag, Shield, Star, Truck } from "lucide-react";
import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/lib/types";

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function MarketplaceSection({ products }: { products: Product[] }) {
  return (
    <section className="py-20 relative overflow-hidden" style={{ background: "linear-gradient(165deg, #0A0101 0%, #1A0404 50%, #250707 100%)" }}>
      {/* Gold shimmer borders */}
      <div className="absolute top-0 inset-x-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}60, ${GOLD}, ${GOLD}60, transparent)` }} />
      <div className="absolute bottom-0 inset-x-0 h-[1px]" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}30, ${GOLD}50, ${GOLD}30, transparent)` }} />
      {/* Ambient glow */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ background: `radial-gradient(ellipse 60% 50% at 80% 50%, ${GOLD}40, transparent)` }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* ── Header ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-12">
          <div className="lg:col-span-2">
            {/* Ornamental tag */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8" style={{ background: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[.3em]" style={{ color: GOLD }}>Artisanat Authentique</span>
              <div className="h-px w-8" style={{ background: GOLD }} />
            </div>
            <h2 className="font-black mb-4" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: "rgba(245,230,200,.95)" }}>
              Marketplace <span style={{ color: GOLD }}>Artisanale</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed max-w-lg mb-5" style={{ color: "rgba(245,230,200,.6)" }}>
              Achetez directement auprès des artisans et coopératives du Maroc.
              Chaque pièce raconte une histoire, chaque achat soutient un savoir-faire ancestral.
            </p>
            <div className="flex flex-wrap gap-5">
              {[
                { icon: Shield, label: "Certifié origine Maroc" },
                { icon: Star,   label: "Commerce équitable" },
                { icon: Truck,  label: "Livraison internationale" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm font-medium" style={{ color: "rgba(245,230,200,.7)" }}>
                  <Icon size={14} style={{ color: GOLD }} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Stats card — dark luxury */}
          <div
            className="rounded-2xl p-6 flex flex-col justify-between min-h-[160px]"
            style={{
              background: `linear-gradient(135deg, ${WINE} 0%, #3A0A0A 100%)`,
              border: `1px solid ${GOLD}30`,
              boxShadow: `0 8px 32px rgba(28,5,5,.3), inset 0 1px 0 ${GOLD}20`,
            }}
          >
            <ShoppingBag size={26} style={{ color: `${GOLD}60` }} />
            <div>
              <div className="text-4xl font-black mb-1" style={{ color: GOLD }}>500+</div>
              <div className="text-sm" style={{ color: "rgba(245,230,200,.7)" }}>Produits artisanaux authentiques</div>
              <div className="mt-2 text-xs" style={{ color: "rgba(245,230,200,.4)" }}>Artisans vérifiés de tout le Maroc</div>
            </div>
          </div>
        </div>

        {/* ── Products ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* ── Category pills ── */}
        <div className="flex flex-wrap gap-2.5 mb-10">
          {[
            { label: "🏺 Zellige & Poterie",  href: "/marketplace?cat=zellige" },
            { label: "👗 Textile & Mode",      href: "/marketplace?cat=textile" },
            { label: "👜 Maroquinerie",         href: "/marketplace?cat=maroquinerie" },
            { label: "🌿 Épices & Bio",         href: "/marketplace?cat=epices" },
            { label: "💍 Bijoux",               href: "/marketplace?cat=bijoux" },
            { label: "🎁 Coffrets cadeaux",     href: "/marketplace?cat=coffrets" },
          ].map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={{ background: "rgba(255,255,255,.06)", color: "rgba(245,230,200,.8)", border: `1px solid rgba(201,162,39,.3)` }}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="flex justify-center">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
              color: WINE,
              boxShadow: `0 4px 20px rgba(201,162,39,.35)`,
            }}
          >
            <ShoppingBag size={16} />
            Explorer tout l&apos;artisanat marocain
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
