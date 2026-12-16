import type { Metadata } from "next";
import ItinerariesList from "@/components/pages/ItinerariesList";
import { getItineraries } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Itinéraires au Maroc",
  description: "Circuits prêts à partir et itinéraires sur mesure générés par l'IA TANGOUIRA.",
};

export default function Page() {
  return <ItinerariesList itineraries={getItineraries()} />;
}
