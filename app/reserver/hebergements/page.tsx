import type { Metadata } from "next";
import AccommodationsBrowser from "@/components/reserver/AccommodationsBrowser";
import { getAccommodations, getDestinations } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Hébergements au Maroc — Riads, Hôtels, Maisons d'hôtes",
  description: "Réservez votre hébergement au Maroc : riads de charme, hôtels 5 étoiles, maisons d'hôtes authentiques. Meilleur prix garanti.",
};

export default function Page() {
  return <AccommodationsBrowser accommodations={getAccommodations()} destinations={getDestinations()} />;
}
