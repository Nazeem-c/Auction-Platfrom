import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import PlayersPage from "@/pages/PlayersPage";
import TeamsPage from "@/pages/TeamsPage";
import AuctionPage from "@/pages/AuctionPage";
import ResultsPage from "@/pages/ResultsPage";
import SpectatorPage from "@/pages/SpectatorPage";
import PresentPage from "@/pages/PresentPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppLayout>
                <DashboardPage />
              </AppLayout>
            }
          />
          <Route
            path="/players"
            element={
              <AppLayout>
                <PlayersPage />
              </AppLayout>
            }
          />
          <Route
            path="/teams"
            element={
              <AppLayout>
                <TeamsPage />
              </AppLayout>
            }
          />
          <Route path="/auction" element={<AuctionPage />} />
          <Route path="/spectator" element={<SpectatorPage />} />
          <Route path="/present" element={<PresentPage />} />
          <Route
            path="/results"
            element={
              <AppLayout>
                <ResultsPage />
              </AppLayout>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
