import {
    EsimHeader,
    EsimHero,
    EsimCountrySearch,
    EsimHowItWorks,
    EsimPlans,
    EsimFeatures,
    EsimCompatibility,
    EsimTestimonials,
    EsimFAQ,
    EsimCTA,
    EsimFooter,
} from "@/components/esim";

const EsimLanding = () => {
    return (
        <div className="min-h-screen bg-[#0a0a1a] scroll-smooth">
            <EsimHeader />
            <main>
                <EsimHero />
                <EsimCountrySearch />
                <EsimHowItWorks />
                <EsimPlans />
                <EsimFeatures />
                <EsimCompatibility />
                <EsimTestimonials />
                <EsimFAQ />
                <EsimCTA />
            </main>
            <EsimFooter />
        </div>
    );
};

export default EsimLanding;
