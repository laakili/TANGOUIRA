import type { Metadata } from "next";
import DestinationsExplorer, { type ExplorerInitial } from "@/components/pages/DestinationsExplorer";
import { getDestinations, getAccommodations, getActivities, getTours } from "@/lib/server/repo";
import { seasonMonths } from "@/lib/explore";

export const metadata: Metadata = {
  title: "Destinations au Maroc",
  description: "Villes impériales, désert, côte atlantique et montagnes : comparez les destinations, la meilleure saison, les hébergements et les activités.",
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const stays = getAccommodations();
  const acts = getActivities();
  const tours = getTours();
  const destinations = getDestinations().map((d) => {
    const here = stays.filter((a) => a.destinationId === d.id).map((a) => a.pricePerNight);
    return {
      ...d,
      minPrice: here.length ? Math.min(...here) : null,
      activitiesCount: acts.filter((a) => a.destinationId === d.id).length,
      toursCount: tours.filter((t) => t.destinationId === d.id).length,
      months: seasonMonths(d.bestSeason),
    };
  });
  const initial: ExplorerInitial = { cat: one("cat"), region: one("region"), q: one("q"), mois: one("mois"), tri: one("tri"), depart: one("depart"), vue: one("vue") };
  return <DestinationsExplorer destinations={destinations} initial={initial} />;
}
