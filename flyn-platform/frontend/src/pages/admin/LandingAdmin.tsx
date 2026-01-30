import { useState } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AppLayout from "@/components/AppLayout";
import { LandingContentProvider } from "@/contexts/LandingContentContext";
import { SalesAnalyticsProvider } from "@/contexts/SalesAnalyticsContext";
import { HeroEditor } from "@/components/admin/HeroEditor";
import { PricingEditor } from "@/components/admin/PricingEditor";
import { ModulesEditor } from "@/components/admin/ModulesEditor";
import { ContactEditor } from "@/components/admin/ContactEditor";
import { SalesRevenueDashboard } from "@/components/admin/SalesRevenueDashboard";
import { StripeSettings } from "@/components/admin/StripeSettings";
import {
  LayoutDashboard,
  Type,
  DollarSign,
  Boxes,
  Phone,
  CreditCard,
  TrendingUp,
} from "lucide-react";

const LandingAdmin = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Sales & Revenue", icon: TrendingUp },
    { id: "hero", label: "Hero Section", icon: Type },
    { id: "pricing", label: "Pricing Plans", icon: DollarSign },
    { id: "modules", label: "Modules", icon: Boxes },
    { id: "contact", label: "Contact & Social", icon: Phone },
    { id: "stripe", label: "Stripe Settings", icon: CreditCard },
  ];

  return (
    <LandingContentProvider>
      <SalesAnalyticsProvider>
        <AppLayout>
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Landing Page Admin</h1>
                  <p className="text-sm text-muted-foreground">
                    Manage your public website content, pricing, and view sales analytics
                  </p>
                </div>
              </div>
            </motion.div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid grid-cols-2 lg:grid-cols-6 gap-2 h-auto p-1 bg-muted/50">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <SalesRevenueDashboard />
              </TabsContent>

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

              <TabsContent value="stripe" className="space-y-6">
                <StripeSettings />
              </TabsContent>
            </Tabs>
          </div>
        </AppLayout>
      </SalesAnalyticsProvider>
    </LandingContentProvider>
  );
};

export default LandingAdmin;
