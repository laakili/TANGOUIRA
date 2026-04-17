import { virtualTours, destinations } from "@/lib/data";
import Link from "next/link";
import { Camera, Search } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Galerie Photo Haute Résolution — TANGOUIRA",
  description: "Découvrez notre galerie de photographies haute résolution du Maroc. Médinas, désert, côtes, architecture — la beauté du Maroc en images.",
};

const allImages = [
  ...destinations.map((d) => ({ ...d, type: "destination", images: d.images })),
];

const categories = ["Tout", "Médinas", "Désert", "Architecture", "Artisanat", "Nature", "Gastronomie"];

export default function GaleriePage() {
  const images = destinations.flatMap((d) =>
    d.images.map((img) => ({ src: img, name: d.name, slug: d.slug, category: d.category[0] }))
  );

  return (
    <div className="min-h-screen bg-moroccan-black pt-16">
      {/* Header */}
      <div
        className="py-12 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Camera size={18} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">Photographie</span>
          </div>
          <h1
            className="text-5xl font-black text-white mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Galerie Photo
          </h1>
          <p className="text-white/70 text-lg mb-6">
            Le Maroc dans toute sa splendeur — photographié par nos artistes partenaires.
          </p>

          {/* Search */}
          <div className="max-w-md mx-auto flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
            <Search size={16} className="text-white/50" />
            <input
              type="search"
              placeholder="Rechercher une photo..."
              className="flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-white/20 text-white/70 hover:text-white hover:bg-white/10 transition-all"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry grid */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
          {images.map((img, i) => (
            <Link key={`${img.slug}-${i}`} href={`/explorer/destinations/${img.slug}`}>
              <div
                className="relative rounded-xl overflow-hidden group cursor-pointer mb-3 break-inside-avoid"
                style={{ aspectRatio: i % 3 === 0 ? "3/4" : i % 3 === 1 ? "4/3" : "1/1" }}
              >
                <img
                  src={img.src}
                  alt={img.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                <div className="absolute inset-0 flex items-end p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div>
                    <div className="text-white font-semibold text-sm">{img.name}</div>
                    <div className="text-white/70 text-xs capitalize">{img.category}</div>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {/* Virtual tour thumbnails */}
          {virtualTours.map((tour, i) => (
            <Link key={`tour-${tour.id}`} href={`/360/visites/${tour.id}`}>
              <div
                className="relative rounded-xl overflow-hidden group cursor-pointer mb-3 break-inside-avoid"
                style={{ aspectRatio: i % 2 === 0 ? "1/1" : "4/3" }}
              >
                <img
                  src={tour.thumbnail}
                  alt={tour.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors" />
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-1 bg-primary/90 text-white text-[10px] font-bold rounded-full">360°</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-white text-center">
                    <div className="text-2xl mb-1">360°</div>
                    <div className="text-xs">Vue panoramique</div>
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-white text-xs font-medium truncate">{tour.title}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <button className="btn-primary px-8 py-3">
            Charger plus de photos
          </button>
        </div>
      </div>
    </div>
  );
}
