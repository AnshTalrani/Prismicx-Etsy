import { createContext, useContext, useState, ReactNode } from "react";

// ==========================================
// FIREBASE INTEGRATION PLACEHOLDER
// ==========================================
// TODO: Replace mock data with Firebase Firestore
// import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
// import { db } from "@/lib/firebase";
// ==========================================

export interface HeroContent {
  headline: string;
  highlightedText: string;
  subheadline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  trustBadges: Array<{ icon: string; text: string }>;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  highlighted: boolean;
  ctaText: string;
}

export interface ModuleContent {
  id: string;
  icon: string;
  title: string;
  features: string[];
  cta: string;
  href: string;
  enabled: boolean;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  supportEmail: string;
  salesEmail: string;
}

export interface SocialLinks {
  twitter: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  youtube: string;
}

export interface FooterContent {
  ctaHeadline: string;
  ctaHighlightedText: string;
  copyrightText: string;
}

export interface LandingContent {
  hero: HeroContent;
  pricing: PricingPlan[];
  modules: ModuleContent[];
  contact: ContactInfo;
  social: SocialLinks;
  footer: FooterContent;
}

interface LandingContentContextType {
  content: LandingContent;
  updateHero: (hero: Partial<HeroContent>) => Promise<void>;
  updatePricing: (plans: PricingPlan[]) => Promise<void>;
  updatePricingPlan: (plan: PricingPlan) => Promise<void>;
  addPricingPlan: (plan: Omit<PricingPlan, "id">) => Promise<void>;
  deletePricingPlan: (planId: string) => Promise<void>;
  updateModules: (modules: ModuleContent[]) => Promise<void>;
  updateContact: (contact: Partial<ContactInfo>) => Promise<void>;
  updateSocial: (social: Partial<SocialLinks>) => Promise<void>;
  updateFooter: (footer: Partial<FooterContent>) => Promise<void>;
  isLoading: boolean;
  isSaving: boolean;
}

const defaultContent: LandingContent = {
  hero: {
    headline: "One AI Platform to Run",
    highlightedText: "Conversations",
    subheadline: "Events, Communities, and Growth — at Global Scale",
    description: "FLYN AI unifies messaging, events, churches, coaching, automation, billing, and analytics into a single intelligent platform — built for modern organizations that want to scale without complexity.",
    primaryCta: "Start Free Trial",
    secondaryCta: "Request Enterprise Demo",
    trustBadges: [
      { icon: "CreditCard", text: "No credit card required" },
      { icon: "Shield", text: "GDPR & SOC-ready" },
      { icon: "Clock", text: "Live in minutes" },
    ],
  },
  pricing: [
    {
      id: "free",
      name: "Free",
      description: "For individuals getting started",
      monthlyPrice: 0,
      yearlyPrice: 0,
      features: ["Up to 100 messages/month", "1 team member", "Basic inbox", "Email support"],
      highlighted: false,
      ctaText: "Get Started",
    },
    {
      id: "pro",
      name: "Pro",
      description: "For growing teams",
      monthlyPrice: 49,
      yearlyPrice: 470,
      features: ["Up to 5,000 messages/month", "5 team members", "All channels", "AI automation", "Priority support"],
      highlighted: true,
      ctaText: "Start Free Trial",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      description: "For large organizations",
      monthlyPrice: 199,
      yearlyPrice: 1990,
      features: ["Unlimited messages", "Unlimited team members", "Custom integrations", "Dedicated support", "SLA guarantee", "White-label"],
      highlighted: false,
      ctaText: "Contact Sales",
    },
  ],
  modules: [
    { id: "inbox", icon: "MessageSquare", title: "Unified Inbox", features: ["WhatsApp, SMS, Email, Voice", "Team assignment", "SLA tracking", "Usage-based controls"], cta: "Explore Inbox", href: "/product/inbox", enabled: true },
    { id: "events", icon: "Calendar", title: "Events & Ticketing", features: ["Free & paid events", "RSVP + check-in", "QR tickets", "Event CRM"], cta: "Explore Events", href: "/product/events", enabled: true },
    { id: "church", icon: "Church", title: "Church Management", features: ["Member management", "Giving & donations", "Groups & attendance", "Multi-church support"], cta: "Explore Church", href: "/product/church", enabled: true },
    { id: "coaches", icon: "GraduationCap", title: "Coaching Platforms", features: ["Coach profiles", "Sessions & scheduling", "Client portals", "Progress tracking"], cta: "Explore All", href: "/product/coaches", enabled: true },
    { id: "telephony", icon: "Phone", title: "Telephony", features: ["AI receptionist", "Call routing & IVR", "Call recording", "Voice analytics"], cta: "Explore Telephony", href: "/product/telephony", enabled: true },
    { id: "ai", icon: "Bot", title: "AI Automation", features: ["AI agents", "Workflow automation", "Smart routing", "Predictive insights"], cta: "Explore All", href: "/product/ai", enabled: true },
  ],
  contact: {
    email: "hello@flyn.ai",
    phone: "+1 (555) 123-4567",
    address: "123 Innovation Drive, San Francisco, CA 94105",
    supportEmail: "support@flyn.ai",
    salesEmail: "sales@flyn.ai",
  },
  social: {
    twitter: "https://twitter.com/flynai",
    linkedin: "https://linkedin.com/company/flynai",
    instagram: "https://instagram.com/flynai",
    facebook: "https://facebook.com/flynai",
    youtube: "https://youtube.com/@flynai",
  },
  footer: {
    ctaHeadline: "Start Running Your Organization Smarter —",
    ctaHighlightedText: "Today",
    copyrightText: "Flyn.AI. All rights reserved.",
  },
};

