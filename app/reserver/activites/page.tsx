import type { Metadata } from "next";
import ActivitiesBrowser from "@/components/reserver/ActivitiesBrowser";
import { getActivities } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Activités & Excursions au Maroc",
  description: "Réservez vos activités et excursions au Maroc : treks, cours de cuisine, circuits désert, surf, ateliers artisanaux.",
};

export default function Page() {
  return <ActivitiesBrowser activities={getActivities()} />;
}
