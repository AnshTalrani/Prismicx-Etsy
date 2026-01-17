import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FlynLogo } from "@/components/FlynLogo";
import { ArrowRight, Shield, ShieldCheck, Globe } from "lucide-react";

export const LandingFooter = () => {
  const footerLinks = {
    Product: [
      { label: "Unified Inbox", href: "/product/inbox" },
      { label: "Events", href: "/product/events" },
      { label: "Church", href: "/product/church" },
      { label: "Coaches", href: "/product/coaches" },
      { label: "AI Automation", href: "/product/ai" },
      { label: "Analytics & Billing", href: "/product/analytics" },
    ],
    Solutions: [
      { label: "Sales Teams", href: "/solutions/sales" },
      { label: "Customer Support", href: "/solutions/support" },
      { label: "Event Marketing", href: "/solutions/events" },
      { label: "Community Engagement", href: "/solutions/community" },
    ],
    Developers: [
      { label: "Docs", href: "/developers/docs" },
      { label: "API", href: "/developers/api" },
      { label: "Webhooks", href: "/developers/webhooks" },
      { label: "SDKs", href: "/developers/sdks" },
      { label: "Authentication", href: "/developers/auth" },
      { label: "Rate Limits", href: "/developers/rate-limits" },
    ],
    Company: [
      { label: "About", href: "/company/about" },
      { label: "Careers", href: "/company/careers" },
      { label: "Customers", href: "/company/customers" },
      { label: "Case Studies", href: "/company/case-studies" },
      { label: "Partners", href: "/company/partners" },
    ],
    Resources: [
      { label: "Docs", href: "/resources/docs" },
      { label: "API", href: "/resources/api" },
      { label: "Status", href: "/status" },
      { label: "Careers", href: "/careers" },
    ],
  };

  const complianceBadges = [
    { icon: Shield, label: "GDPR" },
    { icon: ShieldCheck, label: "SOC 2 Compliant" },
    { icon: Globe, label: "ISO Aligned" },
  ];

  const legalLinks = [
    { label: "Terms", href: "/legal/terms" },
    { label: "Privacy", href: "/legal/privacy" },
    { label: "DPA", href: "/legal/dpa" },
    { label: "SLA", href: "/legal/sla" },
    { label: "Security", href: "/security" },
  ];

  return (
    <footer className="bg-muted/30 border-t border-border">
      {/* CTA Section */}
      <div className="py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
              Start Running Your Organization Smarter —{" "}
              <span className="flyn-gradient-text">Today</span>
            </h2>
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" className="flyn-button-gradient text-base px-8 py-6 h-auto">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/demo">
                <Button size="lg" variant="outline" className="text-base px-8 py-6 h-auto border-2">
                  Book Enterprise Demo
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Links Section */}
      <div className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h4 className="font-display font-semibold text-foreground mb-4">
                  {category}
                </h4>
                <ul className="space-y-2">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Compliance Badges */}
            <div className="flex items-center gap-6">
              {complianceBadges.map((badge) => (
                <div
                  key={badge.label}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <badge.icon className="w-5 h-5" />
                  <span className="text-sm">{badge.label}</span>
                </div>
              ))}
            </div>

            {/* Legal Links */}
            <div className="flex items-center gap-4">
              {legalLinks.map((link, i) => (
                <span key={link.label} className="flex items-center gap-4">
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                  {i < legalLinks.length - 1 && (
                    <span className="text-border">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FlynLogo size="sm" />
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © {new Date().getFullYear()} Flyn.AI. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
