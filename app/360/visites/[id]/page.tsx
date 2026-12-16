import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Video, ArrowLeft } from "lucide-react";
import TourExperience from "@/components/pano/TourExperience";
import ReviewsSection from "@/components/ui/ReviewsSection";
import { getTour, getTours, getDestinations, repo } from "@/lib/server/repo";
import { PANORAMAS } from "@/lib/panoramas";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTour((await params).id);
  return t ? { title: `${t.title} — Panorama`, description: t.description, openGraph: { images: [t.thumbnail] } } : { title: "Visite introuvable" };
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const tour = getTour(id);
  if (!tour) notFound();
  repo.tours().update(id, { viewCount: tour.viewCount + 1 });
  const destination = getDestinations().find((d) => d.id === tour.destinationId);
  const scenes = (tour.scenes ?? []).map((k) => PANORAMAS[k]).filter(Boolean);

  if (!scenes.length) {
    // Visite vidéo : pas encore de fichier vidéo 360° publié
    return (
      <div className="min-h-screen pt-16" style={{ background: "#0b0603" }}>
        <div className="relative h-[70vh] min-h-[420px]">
          <img src={tour.thumbnail} alt={tour.title} className="absolute inset-0 w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <Video size={40} style={{ color: "#C9A227" }} />
            <h1 className="mt-4 text-3xl sm:text-4xl font-black text-white" style={{ fontFamily: "var(--font-display)" }}>{tour.title}</h1>
            <p className="mt-3 max-w-xl" style={{ color: "rgba(245,230,200,.85)" }}>{tour.description}</p>
            <p className="mt-6 px-4 py-2 rounded-full text-sm font-semibold" style={{ background: "rgba(201,162,39,.18)", color: "#C9A227" }}>Vidéo 360° en cours de tournage — bientôt disponible</p>
            <Link href="/360/visites" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold" style={{ color: "#F5E6C8" }}><ArrowLeft size={14} /> Voir les panoramas disponibles</Link>
          </div>
        </div>
      </div>
    );
  }

  const otherTours = getTours().filter((t) => t.id !== id && t.scenes?.length)
    .sort((a, b) => Number(b.destinationId === tour.destinationId) - Number(a.destinationId === tour.destinationId) || b.viewCount - a.viewCount);
  const num = (k: string) => { const v = Number(sp[k]); return Number.isFinite(v) && sp[k] !== undefined ? v : undefined; };
  const initial = { scene: typeof sp.scene === "string" ? sp.scene : undefined, view: sp.yaw !== undefined ? { yaw: num("yaw"), pitch: num("pitch"), zoom: num("zoom") } : undefined };

  return (
    <>
      <TourExperience tour={tour} scenes={scenes} destination={destination} otherTours={otherTours} initial={initial} />
      <div style={{ background: "#F7F2EB" }}><ReviewsSection targetType="tour" targetId={tour.id} title="Avis sur cette visite" /></div>
    </>
  );
}
