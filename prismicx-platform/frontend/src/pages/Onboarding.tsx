import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  Building2,
  Code,
  Home,
  Plus,
  GraduationCap,
  Hotel,
  Briefcase,
  Scale,
  DollarSign,
  ShoppingCart,
  Stethoscope,
  ChevronRight,
  Bot,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  FileText,
  Users
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PrismicxLogo from "@/components/PrismicxLogo";
import { tenantsService } from "@/services/tenants";

interface OnboardingData {
  workspaceName: string;
  timezone: string;
  industry: string;
  integrations: string[];
  aiAgents: string[];
}

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (US & Canada)" },
  { value: "America/Chicago", label: "Central Time (US & Canada)" },
  { value: "America/Denver", label: "Mountain Time (US & Canada)" },
  { value: "America/Los_Angeles", label: "Pacific Time (US & Canada)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Paris", label: "Central European Time" },
  { value: "Asia/Dubai", label: "Dubai (GST)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
];

const INDUSTRIES = [
  { id: "ecommerce", labelKey: "onboarding.industries.ecommerce", icon: ShoppingCart },
  { id: "saas", labelKey: "onboarding.industries.saas", icon: Code },
  { id: "realestate", labelKey: "onboarding.industries.realestate", icon: Home },
  { id: "healthcare", labelKey: "onboarding.industries.healthcare", icon: Stethoscope },
  { id: "education", labelKey: "onboarding.industries.education", icon: GraduationCap },
  { id: "hospitality", labelKey: "onboarding.industries.hospitality", icon: Hotel },
  { id: "nonprofit", labelKey: "onboarding.industries.nonprofit", icon: Briefcase },
  { id: "legal", labelKey: "onboarding.industries.legal", icon: Scale },
  { id: "finance", labelKey: "onboarding.industries.finance", icon: DollarSign },
];

const INTEGRATIONS = [
  { id: "hubspot", label: "HubSpot", color: "#FF7A59", icon: "🔶" },
  { id: "google", label: "Google", color: "#4285F4", icon: "✚" },
  { id: "slack", label: "Slack", color: "#4A154B", icon: "#" },
  { id: "twilio", label: "Twilio", color: "#F22F46", icon: "◉" },
];

