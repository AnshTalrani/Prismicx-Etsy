import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Menu, X, MessageSquare, Calendar, Church, Bot, BarChart3, Shield, Zap, Globe, MessageCircle, Mail, Phone, Instagram, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PrismicxLogo from "@/components/PrismicxLogo";

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProductMegaMenu = ({ isOpen, onClose }: MegaMenuProps) => {
  const coreCapabilities = [
    { icon: MessageSquare, label: "Unified Inbox", href: "/product/inbox" },
    { icon: Calendar, label: "Events", href: "/product/events" },
    { icon: Church, label: "Church Management", href: "/product/church" },
    { icon: Bot, label: "AI Automation", href: "/product/ai" },
    { icon: BarChart3, label: "Analytics & Billing", href: "/product/analytics" },
  ];

  const keyFeatures = [
    { icon: Bot, label: "AI Agents", description: "Automate workflows with human-like AI", href: "/features/ai-agents" },
    { icon: Zap, label: "Automation", description: "Simplify workflows across your organization", href: "/features/automation" },
    { icon: Shield, label: "Enterprise Security", description: "SOC 2, GDPR, and uptime to trust", href: "/features/security" },
    { icon: BarChart3, label: "Analytics", description: "Real-time reporting and predictive insights", href: "/features/analytics" },
    { icon: Globe, label: "Multiple Channels", description: "Manage WhatsApp, SMS, Email, Voice, Webchat and more", href: "/features/channels" },
  ];

  const channels = [
    { label: "WhatsApp", icon: MessageCircle },
    { label: "SMS", icon: MessageSquare },
    { label: "Voice", icon: Phone },
    { label: "Email", icon: Mail },
    { label: "Instagram", icon: Instagram },
    { label: "Webchat", icon: Globe2 },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border shadow-2xl z-50"
          >
            <div className="max-w-7xl mx-auto px-6 py-8">
              <p className="text-muted-foreground text-sm mb-6">
                Everything modern teams need — modular, scalable, and powered by AI.
              </p>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
                      Core Capability Links
                    </p>
                    <div className="space-y-2">
                      {coreCapabilities.map((item) => (
                        <Link
                          key={item.label}
                          to={item.href}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors group"
                          onClick={onClose}
                        >
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <item.icon className="w-4 h-4 text-primary" />
                          </div>
                          <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {item.label}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Link to="/signup">
                      <Button className="prismicx-button-gradient">
                        Start Free Trial
                        <ChevronDown className="w-4 h-4 ml-1 rotate-[-90deg]" />
                      </Button>
                    </Link>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">Channels:</span>
                    {channels.map((channel) => (
                      <div
                        key={channel.label}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
                      >
                        <channel.icon className="w-3.5 h-3.5" />
                        {channel.label}
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Right Column */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
                    Key Features
                  </p>
                  <div className="space-y-1">
                    {keyFeatures.map((item) => (
                      <Link
                        key={item.label}
                        to={item.href}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
                        onClick={onClose}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <item.icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                              {item.label}
                            </p>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-muted-foreground rotate-[-90deg] group-hover:translate-x-1 transition-transform" />
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/product"
                    className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-primary hover:underline"
                    onClick={onClose}
                  >
                    See All Capabilities
                    <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export const LandingHeader = () => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Product", hasDropdown: true },
    { label: "Solutions", hasDropdown: true },
    { label: "Developers", hasDropdown: true },
    { label: "eSIM", href: "/esim" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <PrismicxLogo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              item.hasDropdown ? (
                <button
                  key={item.label}
                  className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeMenu === item.label
                      ? "text-primary bg-primary/5"
                      : "text-foreground hover:text-primary hover:bg-muted"
                  }`}
                  onMouseEnter={() => item.hasDropdown && setActiveMenu(item.label)}
                  onClick={() => setActiveMenu(activeMenu === item.label ? null : item.label)}
                >
                  {item.label}
                  <ChevronDown className={`w-4 h-4 transition-transform ${activeMenu === item.label ? "rotate-180" : ""}`} />
                </button>
              ) : (
                item.label === "eSIM" ? (
                  <a
                    key={item.label}
                    href="https://esim.prismicx.com"
                    className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href || "#"}
                    className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors"
                  >
                    {item.label}
                  </Link>
                )
              )
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link to="/signup">
              <Button className="prismicx-button-gradient" size="sm">
                Start Free Trial
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Product Mega Menu */}
      <div onMouseLeave={() => setActiveMenu(null)}>
        <ProductMegaMenu
          isOpen={activeMenu === "Product"}
          onClose={() => setActiveMenu(null)}
        />
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-b border-border"
          >
            <div className="px-4 py-6 space-y-4">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  className="flex items-center justify-between w-full px-4 py-3 text-foreground hover:bg-muted rounded-lg transition-colors"
                >
                  {item.label}
                  {item.hasDropdown && <ChevronDown className="w-4 h-4" />}
                </button>
              ))}
              <div className="pt-4 border-t border-border space-y-3">
                <Link to="/login" className="block">
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/signup" className="block">
                  <Button className="w-full prismicx-button-gradient">
                    Start Free Trial
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
