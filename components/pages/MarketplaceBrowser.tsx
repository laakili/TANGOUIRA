"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/lib/types";

const ICONS: Record<string, string> = {
  "Zellige & Poterie": "🏺", "Textile & Mode": "👗", "Maroquinerie": "👜", "Épices & Cosmétiques": "🌿",
  "Tapis & Textile": "🪬", "Décoration & Métal": "🏮", "Bois & Marqueterie": "🪵",
};
const PRICES = [{ l: "0 - 200 MAD", min: 0, max: 200 }, { l: "200 - 500 MAD", min: 200, max: 500 }, { l: "500 - 1000 MAD", min: 500, max: 1000 }, { l: "1000+ MAD", min: 1000, max: 1e9 }];
const PAGE = 9;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type P = Product & { sales?: number; createdAt?: string };

export default function MarketplaceBrowser({ products }: { products: P[] }) {
  const [cat, setCat] = useState("");
  const [prices, setPrices] = useState<number[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);

  const categories = useMemo(() => Object.entries(products.reduce<Record<string, number>>((a, p) => ({ ...a, [p.category]: (a[p.category] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]), [products]);
  const allRegions = useMemo(() => [...new Set(products.map((p) => p.region))].sort(), [products]);

  const list = useMemo(() => {
    const r = products.filter((p) => (!cat || p.category === cat) &&
      (!prices.length || prices.some((i) => p.price >= PRICES[i].min && p.price < PRICES[i].max)) &&
      (!regions.length || regions.includes(p.region)) &&
      (!q || norm(`${p.name} ${p.artisanName} ${p.cooperative} ${p.tags.join(" ")} ${p.region}`).includes(norm(q))));
    if (sort === "popular") r.sort((a, b) => (b.sales ?? 0) - (a.sales ?? 0));
    if (sort === "asc") r.sort((a, b) => a.price - b.price);
    if (sort === "desc") r.sort((a, b) => b.price - a.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating);
    if (sort === "new") r.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    return r;
  }, [products, cat, prices, regions, q, sort]);

  useEffect(() => setShown(PAGE), [cat, prices, regions, q, sort]);
  const reset = () => { setCat(""); setPrices([]); setRegions([]); setQ(""); };
  const filtered = cat || prices.length || regions.length || q;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl p-4 border border-moroccan-200 mb-5 flex items-center gap-2">
            <Search size={15} className="text-moroccan-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" className="flex-1 text-sm outline-none text-moroccan-800" />
          </div>
          <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-5">
            <h3 className="font-bold text-moroccan-800 mb-4 flex items-center justify-between">Catégories {filtered ? <button onClick={reset} className="text-xs text-primary font-medium flex items-center gap-1"><X size={11} /> Effacer</button> : null}</h3>
            <div className="space-y-1">
              {[["", products.length] as [string, number], ...categories].map(([label, count]) => (
                <button key={label || "all"} onClick={() => setCat(label)} className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm transition-all text-left ${cat === label ? "bg-primary/10 text-primary font-semibold" : "text-moroccan-600 hover:text-primary hover:bg-moroccan-100"}`}>
                  <span className="flex items-center gap-2">{label ? ICONS[label] ?? "🛍️" : "🛍️"} {label || "Tout"}</span>
                  <span className="text-xs text-moroccan-400">{count}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-moroccan-200 mb-5">
            <h3 className="font-bold text-moroccan-800 mb-4">Prix (MAD)</h3>
            <div className="space-y-2">
              {PRICES.map((r, i) => (
                <label key={r.l} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="accent-primary" checked={prices.includes(i)} onChange={(e) => setPrices((p) => (e.target.checked ? [...p, i] : p.filter((x) => x !== i)))} />{r.l}
                </label>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-moroccan-200">
            <h3 className="font-bold text-moroccan-800 mb-4">Région</h3>
            <div className="space-y-2">
              {allRegions.map((region) => (
                <label key={region} className="flex items-center gap-2 text-sm text-moroccan-600 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="accent-primary" checked={regions.includes(region)} onChange={(e) => setRegions((r) => (e.target.checked ? [...r, region] : r.filter((x) => x !== region)))} />{region}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <p className="text-moroccan-600 text-sm"><span className="font-semibold text-moroccan-800">{list.length}</span> produit{list.length > 1 ? "s" : ""} trouvé{list.length > 1 ? "s" : ""}</p>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-600 outline-none focus:border-primary bg-white" aria-label="Trier">
              <option value="popular">Trier : Meilleures ventes</option>
              <option value="asc">Prix croissant</option>
              <option value="desc">Prix décroissant</option>
              <option value="rating">Meilleures notes</option>
              <option value="new">Nouveautés</option>
            </select>
          </div>
          {list.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-moroccan-200 text-moroccan-700">Aucun produit ne correspond.<button onClick={reset} className="block mx-auto mt-2 text-sm text-primary font-semibold">Réinitialiser les filtres</button></div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
                {list.slice(0, shown).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              {shown < list.length && (
                <div className="text-center">
                  <button onClick={() => setShown((s) => s + PAGE)} className="btn-primary px-8 py-3">Charger plus de produits ({list.length - shown})</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
