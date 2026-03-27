import { useMemo } from "react";
import { useParams, Navigate } from "react-router-dom";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingContentProvider, useLandingContent } from "@/contexts/LandingContentContext";

const sanitizeHtml = (input: string) => {
  if (!input) return "";

  let html = input;

  html = html.replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "");
  html = html.replace(/<\s*style[^>]*>[\s\S]*?<\s*\/\s*style\s*>/gi, "");
  html = html.replace(/\son\w+\s*=\s*"[^"]*"/gi, "");
  html = html.replace(/\son\w+\s*=\s*'[^']*'/gi, "");
  html = html.replace(/\son\w+\s*=\s*[^\s>]+/gi, "");
  html = html.replace(/javascript:/gi, "");

  return html;
};

const PublicContentPageInner = ({ pageKey }: { pageKey: string }) => {
  const { content } = useLandingContent();

  const page = useMemo(() => content.pages[pageKey], [content.pages, pageKey]);

  if (!page) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />

      <main className="pt-20">
        <section className="relative py-12 lg:py-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              {page.title}
            </h1>
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 lg:p-8">
              <div
                className="text-sm sm:text-base text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.body) }}
              />
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};

export const PublicContentPage = ({ pageKey }: { pageKey: string }) => {
  return <PublicContentPageInner pageKey={pageKey} />;
};

export const RoutedPublicContentPage = ({ baseKey }: { baseKey: "legal" | "support" | "product" | "features" }) => {
  return (
    <LandingContentProvider>
      <RoutedPublicContentPageInner baseKey={baseKey} />
    </LandingContentProvider>
  );
};

const RoutedPublicContentPageInner = ({ baseKey }: { baseKey: "legal" | "support" | "product" | "features" }) => {
  const params = useParams();
  const slug = params.slug;

  if (!slug) {
    return <Navigate to="/" replace />;
  }

  return <PublicContentPageInner pageKey={`${baseKey}/${slug}`} />;
};

const PublicContentPageWithProvider = ({ pageKey }: { pageKey: string }) => {
  return (
    <LandingContentProvider>
      <PublicContentPage pageKey={pageKey} />
    </LandingContentProvider>
  );
};

export default PublicContentPageWithProvider;
