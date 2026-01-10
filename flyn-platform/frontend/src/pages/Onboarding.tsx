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
import FlynLogo from "@/components/FlynLogo";
import { useAuth } from "@/contexts/AuthContext";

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
  { id: "ecommerce", label: "E-commerce", icon: ShoppingCart },
  { id: "saas", label: "SaaS", icon: Code },
  { id: "realestate", label: "Real Estate", icon: Home },
  { id: "healthcare", label: "Healthcare", icon: Stethoscope },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "hospitality", label: "Hospitality", icon: Hotel },
  { id: "nonprofit", label: "Nonprofit", icon: Briefcase },
  { id: "legal", label: "Legal", icon: Scale },
  { id: "finance", label: "Finance", icon: DollarSign },
];

const INTEGRATIONS = [
  { id: "hubspot", label: "HubSpot", color: "#FF7A59", icon: "🔶" },
  { id: "google", label: "Google", color: "#4285F4", icon: "✚" },
  { id: "slack", label: "Slack", color: "#4A154B", icon: "#" },
  { id: "twilio", label: "Twilio", color: "#F22F46", icon: "◉" },
];

const AI_AGENTS = [
  { id: "email", label: "Email Assistant", description: "Automate email responses and follow-ups", icon: Mail },
  { id: "phone", label: "Voice Agent", description: "Handle incoming calls and schedule callbacks", icon: Phone },
  { id: "chat", label: "Chat Bot", description: "24/7 customer support on your website", icon: MessageSquare },
  { id: "scheduler", label: "Scheduling Agent", description: "Manage appointments and meetings", icon: Calendar },
  { id: "document", label: "Document Agent", description: "Generate proposals and contracts", icon: FileText },
  { id: "crm", label: "CRM Agent", description: "Update contacts and track interactions", icon: Users },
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
  const { login } = useAuth();

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    // Store onboarding data (will be replaced with Firebase)
    localStorage.setItem("flyn_onboarding_data", JSON.stringify(data));
    
    // Get signup data
    const signupData = JSON.parse(localStorage.getItem("flyn_signup_data") || "{}");
    
    // Mock login for now (will be replaced with Firebase)
    await login(signupData.email || "user@example.com", "password");
    
    // Navigate to dashboard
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
      case 0: return true; // Welcome screen
      case 1: return data.workspaceName.length > 0;
      case 2: return data.industry.length > 0;
      case 3: return true; // Integrations optional
      case 4: return true; // AI Agents optional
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
              className={`h-2 w-8 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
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
                  <FlynLogo size="lg" showText={false} />
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  Get Started With FLYN
                </h1>
                <p className="text-muted-foreground mb-8">
                  Let's set up your new workspace with some quick steps.
                </p>
                <Button
                  onClick={handleNext}
                  className="w-48 h-12 flyn-button-gradient"
                >
                  Next
                </Button>
              </div>
            )}

            {/* Step 1: Create Workspace */}
            {step === 1 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  Create Workspace
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  Give your workspace a name and specify your local time zone.
                </p>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="workspaceName">Workspace Name</Label>
                    <Input
                      id="workspaceName"
                      placeholder="Your Workspace"
                      value={data.workspaceName}
                      onChange={(e) => setData({ ...data, workspaceName: e.target.value })}
                      className="h-12"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Time Zone</Label>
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
                  className="w-full h-12 mt-6 flyn-button-gradient"
                >
                  Continue
                </Button>
              </div>
            )}

            {/* Step 2: Choose Industry */}
            {step === 2 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  Choose Your Industry
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  This helps us recommend the best templates and automations.
                </p>
                
                <div className="grid grid-cols-3 gap-3">
                  {INDUSTRIES.map((industry) => {
                    const Icon = industry.icon;
                    const isSelected = data.industry === industry.id;
                    return (
                      <button
                        key={industry.id}
                        onClick={() => setData({ ...data, industry: industry.id })}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <Icon className={`h-6 w-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                        <span className={`text-xs font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {industry.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full h-12 mt-6 flyn-button-gradient"
                >
                  Continue
                </Button>
              </div>
            )}

            {/* Step 3: Connect Integrations */}
            {step === 3 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  Connect Integrations
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  Link the apps you use. You can add more any time.
                </p>
                
                <div className="space-y-3">
                  {INTEGRATIONS.map((integration) => {
                    const isConnected = data.integrations.includes(integration.id);
                    return (
                      <button
                        key={integration.id}
                        onClick={() => toggleIntegration(integration.id)}
                        className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${
                          isConnected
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
                  className="w-full h-12 mt-6 flyn-button-gradient"
                >
                  Continue
                </Button>
              </div>
            )}

            {/* Step 4: Choose AI Agents */}
            {step === 4 && (
              <div>
                <h2 className="text-xl font-bold text-foreground text-center mb-2">
                  Choose AI Agents
                </h2>
                <p className="text-muted-foreground text-center mb-6">
                  Select the AI agents to assist with your business activities.
                </p>
                
                <div className="grid grid-cols-2 gap-3">
                  {AI_AGENTS.map((agent) => {
                    const Icon = agent.icon;
                    const isSelected = data.aiAgents.includes(agent.id);
                    return (
                      <button
                        key={agent.id}
                        onClick={() => toggleAgent(agent.id)}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-start gap-2 text-left ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon className={`h-5 w-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                          {isSelected && <Check className="h-4 w-4 text-primary" />}
                        </div>
                        <span className={`text-sm font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>
                          {agent.label}
                        </span>
                        <span className="text-xs text-muted-foreground line-clamp-2">
                          {agent.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleComplete}
                  className="w-full h-12 mt-6 flyn-button-gradient"
                >
                  <span className="flex items-center gap-2">
                    Complete Setup <ArrowRight className="h-4 w-4" />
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
              Skip for now
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
