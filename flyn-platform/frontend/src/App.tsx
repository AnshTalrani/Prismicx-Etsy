import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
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
import ChannelSettings from "./pages/ChannelSettings";
import LandingAdmin from "./pages/admin/LandingAdmin";
import AdminLogin from "./pages/admin/AdminLogin";
import ExecutionViewer from "./pages/ExecutionViewer";
import NotFound from "./pages/NotFound";

// Product Pages (Public Landing)
import { ChurchPage, TelephonyPage, CoachingPage, EventsPage, InboxPage } from "./pages/product";

const queryClient = new QueryClient();

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  
  if (!isAuthenticated) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace state={{ from: location }} />;
  }
  
  return <>{children}</>;
};

const OwnerRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/admin/login?next=${next}`} replace state={{ from: location }} />;
  }

  if (user?.role !== "owner") {
    return <Navigate to="/dashboard" replace />;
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
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Owner Admin (Global) */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<OwnerRoute><Navigate to="/admin/landing" replace /></OwnerRoute>} />
      <Route path="/admin/landing" element={<OwnerRoute><LandingAdmin /></OwnerRoute>} />

      {/* Product Pages (Public) */}
      <Route path="/product/church" element={<ChurchPage />} />
      <Route path="/product/telephony" element={<TelephonyPage />} />
      <Route path="/product/coaches" element={<CoachingPage />} />
      <Route path="/product/events" element={<EventsPage />} />
      <Route path="/product/inbox" element={<InboxPage />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/:module" element={<ProtectedRoute><DashboardModule /></ProtectedRoute>} />
      <Route path="/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
      <Route path="/dialer" element={<ProtectedRoute><Dialer /></ProtectedRoute>} />
      <Route path="/automations" element={<ProtectedRoute><Automations /></ProtectedRoute>} />
      <Route path="/ai-agents" element={<ProtectedRoute><AIAgents /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/settings/team" element={<ProtectedRoute><TeamManagement /></ProtectedRoute>} />
      <Route path="/settings/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
      <Route path="/settings/white-label" element={<ProtectedRoute><WhiteLabel /></ProtectedRoute>} />
      <Route path="/settings/channels" element={<ProtectedRoute><ChannelSettings /></ProtectedRoute>} />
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
