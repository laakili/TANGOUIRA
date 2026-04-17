import { products } from "@/lib/data";
import ProductCard from "@/components/ui/ProductCard";
import { ShoppingBag, Star, Package, Truck } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marketplace Artisanale Marocaine",
  description: "Achetez directement auprès des artisans marocains. Zellige, cuir, textile, épices, bijoux — artisanat authentique certifié.",
};

const categories = [
  { label: "Tout", icon: "🛍️", count: products.length },
  { label: "Zellige & Poterie", icon: "🏺", count: 45 },
  { label: "Textile & Mode", icon: "👗", count: 120 },
  { label: "Maroquinerie", icon: "👜", count: 80 },
  { label: "Épices & Bio", icon: "🌿", count: 60 },
  { label: "Bijoux", icon: "💍", count: 95 },
  { label: "Tapis & Décoration", icon: "🪬", count: 70 },
  { label: "Coffrets Cadeaux", icon: "🎁", count: 35 },
];

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="relative py-16 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Artisanat Marocain</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-5xl lg:text-6xl font-black mb-4"
            style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}
          >
            Marketplace
          </h1>
          <p className="text-xl max-w-2xl mx-auto mb-8" style={{ color: "rgba(245,230,200,.6)" }}>
            Achetez directement auprès de 500+ artisans et coopératives du Maroc.
            Commerce équitable, livraison internationale garantie.
          </p>

          {/* Guarantees */}
          <div className="flex items-center justify-center gap-8 flex-wrap">
            {[
              { icon: "✅", label: "Certifié origine Maroc" },
              { icon: "🤝", label: "Commerce équitable" },
              { icon: "🚚", label: "Livraison internationale" },
              { icon: "🔄", label: "Retours 30 jours" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm" style={{ color: "rgba(245,230,200,.65)" }}>
                <span>{icon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar filters */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-5">
              <h3 className="font-bold text-moroccan-800 mb-4">Catégories</h3>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <button
                    key={cat.label}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm text-moroccan-600 hover:text-primary hover:bg-moroccan-100 transition-all text-left"
                  >
                    <span className="flex items-center gap-2">
                      {cat.icon} {cat.label}
                    </span>
                    <span className="text-xs text-moroccan-400">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-5">
              <h3 className="font-bold text-moroccan-800 mb-4">Prix (MAD)</h3>
              <div className="space-y-2">
                {["0 - 200 MAD", "200 - 500 MAD", "500 - 1000 MAD", "1000+ MAD"].map((range) => (
                  <label key={range} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                    <input type="checkbox" className="accent-primary" />
                    {range}
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-moroccan-200">
              <h3 className="font-bold text-moroccan-800 mb-4">Région</h3>
              <div className="space-y-2">
                {["Fès", "Marrakech", "Meknès", "Essaouira", "Souss-Massa", "Atlas"].map((region) => (
                  <label key={region} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                    <input type="checkbox" className="accent-primary" />
                    {region}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Products grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-moroccan-600 text-sm">
                <span className="font-semibold text-moroccan-800">{products.length}</span> produits trouvés
              </p>
              <select className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 outline-none focus:border-primary bg-white">
                <option>Trier : Populaires</option>
                <option>Prix croissant</option>
                <option>Prix décroissant</option>
                <option>Meilleures notes</option>
                <option>Nouveautés</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Load more */}
            <div className="text-center">
              <button className="btn-primary px-8 py-3">
                Charger plus de produits
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trust section */}
      <div className="bg-moroccan-100 border-t border-moroccan-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Star size={22} />, title: "4.8/5", subtitle: "Note moyenne acheteurs", color: "text-ochre" },
              { icon: <Package size={22} />, title: "500+", subtitle: "Artisans & coopératives", color: "text-primary" },
              { icon: <Truck size={22} />, title: "50+", subtitle: "Pays de livraison", color: "text-teal" },
              { icon: <ShoppingBag size={22} />, title: "10k+", subtitle: "Commandes livrées", color: "text-sky" },
            ].map(({ icon, title, subtitle, color }) => (
              <div key={title} className="text-center">
                <div className={`flex justify-center mb-2 ${color}`}>{icon}</div>
                <div className="text-2xl font-black text-moroccan-black">{title}</div>
                <div className="text-moroccan-600 text-sm">{subtitle}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
