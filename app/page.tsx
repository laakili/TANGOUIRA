import HeroSection         from "@/components/home/HeroSection";
import DestinationsSection from "@/components/home/DestinationsSection";
import VirtualToursSection from "@/components/home/VirtualToursSection";
import MapSection          from "@/components/home/MapSection";
import AIItinerarySection  from "@/components/home/AIItinerarySection";
import MarketplaceSection  from "@/components/home/MarketplaceSection";
import PodcastsPreview     from "@/components/home/PodcastsPreview";
import FanExperienceSection from "@/components/home/FanExperienceSection";
import TestimonialsSection  from "@/components/home/TestimonialsSection";
import PartnersSection      from "@/components/home/PartnersSection";
import SectionReveal        from "@/components/ui/SectionReveal";
import {
  getHeroSlides, getDestinations, getTours, getItineraries, getProducts, getPodcasts,
  getFanExperience, getTestimonials, getPartners,
} from "@/lib/server/repo";

export default function HomePage() {
  const products = getProducts().sort((a, b) => (b.sales ?? 0) - (a.sales ?? 0));
  return (
    <>
      {/* Hero — pas de reveal, visible immédiatement */}
      <HeroSection initialSlides={getHeroSlides()} />

      <SectionReveal variant="fadeUp" duration={800}>
        <DestinationsSection destinations={getDestinations()} />
      </SectionReveal>

      <SectionReveal variant="fadeLeft" delay={80} duration={750}>
        <VirtualToursSection virtualTours={getTours()} />
      </SectionReveal>

      <SectionReveal variant="zoomIn" delay={60} duration={800} threshold={0.08}>
        <MapSection />
      </SectionReveal>

      <SectionReveal variant="fadeRight" delay={80} duration={750}>
        <AIItinerarySection itineraries={getItineraries().slice(0, 4)} />
      </SectionReveal>

      <SectionReveal variant="flipUp" delay={60} duration={800} threshold={0.1}>
        <MarketplaceSection products={products} />
      </SectionReveal>

      <SectionReveal variant="fadeUp" delay={80} duration={700}>
        <PodcastsPreview podcasts={getPodcasts().slice(0, 4)} />
      </SectionReveal>

      <SectionReveal variant="fadeLeft" delay={60} duration={750} threshold={0.08}>
        <FanExperienceSection fanExperience2030={getFanExperience()} />
      </SectionReveal>

      <SectionReveal variant="zoomIn" delay={80} duration={700}>
        <TestimonialsSection testimonials={getTestimonials()} />
      </SectionReveal>

      <SectionReveal variant="fadeUp" delay={60} duration={700}>
        <PartnersSection partners={getPartners()} />
      </SectionReveal>
    </>
  );
}
