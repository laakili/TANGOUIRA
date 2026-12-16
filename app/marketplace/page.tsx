import MarketplaceBrowser from "@/components/pages/MarketplaceBrowser";
import { getProducts, getArtisans, repo } from "@/lib/server/repo";
import { db } from "@/lib/server/db";
import { ShoppingBag, Star, Package, Truck } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Marketplace Artisanale Marocaine",
  description: "Achetez directement auprès des artisans marocains. Zellige, cuir, textile, épices, bijoux — artisanat authentique certifié.",
};

export default function MarketplacePage() {
  const products = getProducts();
  const artisans = getArtisans().length;
  const delivered = repo.orders().count({ status: "livrée" });
  const countries = (db().prepare("SELECT COUNT(DISTINCT json_extract(data,'$.country')) n FROM orders").get() as { n: number }).n;
  const rated = products.filter((p) => p.rating > 0);
  const avg = rated.reduce((a, p) => a + p.rating, 0) / Math.max(1, rated.length);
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
            Achetez directement auprès de {artisans} artisans et coopératives du Maroc.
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

      <MarketplaceBrowser products={products} />

      {/* Trust section */}
      <div className="bg-moroccan-100 border-t border-moroccan-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Star size={22} />, title: `${avg.toFixed(1).replace(".", ",")}/5`, subtitle: "Note moyenne acheteurs", color: "text-ochre" },
              { icon: <Package size={22} />, title: String(artisans), subtitle: "Artisans & coopératives vérifiés", color: "text-primary" },
              { icon: <Truck size={22} />, title: String(countries), subtitle: "Pays livrés", color: "text-teal" },
              { icon: <ShoppingBag size={22} />, title: delivered.toLocaleString("fr-FR"), subtitle: "Commandes livrées", color: "text-sky" },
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
