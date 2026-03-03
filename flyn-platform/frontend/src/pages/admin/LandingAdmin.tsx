import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import AppLayout from "@/components/AppLayout";
import { LandingContentProvider } from "@/contexts/LandingContentContext";
import { SalesAnalyticsProvider } from "@/contexts/SalesAnalyticsContext";
import { MarketingDashboardProvider } from "@/contexts/MarketingDashboardContext";
import { HeroEditor } from "@/components/admin/HeroEditor";
import { PricingEditor } from "@/components/admin/PricingEditor";
import { ModulesEditor } from "@/components/admin/ModulesEditor";
import { ContactEditor } from "@/components/admin/ContactEditor";
import { PublicPagesEditor } from "@/components/admin/PublicPagesEditor";
import { SalesRevenueDashboard } from "@/components/admin/SalesRevenueDashboard";
import { StripeSettings } from "@/components/admin/StripeSettings";
import {
  MarketingOverview,
  LeadManagement,
  CampaignTools,
  OnboardingCenter,
  ContentLibrary,
  AIAutomation,
} from "@/components/admin/marketing";
import {
  LayoutDashboard,
  Type,
  DollarSign,
  Boxes,
  Phone,
  CreditCard,
  TrendingUp,
  Users,
  Send,
  Rocket,
  FileText,
  Bot,
  Target,
} from "lucide-react";

const LandingAdmin = () => {
  const [activeTab, setActiveTab] = useState("sales");
  const { t } = useTranslation();

  const landingTabs = [
    { id: "hero", label: t("admin.hero"), icon: Type },
    { id: "pricing", label: t("admin.pricing"), icon: DollarSign },
    { id: "modules", label: t("admin.modules"), icon: Boxes },
    { id: "contact", label: t("admin.contact"), icon: Phone },
    { id: "pages", label: t("admin.pages") || "Pages", icon: FileText },
    { id: "stripe", label: t("admin.stripe"), icon: CreditCard },
  ];

  const marketingTabs = [
    { id: "marketing-overview", label: t("admin.overview"), icon: Target },
    { id: "leads", label: t("admin.leads"), icon: Users },
    { id: "campaigns", label: t("admin.campaigns"), icon: Send },
    { id: "onboarding", label: t("admin.onboarding"), icon: Rocket },
    { id: "content", label: t("admin.content"), icon: FileText },
    { id: "ai-automation", label: t("admin.aiAutomation"), icon: Bot },
  ];

  const revenueTabs = [
    { id: "sales", label: t("admin.salesRevenue"), icon: TrendingUp },
  ];

  return (
    <LandingContentProvider>
      <SalesAnalyticsProvider>
        <MarketingDashboardProvider>
          <AppLayout>
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <LayoutDashboard className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">{t("admin.title")}</h1>
                    <p className="text-sm text-muted-foreground">
                      {t("admin.subtitle")}
                    </p>
                  </div>
                </div>
              </motion.div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <ScrollArea className="w-full">
                  <TabsList className="inline-flex h-auto p-1 bg-muted/50 gap-1 w-max">
                    {/* Revenue Section */}
                    {revenueTabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="flex items-center gap-2 py-2 px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm whitespace-nowrap"
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">{tab.label}</span>
                      </TabsTrigger>
                    ))}

                    <div className="w-px h-6 bg-border mx-1 self-center" />

                    {/* Marketing Section */}
                    {marketingTabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="flex items-center gap-2 py-2 px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm whitespace-nowrap"
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">{tab.label}</span>
                      </TabsTrigger>
                    ))}

                    <div className="w-px h-6 bg-border mx-1 self-center" />

                    {/* Landing Page Section */}
                    {landingTabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="flex items-center gap-2 py-2 px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm whitespace-nowrap"
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">{tab.label}</span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>

                {/* Revenue */}
                <TabsContent value="sales" className="space-y-6">
                  <SalesRevenueDashboard />
                </TabsContent>

                {/* Marketing */}
                <TabsContent value="marketing-overview" className="space-y-6">
                  <MarketingOverview />
                </TabsContent>

                <TabsContent value="leads" className="space-y-6">
                  <LeadManagement />
                </TabsContent>

                <TabsContent value="campaigns" className="space-y-6">
                  <CampaignTools />
                </TabsContent>

                <TabsContent value="onboarding" className="space-y-6">
                  <OnboardingCenter />
                </TabsContent>

                <TabsContent value="content" className="space-y-6">
                  <ContentLibrary />
                </TabsContent>

                <TabsContent value="ai-automation" className="space-y-6">
                  <AIAutomation />
                </TabsContent>

                {/* Landing Page Editors */}
                <TabsContent value="hero" className="space-y-6">
                  <HeroEditor />
                </TabsContent>

                <TabsContent value="pricing" className="space-y-6">
                  <PricingEditor />
                </TabsContent>

                <TabsContent value="modules" className="space-y-6">
                  <ModulesEditor />
                </TabsContent>

                <TabsContent value="contact" className="space-y-6">
                  <ContactEditor />
                </TabsContent>

                <TabsContent value="pages" className="space-y-6">
                  <PublicPagesEditor />
                </TabsContent>

                <TabsContent value="stripe" className="space-y-6">
                  <StripeSettings />
                </TabsContent>
              </Tabs>
            </div>
          </AppLayout>
        </MarketingDashboardProvider>
      </SalesAnalyticsProvider>
    </LandingContentProvider>
  );
};

export default LandingAdmin;
