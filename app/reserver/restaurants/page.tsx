import type { Metadata } from "next";
import RestaurantsBrowser from "@/components/reserver/RestaurantsBrowser";
import { getRestaurants, getDestinations } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Restaurants au Maroc — TANGOUIRA",
  description: "Réservez les meilleurs restaurants du Maroc : gastronomie marocaine, riads, restaurants de plage et tables étoilées.",
};

export default function Page() {
  return <RestaurantsBrowser restaurants={getRestaurants()} destinations={getDestinations()} />;
}
