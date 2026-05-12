import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { SettingsProvider } from "@/hooks/useSettings";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Health from "./pages/Health.tsx";
import Environment from "./pages/Environment.tsx";
import Reports from "./pages/Reports.tsx";
import Emergency from "./pages/Emergency.tsx";
import Auth from "./pages/Auth.tsx";
import HospitalPlacementPage from "./pages/HospitalPlacementPage.tsx";
import CityVoiceAssistant from "./pages/CityVoiceAssistant.tsx";
import Settings from "./pages/Settings.tsx";
import Knowledge from "./pages/Knowledge.tsx";
import GlobalScrollReveal from "@/components/effects/GlobalScrollReveal";
import TermsModal from "@/components/TermsModal";
import ErrorBoundary from "@/components/ErrorBoundary";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SettingsProvider>
        <LanguageProvider>
        <AuthProvider>
          <GlobalScrollReveal />
          <TermsModal />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/health" element={<ProtectedRoute><Health /></ProtectedRoute>} />
            <Route path="/environment" element={<ProtectedRoute><Environment /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/emergency" element={<ProtectedRoute><Emergency /></ProtectedRoute>} />
            <Route path="/placement" element={<ProtectedRoute><HospitalPlacementPage /></ProtectedRoute>} />
            <Route path="/voice-assistant" element={<ProtectedRoute><CityVoiceAssistant /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/knowledge" element={<ProtectedRoute><Knowledge /></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
        </LanguageProvider>
        </SettingsProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
