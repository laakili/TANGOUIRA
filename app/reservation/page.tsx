import type { Metadata } from "next";
import ReservationLookup from "@/components/pages/ReservationLookup";

export const metadata: Metadata = { title: "Suivre ma réservation", robots: { index: false } };

export default function Page() {
  return <ReservationLookup />;
}
