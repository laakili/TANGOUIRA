import { getPosts } from "@/lib/server/repo";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog & Guides de Voyage — TANGOUIRA",
  description: "Guides de voyage, conseils pratiques, actualités touristiques et découvertes culturelles du Maroc sur le blog TANGOUIRA.",
};

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ categorie?: string }> }) {
  const { categorie } = await searchParams;
  const all = getPosts().map((p) => ({ ...p, id: p.slug, date: fmt(p.publishedAt) }));
  const categories = ["Tous", ...[...new Set(all.map((a) => a.category))]];
  const articles = categorie ? all.filter((a) => a.category === categorie) : all;
  const featured = (!categorie && all.find((a) => a.featured)) || articles[0];
  const rest = articles.filter((a) => a !== featured);

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Header */}
      <div className="zellige-bg-dark py-14" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Inspirations & Guides</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-5xl font-black mb-3"
            style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}
          >
            Blog & Guides
          </h1>
          <p className="text-lg" style={{ color: "rgba(245,230,200,.6)" }}>
            Inspirations, conseils pratiques et découvertes — tout pour préparer votre voyage au Maroc.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category filters */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {categories.map((cat) => {
            const on = (cat === "Tous" && !categorie) || cat === categorie;
            return (
              <Link
                key={cat}
                href={cat === "Tous" ? "/blog" : `/blog?categorie=${encodeURIComponent(cat)}`}
                scroll={false}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={on ? { background: "#9B2419", color: "white", border: "1px solid #9B2419" } : { background: "white", color: "#4A3525", border: "1px solid #DDD0BC" }}
              >
                {cat} <span className="opacity-60 text-xs">{cat === "Tous" ? all.length : all.filter((a) => a.category === cat).length}</span>
              </Link>
            );
          })}
        </div>

        {/* Featured article */}
        {featured && <div className="mb-10">
          <Link href={`/blog/${featured.id}`}>
            <div className="card-hover grid grid-cols-1 md:grid-cols-2 bg-white rounded-3xl overflow-hidden border border-moroccan-200 cursor-pointer">
              <div className="relative h-64 md:h-auto overflow-hidden">
                <img src={featured.image} alt={featured.title} className="w-full h-full object-cover" />
                <span className="absolute top-4 left-4 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-full">
                  ⭐ À la une
                </span>
              </div>
              <div className="p-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                    {featured.category}
                  </span>
                  <span className="text-moroccan-600 text-xs">{featured.date}</span>
                  <span className="text-moroccan-400 text-xs">·</span>
                  <span className="text-moroccan-600 text-xs">{featured.readTime} de lecture</span>
                </div>
                <h2
                  className="text-2xl font-bold text-moroccan-black mb-3"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {featured.title}
                </h2>
                <p className="text-moroccan-600 leading-relaxed mb-4">{featured.excerpt}</p>
                <div className="flex items-center gap-2 text-moroccan-600 text-sm">
                  <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-primary text-xs font-bold">
                    {featured.author.charAt(0)}
                  </div>
                  {featured.author}
                </div>
              </div>
            </div>
          </Link>
        </div>}

        {/* Articles grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rest.map((article) => (
            <Link href={`/blog/${article.id}`} key={article.id}>
              <div className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200 cursor-pointer h-full">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-moroccan-100 text-moroccan-600 text-[11px] font-medium rounded-full">
                      {article.category}
                    </span>
                    <span className="text-moroccan-600 text-xs">{article.readTime}</span>
                  </div>
                  <h3
                    className="font-bold text-moroccan-800 mb-2 line-clamp-2"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {article.title}
                  </h3>
                  <p className="text-moroccan-600 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-moroccan-600 text-xs">{article.date}</span>
                    <span className="text-primary text-sm font-semibold">Lire →</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
