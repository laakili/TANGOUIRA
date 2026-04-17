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

export default function HomePage() {
  return (
    <>
      {/* Hero — pas de reveal, visible immédiatement */}
      <HeroSection />

      <SectionReveal variant="fadeUp" duration={800}>
        <DestinationsSection />
      </SectionReveal>

      <SectionReveal variant="fadeLeft" delay={80} duration={750}>
        <VirtualToursSection />
      </SectionReveal>

      <SectionReveal variant="zoomIn" delay={60} duration={800} threshold={0.08}>
        <MapSection />
      </SectionReveal>

      <SectionReveal variant="fadeRight" delay={80} duration={750}>
        <AIItinerarySection />
      </SectionReveal>

      <SectionReveal variant="flipUp" delay={60} duration={800} threshold={0.1}>
        <MarketplaceSection />
      </SectionReveal>

      <SectionReveal variant="fadeUp" delay={80} duration={700}>
        <PodcastsPreview />
      </SectionReveal>

      <SectionReveal variant="fadeLeft" delay={60} duration={750} threshold={0.08}>
        <FanExperienceSection />
      </SectionReveal>

      <SectionReveal variant="zoomIn" delay={80} duration={700}>
        <TestimonialsSection />
      </SectionReveal>

      <SectionReveal variant="fadeUp" delay={60} duration={700}>
        <PartnersSection />
      </SectionReveal>
    </>
  );
}
