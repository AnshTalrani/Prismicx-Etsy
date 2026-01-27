import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FlynLogo } from "@/components/FlynLogo";
import { ArrowRight, Twitter, Linkedin, Instagram, Facebook, Youtube } from "lucide-react";

export const LandingFooter = () => {
  const footerLinks = {
    Product: [
      { label: "Unified Inbox", href: "/product/inbox" },
      { label: "Events", href: "/product/events" },
      { label: "Church", href: "/product/church" },
      { label: "Coaches", href: "/product/coaches" },
      { label: "AI Automation", href: "/product/ai" },
      { label: "Telephony", href: "/product/telephony" },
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

  const socialLinks = [
    { icon: Twitter, href: "https://twitter.com/flynai", label: "Twitter" },
    { icon: Linkedin, href: "https://linkedin.com/company/flynai", label: "LinkedIn" },
    { icon: Instagram, href: "https://instagram.com/flynai", label: "Instagram" },
    { icon: Facebook, href: "https://facebook.com/flynai", label: "Facebook" },
    { icon: Youtube, href: "https://youtube.com/@flynai", label: "YouTube" },
  ];

  const legalLinks = [
    { label: "Terms", href: "/legal/terms" },
    { label: "Privacy", href: "/legal/privacy" },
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
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              Start Running Your Organization Smarter —{" "}
              <span className="flyn-gradient-text">Today</span>
            </h3>
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 justify-center">
              <Link to="/signup">
                <Button size="default" className="flyn-button-gradient text-sm px-6 py-2.5 h-auto">
                  Start Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/demo">
                <Button size="default" variant="outline" className="text-sm px-6 py-2.5 h-auto border">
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
            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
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
