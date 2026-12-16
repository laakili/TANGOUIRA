"use client";
import Link from "next/link";
import { Play, Clock, Eye } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { VirtualTour } from "@/lib/types";

interface Props {
  tour: VirtualTour;
  size?: "default" | "large";
}

export default function TourCard({ tour, size = "default" }: Props) {
  const h              = size === "large" ? "h-full min-h-[380px]" : "h-[220px]";
  const prefersReduced = useReducedMotion();

  return (
    <Link href={`/360/visites/${tour.id}`} className="block group h-full">
      <motion.article
        className={`relative ${h} rounded-2xl overflow-hidden`}
        style={{ boxShadow: "0 4px 20px rgba(25,18,8,.18)" }}
        whileHover={prefersReduced ? {} : { scale: 1.025, boxShadow: "0 12px 40px rgba(25,18,8,.28)" }}
        whileTap={prefersReduced ? {} : { scale: 0.98 }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
      >
        {/* Image */}
        <img
          src={tour.thumbnail}
          alt={tour.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Overlay */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(25,18,8,.88) 0%, rgba(25,18,8,.35) 50%, rgba(25,18,8,.08) 100%)" }} />

        {/* Top row */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className="badge-dark capitalize">{tour.type === "360_photo" ? "📷 Photo 360°" : "🎬 Vidéo 360°"}</span>
          <div className="flex items-center gap-1 badge-glass">
            <Eye size={9} />
            <span>{(tour.viewCount / 1000).toFixed(0)}k</span>
          </div>
        </div>

        {/* Center play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <motion.div
            className="w-14 h-14 rounded-full flex items-center justify-center border-2"
            style={{ background: "rgba(201,162,39,.85)", backdropFilter: "blur(8px)", borderColor: "rgba(201,162,39,.5)" }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", damping: 15, stiffness: 300 }}
          >
            <Play size={20} className="fill-current ml-1" style={{ color: "#1C0505" }} />
          </motion.div>
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {tour.unesco && (
            <span className="badge-or mb-2 inline-block">🏛 UNESCO</span>
          )}
          <h3
            className="text-white font-bold leading-snug"
            style={{ fontFamily: "var(--font-display)", fontSize: size === "large" ? "1.25rem" : "0.95rem" }}
          >
            {tour.title}
          </h3>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1 text-white/55 text-xs">
              <Clock size={10} /> {tour.duration}
            </span>
            <span className="text-white/55 text-xs capitalize">{tour.destinationName}</span>
          </div>
        </div>

        {/* Hover accent bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[3px] origin-left"
          style={{ background: "linear-gradient(90deg, #9B2419, #C49A3C)" }}
          initial={{ scaleX: 0 }}
          whileHover={{ scaleX: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </motion.article>
    </Link>
  );
}