const AI_AGENTS = [
  { id: "email", labelKey: "onboarding.agents.emailAssistant", descKey: "onboarding.agents.emailAssistantDesc", icon: Mail },
  { id: "phone", labelKey: "onboarding.agents.voiceAgent", descKey: "onboarding.agents.voiceAgentDesc", icon: Phone },
  { id: "chat", labelKey: "onboarding.agents.chatBot", descKey: "onboarding.agents.chatBotDesc", icon: MessageSquare },
  { id: "scheduler", labelKey: "onboarding.agents.schedulingAgent", descKey: "onboarding.agents.schedulingAgentDesc", icon: Calendar },
  { id: "document", labelKey: "onboarding.agents.documentAgent", descKey: "onboarding.agents.documentAgentDesc", icon: FileText },
  { id: "crm", labelKey: "onboarding.agents.crmAgent", descKey: "onboarding.agents.crmAgentDesc", icon: Users },
];

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    workspaceName: "",
    timezone: "America/New_York",
    industry: "",
    integrations: [],
    aiAgents: [],
  });

  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    localStorage.setItem("prismicx_onboarding_data", JSON.stringify(data));
    try {
      await tenantsService.patchMe({
        workspaceName: data.workspaceName,
        timezone: data.timezone,
        industry: data.industry,
        integrations: data.integrations,
        aiAgents: data.aiAgents,
      });
    } catch {
      // Intentionally ignore — onboarding should still complete even if backend persistence fails.
    }
    navigate("/dashboard");
  };

  const toggleIntegration = (id: string) => {
    setData(prev => ({
      ...prev,
      integrations: prev.integrations.includes(id)
        ? prev.integrations.filter(i => i !== id)
        : [...prev.integrations, id]
    }));
  };

  const toggleAgent = (id: string) => {
    setData(prev => ({
      ...prev,
      aiAgents: prev.aiAgents.includes(id)
        ? prev.aiAgents.filter(a => a !== id)
        : [...prev.aiAgents, id]
    }));
  };

  const canProceed = () => {
    switch (step) {
      case 0: return true;
      case 1: return data.workspaceName.length > 0;
      case 2: return data.industry.length > 0;
      case 3: return true;
      case 4: return true;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-2 w-8 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"
                }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-card rounded-2xl border border-border p-8 shadow-lg"
          >
            {/* Step 0: Welcome */}
            {step === 0 && (
              <div className="text-center">
                <div className="flex justify-center mb-6">
                  <PrismicxLogo size="lg" showText={false} />
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  {t("onboarding.getStarted")}
                </h1>
                <p className="text-muted-foreground mb-8">
                  {t("onboarding.setupSteps")}
                </p>
                <Button
                  onClick={handleNext}
                  className="w-48 h-12 prismicx-button-gradient"
                >
                  {t("common.next")}
                </Button>
              </div>
            )}

            {/* Step 1: Create Workspace */}
            {step === 1 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  {t("onboarding.createWorkspace")}
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  {t("onboarding.workspaceDescription")}
                </p>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="workspaceName">{t("onboarding.workspaceName")}</Label>
                    <Input
                      id="workspaceName"
                      placeholder={t("onboarding.workspacePlaceholder")}
                      value={data.workspaceName}
                      onChange={(e) => setData({ ...data, workspaceName: e.target.value })}
                      className="h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timezone">{t("onboarding.timeZone")}</Label>
                    <Select
                      value={data.timezone}
                      onValueChange={(value) => setData({ ...data, timezone: value })}
                    >
                      <SelectTrigger className="h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz.value} value={tz.value}>
                            {tz.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full h-12 mt-6 prismicx-button-gradient"
                >
                  {t("common.continue")}
                </Button>
              </div>
            )}

            {/* Step 2: Choose Industry */}
            {step === 2 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  {t("onboarding.chooseIndustry")}
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  {t("onboarding.industryDescription")}
                </p>

                <div className="grid grid-cols-3 gap-3">
                  {INDUSTRIES.map((industry) => {
                    const Icon = industry.icon;
                    const isSelected = data.industry === industry.id;
                    return (
                      <button
                        key={industry.id}
                        onClick={() => setData({ ...data, industry: industry.id })}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                          }`}
                      >
                        <Icon className={`h-6 w-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                        <span className={`text-xs font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {t(industry.labelKey)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full h-12 mt-6 prismicx-button-gradient"
                >
                  {t("common.continue")}
                </Button>
              </div>
            )}

            {/* Step 3: Connect Integrations */}
            {step === 3 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  {t("onboarding.connectIntegrations")}
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  {t("onboarding.integrationsDescription")}
                </p>

                <div className="space-y-3">
                  {INTEGRATIONS.map((integration) => {
                    const isConnected = data.integrations.includes(integration.id);
                    return (
                      <button
                        key={integration.id}
                        onClick={() => toggleIntegration(integration.id)}
                        className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${isConnected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{integration.icon}</span>
                          <span className="font-medium text-foreground">{integration.label}</span>
                        </div>
                        {isConnected ? (
                          <Check className="h-5 w-5 text-primary" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleNext}
                  className="w-full h-12 mt-6 prismicx-button-gradient"
                >
                  {t("common.continue")}
                </Button>
              </div>
            )}

            {/* Step 4: Choose AI Agents */}
            {step === 4 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  {t("onboarding.chooseAgents")}
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  {t("onboarding.agentsDescription")}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {AI_AGENTS.map((agent) => {
                    const Icon = agent.icon;
                    const isSelected = data.aiAgents.includes(agent.id);
                    return (
                      <button
                        key={agent.id}
                        onClick={() => toggleAgent(agent.id)}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-start gap-2 text-left ${isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                          }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon className={`h-5 w-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                          {isSelected && <Check className="h-4 w-4 text-primary" />}
                        </div>
                        <span className={`text-sm font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {t(agent.labelKey)}
                        </span>
                        <span className="text-xs text-muted-foreground line-clamp-2">
                          {t(agent.descKey)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleComplete}
                  className="w-full h-12 mt-6 prismicx-button-gradient"
                >
                  <span className="flex items-center gap-2">
                    {t("onboarding.completeSetup")} <ArrowRight className="h-4 w-4" />
                  </span>
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Skip link */}
        {step > 0 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            <button
              onClick={handleComplete}
              className="hover:text-foreground transition-colors"
            >
              {t("onboarding.skipForNow")}
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
