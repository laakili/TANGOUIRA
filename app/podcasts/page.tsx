import type { Metadata } from "next";
import PodcastsList from "@/components/pages/PodcastsList";
import { getPodcasts } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Podcasts — Récits du Maroc",
  description: "Histoire, artisanat, gastronomie et Coupe du Monde 2030 : les podcasts TANGOUIRA.",
};

export default function Page() {
  return <PodcastsList podcasts={getPodcasts()} />;
}
