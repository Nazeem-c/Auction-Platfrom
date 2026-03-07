import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import PlayersPage from "@/pages/PlayersPage";
import TeamsPage from "@/pages/TeamsPage";
import AuctionPage from "@/pages/AuctionPage";
import ResultsPage from "@/pages/ResultsPage";
import SpectatorPage from "@/pages/SpectatorPage";
import PresentPage from "@/pages/PresentPage";
import PresenterControlPage from "@/pages/PresenterControlPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPlayerPage from "@/pages/RegisterPlayerPage";
import RegisterTeamPage from "@/pages/RegisterTeamPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-gold text-xl">Loading...</div></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/player" element={<RegisterPlayerPage />} />
          <Route path="/register/team" element={<RegisterTeamPage />} />
          <Route path="/spectator" element={<SpectatorPage />} />
          <Route path="/present" element={<PresentPage />} />

          {/* Protected admin routes */}
          <Route path="/presenter" element={<ProtectedRoute><AppLayout><PresenterControlPage /></AppLayout></ProtectedRoute>} />

          {/* Protected admin routes */}
          <Route path="/" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
          <Route path="/players" element={<ProtectedRoute><AppLayout><PlayersPage /></AppLayout></ProtectedRoute>} />
          <Route path="/teams" element={<ProtectedRoute><AppLayout><TeamsPage /></AppLayout></ProtectedRoute>} />
          <Route path="/auction" element={<ProtectedRoute><AuctionPage /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><AppLayout><ResultsPage /></AppLayout></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
