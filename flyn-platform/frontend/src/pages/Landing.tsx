import {
  LandingHeader,
  HeroSection,
  TrustStrip,
  ReplacementSection,
  ModulesSection,
  AISection,
  ProductScreens,
  LandingFooter,
} from "@/components/landing";

const Landing = () => {
  return (
    <div className="min-h-screen bg-background scroll-smooth">
      <LandingHeader />
      <main>
        <HeroSection />
        <TrustStrip />
        <ReplacementSection />
        <ModulesSection />
        <AISection />
        <ProductScreens />
      </main>
      <LandingFooter />
    </div>
  );
};

export default Landing;
