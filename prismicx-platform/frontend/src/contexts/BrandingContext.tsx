import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { API_BASE_URL } from "@/lib/api";
import { authedFetch } from "@/services/authApi";

export interface BrandingSettings {
  // Logo
  logoUrl: string | null;
  logoText: string;
  faviconUrl: string | null;
  
  // Colors (HSL format: "hue saturation% lightness%")
  primaryColor: string;
  accentColor: string;
  sidebarBgColor: string;
  
  // Typography
  fontFamily: string;
  
  // Custom domain
  customDomain: string;
  
  // App name
  appName: string;
  
  // Feature visibility
  showPoweredBy: boolean;
  
  // Email branding
  emailFromName: string;
  emailFooterText: string;
}

const defaultBranding: BrandingSettings = {
  logoUrl: null,
  logoText: "Prismicx",
  faviconUrl: null,
  primaryColor: "16 55% 52%",
  accentColor: "40 18% 89%",
  sidebarBgColor: "45 20% 95%",
  fontFamily: "Inter",
  customDomain: "",
  appName: "Prismicx",
  showPoweredBy: true,
  emailFromName: "Prismicx",
  emailFooterText: "Powered by Prismicx",
};

interface BrandingContextType {
  branding: BrandingSettings;
  updateBranding: (updates: Partial<BrandingSettings>) => void;
  resetBranding: () => void;
  isCustomized: boolean;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export const BrandingProvider = ({ children }: { children: ReactNode }) => {
  const [branding, setBranding] = useState<BrandingSettings>(() => {
    // Migration: Move legacy Prismicx branding cache to Prismicx cache
    const legacy = localStorage.getItem("flyn_branding");
    if (legacy) {
      localStorage.setItem("prismicx_branding", legacy);
      localStorage.removeItem("flyn_branding");
    }

    const stored = localStorage.getItem("prismicx_branding");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // If stored branding still has old Prismicx colors or name, reset to Prismicx defaults
        if (parsed.primaryColor === "252 85% 60%" || parsed.appName === "Prismicx") {
          localStorage.removeItem("prismicx_branding");
          return defaultBranding;
        }
        return { ...defaultBranding, ...parsed };
      } catch {
        localStorage.removeItem("prismicx_branding");
        return defaultBranding;
      }
    }
    return defaultBranding;
  });

  const isCustomized = JSON.stringify(branding) !== JSON.stringify(defaultBranding);

  // Apply CSS variables when branding changes
  useEffect(() => {
    const root = document.documentElement;
    
    // Primary color
    root.style.setProperty("--primary", branding.primaryColor);
    root.style.setProperty("--prismicx-primary", branding.primaryColor);
    root.style.setProperty("--ring", branding.primaryColor);
    root.style.setProperty("--sidebar-primary", branding.primaryColor);
    
    // Accent color
    root.style.setProperty("--accent", branding.accentColor);
    root.style.setProperty("--prismicx-accent", branding.accentColor);
    
    // Sidebar background — theme-aware application
    const applySidebarBg = () => {
      const isDark = document.documentElement.classList.contains("dark");
      if (!isDark) {
        root.style.setProperty("--sidebar-background", branding.sidebarBgColor);
      } else {
        // Remove inline override so CSS .dark {} value applies
        root.style.removeProperty("--sidebar-background");
      }
    };
    applySidebarBg();

    // Watch for theme class changes to re-apply sidebar bg
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "class") {
          applySidebarBg();
        }
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    
    // Gradient update - match brand gradient: terracotta warm tones
    const midToneHsl = "16 60% 48%";
    root.style.setProperty(
      "--prismicx-gradient",
      `linear-gradient(135deg, hsl(${branding.primaryColor}) 0%, hsl(${midToneHsl}) 50%, hsl(16 65% 44%) 100%)`
    );
    // Accent gradient token remains for secondary UI where cyan is intended
    root.style.setProperty(
      "--prismicx-gradient-accent",
      `linear-gradient(135deg, hsl(${branding.primaryColor}) 0%, hsl(${branding.accentColor}) 100%)`
    );
    
    // Font
    root.style.setProperty("--font-family", branding.fontFamily);
    document.body.style.fontFamily = `'${branding.fontFamily}', system-ui, sans-serif`;
    
    // Favicon
    if (branding.faviconUrl) {
      const favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;
      if (favicon) {
        favicon.href = branding.faviconUrl;
      }
    }
    
    // App title
    document.title = branding.appName;

    return () => observer.disconnect();
  }, [branding]);

  // Load from backend (per-tenant) when available
  useEffect(() => {
    let cancelled = false;
    const loadRemote = async () => {
      try {
        const resp = await authedFetch(`${API_BASE_URL}/branding`);
        if (!resp.ok) return;
        const remote = (await resp.json()) as BrandingSettings | null;
        if (cancelled) return;
        if (remote) {
          const merged = { ...defaultBranding, ...remote };
          setBranding(merged);
          localStorage.setItem("prismicx_branding", JSON.stringify(merged));
        }
      } catch {
        // ignore (fallback to local cache)
      }
    };

    loadRemote();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateBranding = (updates: Partial<BrandingSettings>) => {
    setBranding((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem("prismicx_branding", JSON.stringify(updated));

      // Best-effort remote save
      authedFetch(`${API_BASE_URL}/branding`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      }).catch(() => {});
      return updated;
    });
  };

  const resetBranding = () => {
    setBranding(defaultBranding);
    localStorage.removeItem("prismicx_branding");

    authedFetch(`${API_BASE_URL}/branding`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(defaultBranding),
    }).catch(() => {});
  };

  return (
    <BrandingContext.Provider value={{ branding, updateBranding, resetBranding, isCustomized }}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = () => {
  const context = useContext(BrandingContext);
  if (!context) {
    throw new Error("useBranding must be used within BrandingProvider");
  }
  return context;
};
