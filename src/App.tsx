import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "@/services/api";
import { useAuctionStore } from "@/store/auctionStore";
import AppLayout from "@/components/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import PlayersPage from "@/pages/PlayersPage";
import TeamsPage from "@/pages/TeamsPage";
import AuctionPage from "@/pages/AuctionPage";
import ResultsPage from "@/pages/ResultsPage";
import AnalysisPage from "@/pages/AnalysisPage";
import TournamentPage from "@/pages/TournamentPage";
import SpectatorPage from "@/pages/SpectatorPage";
import PresentPage from "@/pages/PresentPage";
import PresenterControlPage from "@/pages/PresenterControlPage";
import RegisterPlayerPage from "@/pages/RegisterPlayerPage";
import RegisterTeamPage from "@/pages/RegisterTeamPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFound from "./pages/NotFound";

import LandingPage from "@/pages/LandingPage";

const queryClient = new QueryClient();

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
          api.getSaleHistory().catch(() => []),
          api.getSettings(),
        ]);
        if (mounted) {
          const auction = {
            currentRound: 1,
            roundHistory: [],
            shuffledOrder: [],
            currentIndex: -1,
            auctionCount: 0,
            currentBid: settings?.defaultBasePrice || 100,
            currentBidderId: null,
            bidHistory: [],
            status: "idle",
            showRules: false,
            ...auctionState,
          };
          // Ensure roundHistory is an array even after spread
          if (!auction.roundHistory) auction.roundHistory = [];
          if (!auction.shuffledOrder) auction.shuffledOrder = [];
          if (auction.currentIndex === undefined) auction.currentIndex = -1;
          
          // Fix for potential structural mismatch from legacy data
          if ((auction as any).currentBiddingPlayerId && !auction.currentPlayerId) {
            auction.currentPlayerId = (auction as any).currentBiddingPlayerId;
          }
          
          useAuctionStore.setState({ 
            players: players || [], 
            teams: teams || [], 
            auction, 
            saleHistory: saleHistory || [], 
            settings: settings || {
              id: "global",
              defaultBasePrice: 100,
              bidIncrement: 100,
              maxPlayersPerTeam: 10,
              defaultTeamPurse: 5000
            } 
          });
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
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <DataProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/register/player" element={<RegisterPlayerPage />} />
            <Route path="/register/team" element={<RegisterTeamPage />} />
            <Route path="/spectator" element={<SpectatorPage />} />
            <Route path="/present" element={<PresentPage />} />

            {/* Admin routes */}
            <Route path="/dashboard" element={<AppLayout><DashboardPage /></AppLayout>} />
            <Route path="/presenter" element={<AppLayout><PresenterControlPage /></AppLayout>} />
            <Route path="/players" element={<AppLayout><PlayersPage /></AppLayout>} />
            <Route path="/teams" element={<AppLayout><TeamsPage /></AppLayout>} />
            <Route path="/auction" element={<AuctionPage />} />
            <Route path="/results" element={<AppLayout><ResultsPage /></AppLayout>} />
            <Route path="/analysis" element={<AppLayout><AnalysisPage /></AppLayout>} />
            <Route path="/tournament" element={<AppLayout><TournamentPage /></AppLayout>} />
            <Route path="/settings" element={<AppLayout><SettingsPage /></AppLayout>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </DataProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
