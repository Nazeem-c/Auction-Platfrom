import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import { useAuctionStore } from "@/store/auctionStore";
import AppLayout from "@/components/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import PlayersPage from "@/pages/PlayersPage";
import TeamsPage from "@/pages/TeamsPage";
import AuctionPage from "@/pages/AuctionPage";
import ResultsPage from "@/pages/ResultsPage";
import TournamentPage from "@/pages/TournamentPage";
import SpectatorPage from "@/pages/SpectatorPage";
import PresentPage from "@/pages/PresentPage";
import PresenterControlPage from "@/pages/PresenterControlPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPlayerPage from "@/pages/RegisterPlayerPage";
import RegisterTeamPage from "@/pages/RegisterTeamPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-gold text-xl">Loading Auth...</div></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const hydrateStore = useAuctionStore((state) => state.hydrateStore);
  const [initialized, setInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchAuctionData = async () => {
      try {
        const [players, teams, auctionState, saleHistory, settings] = await Promise.all([
          api.getPlayers(),
          api.getTeams(),
          api.getAuctionState(),
          api.getSaleHistory(),
          api.getSettings(),
        ]);
        if (mounted) {
          const auction = {
            currentRound: 1,
            roundHistory: [],
            ...auctionState,
          };
          // Ensure roundHistory is an array even after spread
          if (!auction.roundHistory) auction.roundHistory = [];
          
          useAuctionStore.setState({ players, teams, auction, saleHistory, settings });
          setInitialized(true);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch local DB:", error);
        if (mounted) setIsLoading(false);
      }
    };
    fetchAuctionData();
    return () => { mounted = false; };
  }, []);

  if (!initialized || isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="text-primary font-display font-medium text-lg">Loading Auction Data...</div>
      </div>
    );
  }

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DataProvider>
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
            <Route path="/tournament" element={<ProtectedRoute><AppLayout><TournamentPage /></AppLayout></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </DataProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
