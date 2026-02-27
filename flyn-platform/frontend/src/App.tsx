import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { BrandingProvider } from "@/contexts/BrandingContext";
import { PlanProvider } from "@/contexts/PlanContext";
import { UsageProvider } from "@/contexts/UsageContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Inbox from "./pages/Inbox";
import Dialer from "./pages/Dialer";
import Automations from "./pages/Automations";
import AIAgents from "./pages/AIAgents";
import DashboardModule from "./pages/DashboardModule";
import Settings from "./pages/Settings";
import TeamManagement from "./pages/TeamManagement";
import Billing from "./pages/Billing";
import WhiteLabel from "./pages/WhiteLabel";
import LandingAdmin from "./pages/admin/LandingAdmin";
import ExecutionViewer from "./pages/ExecutionViewer";
import NotFound from "./pages/NotFound";
import PluginRegistry from "./pages/PluginRegistry";
import EsimLanding from "./pages/EsimLanding";
import DataSources from "./pages/DataSources";

const queryClient = new QueryClient();

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  useSmoothScroll();

  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/esim" element={<EsimLanding />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/:module" element={<ProtectedRoute><DashboardModule /></ProtectedRoute>} />
      <Route path="/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
      <Route path="/dialer" element={<ProtectedRoute><Dialer /></ProtectedRoute>} />
      <Route path="/automations" element={<ProtectedRoute><Automations /></ProtectedRoute>} />
      <Route path="/ai-agents" element={<ProtectedRoute><AIAgents /></ProtectedRoute>} />
      <Route path="/plugins" element={<ProtectedRoute><PluginRegistry /></ProtectedRoute>} />
      <Route path="/data-sources" element={<ProtectedRoute><DataSources /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/settings/team" element={<ProtectedRoute><TeamManagement /></ProtectedRoute>} />
      <Route path="/settings/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
      <Route path="/settings/white-label" element={<ProtectedRoute><WhiteLabel /></ProtectedRoute>} />
      <Route path="/admin/landing" element={<ProtectedRoute><LandingAdmin /></ProtectedRoute>} />
      <Route path="/execution-viewer" element={<ExecutionViewer />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <ThemeProvider defaultTheme="dark" attribute="class">
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PlanProvider>
          <UsageProvider>
            <NotificationProvider>
              <BrandingProvider>
                <TooltipProvider delayDuration={300}>
                  <Toaster />
                  <Sonner />
                  <BrowserRouter
                    future={{
                      v7_startTransition: true,
                      v7_relativeSplatPath: true,
                    }}
                  >
                    <AppRoutes />
                  </BrowserRouter>
                </TooltipProvider>
              </BrandingProvider>
            </NotificationProvider>
          </UsageProvider>
        </PlanProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
