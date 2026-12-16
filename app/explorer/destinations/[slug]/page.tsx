import { getDestinations, getDestination, getTours, getAccommodations, repo } from "@/lib/server/repo";
import ReviewsSection from "@/components/ui/ReviewsSection";
import { notFound } from "next/navigation";
import DestinationClientPage from "@/components/destination/DestinationClientPage";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug }  = await params;
  const dest = getDestination(slug);
  if (!dest) return { title: "Destination introuvable" };
  return {
    title:       `${dest.name} — ${dest.tagline}`,
    description: dest.description.slice(0, 160),
    openGraph: {
      images: [{ url: dest.image, width: 1200, height: 630, alt: dest.name }],
    },
  };
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const dest = getDestination(slug);
  if (!dest) notFound();
  repo.destinations().update(dest.id, { viewCount: (dest.viewCount ?? 0) + 1 });

  const destinations = getDestinations();
  const tours  = getTours().filter(t => t.destinationId === dest.id);
  const stays  = getAccommodations().filter(a => a.destinationId === dest.id);

  // Nearby: same region, different city (up to 3)
  const nearby = destinations
    .filter(d => d.id !== dest.id && d.region === dest.region)
    .slice(0, 3);

  // If fewer than 3 from same region, pad with top-rated others
  const nearbyFinal = nearby.length >= 3 ? nearby : [
    ...nearby,
    ...destinations.filter(d => d.id !== dest.id && d.region !== dest.region).slice(0, 3 - nearby.length),
  ];

  return (
    <>
      <DestinationClientPage
        destination={dest}
        tours={tours}
        accommodations={stays}
        nearbyDestinations={nearbyFinal}
      />
      <ReviewsSection targetType="destination" targetId={dest.id} title={`Avis des voyageurs sur ${dest.name}`} />
    </>
  );
}
