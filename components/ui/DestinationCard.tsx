"use client";
import Link from "next/link";
import { Heart, MapPin, Star } from "lucide-react";
import { useState } from "react";
import type { Destination } from "@/lib/data";

interface Props {
  destination: Destination;
  variant?: "large" | "default" | "compact";
}

export default function DestinationCard({ destination: d, variant = "default" }: Props) {
  const [liked, setLiked] = useState(false);
  const h = variant === "large" ? "h-[420px]" : variant === "compact" ? "h-[220px]" : "h-[300px]";

  return (
    <Link href={`/explorer/destinations/${d.slug}`} className="block group">
      <article className={`relative ${h} rounded-2xl overflow-hidden`} style={{ boxShadow: "0 4px 20px rgba(25,18,8,.14)" }}>

        {/* Image */}
        <img
          src={d.image} alt={d.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Gradient */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(25,18,8,.92) 0%, rgba(25,18,8,.42) 45%, rgba(25,18,8,.05) 100%)" }} />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {d.unesco && <span className="badge-or">🏛 UNESCO</span>}
        </div>

        {/* Heart */}
        <button
          onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all backdrop-blur-sm"
          style={liked ? { background: "#C9A227", color: "#1C0505" } : { background: "rgba(28,5,5,.45)", color: "rgba(245,230,200,.8)", border: "1px solid rgba(201,162,39,.3)" }}
        >
          <Heart size={13} className={liked ? "fill-current" : ""} />
        </button>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <MapPin size={10} className="text-or flex-shrink-0" />
            <span className="text-white/60 text-[11px] font-semibold tracking-wider uppercase">{d.region}</span>
          </div>
          <h3
            className="text-white font-bold leading-tight mb-1"
            style={{ fontFamily: "var(--font-display)", fontSize: variant === "large" ? "1.55rem" : "1.1rem" }}
          >
            {d.name}
          </h3>
          {d.nameAr && (
            <p className="text-white/38 text-sm mb-2" style={{ fontFamily: "var(--font-arabic)", direction: "rtl" }}>
              {d.nameAr}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={10} className={s <= Math.round(d.rating) ? "text-or fill-current" : "text-white/20 fill-current"} />
              ))}
              <span className="text-white/50 text-[11px] ml-1.5">{d.rating}</span>
            </div>
            <span className="text-white/50 text-[11px] capitalize">{d.category[0]}</span>
          </div>
        </div>

        {/* Hover bar */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
          style={{ background: "linear-gradient(90deg, #9B2419, #C49A3C)" }}
        />
      </article>
    </Link>
  );
}
