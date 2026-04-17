import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog & Guides de Voyage — TANGOUIRA",
  description: "Guides de voyage, conseils pratiques, actualités touristiques et découvertes culturelles du Maroc sur le blog TANGOUIRA.",
};

const articles = [
  {
    id: "1",
    title: "Les 10 incontournables de la Médina de Fès",
    excerpt: "Labyrinthe millénaire, la médina de Fès fascine et dépayse. Voici les sites à ne manquer sous aucun prétexte lors de votre visite.",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80",
    category: "Guide",
    date: "12 Avril 2026",
    readTime: "8 min",
    author: "Équipe TANGOUIRA",
  },
  {
    id: "2",
    title: "Sahara : comment préparer votre nuit dans les dunes",
    excerpt: "Bivouac, dromadaire, lever de soleil... Tout ce qu'il faut savoir pour vivre une nuit inoubliable dans l'Erg Chebbi.",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=600&q=80",
    category: "Aventure",
    date: "8 Avril 2026",
    readTime: "6 min",
    author: "Karim T.",
  },
  {
    id: "3",
    title: "Gastronomie marocaine : les 15 plats à goûter absolument",
    excerpt: "Tajine, couscous, pastilla... La cuisine marocaine est un voyage en soi. Notre guide complet des saveurs incontournables.",
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=600&q=80",
    category: "Gastronomie",
    date: "5 Avril 2026",
    readTime: "10 min",
    author: "Fatima B.",
  },
  {
    id: "4",
    title: "Chefchaouen en hiver : la ville bleue sous un autre angle",
    excerpt: "Loin des foules estivales, Chefchaouen révèle en hiver ses ruelles désertes et ses couleurs bleues encore plus intenses.",
    image: "https://images.unsplash.com/photo-1539020142294-6b8b33bf7024?w=600&q=80",
    category: "Découverte",
    date: "2 Avril 2026",
    readTime: "5 min",
    author: "Équipe TANGOUIRA",
  },
  {
    id: "5",
    title: "Guide complet pour acheter de l'artisanat marocain",
    excerpt: "Authentique ou touristique ? Comment reconnaître un vrai produit artisanal marocain, négocier et éviter les pièges.",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80",
    category: "Artisanat",
    date: "28 Mars 2026",
    readTime: "7 min",
    author: "Mohammed A.",
  },
  {
    id: "6",
    title: "Coupe du Monde 2030 au Maroc : ce qu'il faut savoir",
    excerpt: "Villes hôtes, stades, fan zones, itinéraires supporters — notre guide complet pour profiter de la CDM 2030 au Maroc.",
    image: "https://images.unsplash.com/photo-1569087169062-7ebb06af07c9?w=600&q=80",
    category: "CDM 2030",
    date: "25 Mars 2026",
    readTime: "12 min",
    author: "Équipe TANGOUIRA",
  },
];

const categories = ["Tous", "Guide", "Aventure", "Gastronomie", "Artisanat", "CDM 2030", "Découverte"];

export default function BlogPage() {
  const featured = articles[0];
  const rest = articles.slice(1);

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
          {categories.map((cat) => (
            <button
              key={cat}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={{ background: "white", color: "#4A3525", border: "1px solid #DDD0BC" }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured article */}
        <div className="mb-10">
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
        </div>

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