const LandingContentContext = createContext<LandingContentContextType | undefined>(undefined);

export function LandingContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<LandingContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ==========================================
  // FIREBASE INTEGRATION PLACEHOLDER
  // ==========================================
  // useEffect(() => {
  //   const unsubscribe = onSnapshot(doc(db, "landing", "content"), (doc) => {
  //     if (doc.exists()) {
  //       setContent(doc.data() as LandingContent);
  //     }
  //     setIsLoading(false);
  //   });
  //   return () => unsubscribe();
  // }, []);
  // ==========================================

  const saveToFirebase = async (updatedContent: LandingContent) => {
    setIsSaving(true);
    // ==========================================
    // FIREBASE INTEGRATION PLACEHOLDER
    // ==========================================
    // await setDoc(doc(db, "landing", "content"), updatedContent);
    // ==========================================
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    setContent(updatedContent);
    setIsSaving(false);
  };

  const updateHero = async (hero: Partial<HeroContent>) => {
    await saveToFirebase({ ...content, hero: { ...content.hero, ...hero } });
  };

  const updatePricing = async (plans: PricingPlan[]) => {
    await saveToFirebase({ ...content, pricing: plans });
  };

  const updatePricingPlan = async (plan: PricingPlan) => {
    const updatedPlans = content.pricing.map((p) => (p.id === plan.id ? plan : p));
    await saveToFirebase({ ...content, pricing: updatedPlans });
  };

  const addPricingPlan = async (plan: Omit<PricingPlan, "id">) => {
    const newPlan = { ...plan, id: `plan-${Date.now()}` };
    await saveToFirebase({ ...content, pricing: [...content.pricing, newPlan] });
  };

  const deletePricingPlan = async (planId: string) => {
    await saveToFirebase({ ...content, pricing: content.pricing.filter((p) => p.id !== planId) });
  };

  const updateModules = async (modules: ModuleContent[]) => {
    await saveToFirebase({ ...content, modules });
  };

  const updateContact = async (contact: Partial<ContactInfo>) => {
    await saveToFirebase({ ...content, contact: { ...content.contact, ...contact } });
  };

  const updateSocial = async (social: Partial<SocialLinks>) => {
    await saveToFirebase({ ...content, social: { ...content.social, ...social } });
  };

  const updateFooter = async (footer: Partial<FooterContent>) => {
    await saveToFirebase({ ...content, footer: { ...content.footer, ...footer } });
  };

  return (
    <LandingContentContext.Provider
      value={{
        content,
        updateHero,
        updatePricing,
        updatePricingPlan,
        addPricingPlan,
        deletePricingPlan,
        updateModules,
        updateContact,
        updateSocial,
        updateFooter,
        isLoading,
        isSaving,
      }}
    >
      {children}
    </LandingContentContext.Provider>
  );
}

export function useLandingContent() {
  const context = useContext(LandingContentContext);
  if (context === undefined) {
    throw new Error("useLandingContent must be used within a LandingContentProvider");
  }
  return context;
}
