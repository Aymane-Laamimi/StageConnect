import { HeroSection } from "../components/landing/HeroSection";
import { FeaturesSection } from "../components/landing/FeaturesSection";
import { HowItWorksSection } from "../components/landing/HowItWorksSection";
import { CtaSection } from "../components/landing/CtaSection";
import { FooterSection } from "../components/landing/FooterSection";

export default function Home() {
  return (
    <div className="noise-overlay min-h-screen">
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CtaSection />
      <FooterSection />
    </div>
  );
}
