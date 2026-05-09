import { useAuctionStore } from "@/store/auctionStore";
import { Users, Shield, IndianRupee, TrendingUp, RotateCcw, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { SafeImage } from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function DashboardPage() {
  const { players, teams, syncPlayers, resetAuction } = useAuctionStore();
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const sold = players.filter((p) => p.status === "sold");
  const totalSpent = sold.reduce((s, p) => s + (p.soldPrice || 0), 0);

  const handleSync = async () => {
    const SPREADSHEET_URL = ""; // Provide your new spreadsheet export URL here
    
    if (!SPREADSHEET_URL) {
      toast.error("Spreadsheet URL not configured. Please provide a valid export link.");
      return;
    }

    setIsSyncing(true);
    try {
      const response = await fetch(SPREADSHEET_URL);
      const csvData = await response.text();
      
      // Basic CSV Parser that handles quoted values with commas
      const parseCSV = (text: string) => {
        const rows: string[][] = [];
        const lines = text.split(/\r?\n/);
        for (const line of lines) {
          if (!line.trim()) continue;
          const cols: string[] = [];
          let current = "";
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') inQuotes = !inQuotes;
            else if (char === "," && !inQuotes) {
              cols.push(current.trim().replace(/^"|"$/g, ""));
              current = "";
            } else {
              current += char;
            }
          }
          cols.push(current.trim().replace(/^"|"$/g, ""));
          rows.push(cols);
        }
        return rows;
      };

      const rows = parseCSV(csvData);
      if (rows.length < 2) throw new Error("No data found in spreadsheet");

      const headers = rows[0].map(h => h.toLowerCase().trim());
      const dataRows = rows.slice(1);

      // Find indices based on headers
      const nameIdx = headers.findIndex(h => h.includes("player name"));
      const roleIdx = headers.findIndex(h => h.includes("role") || h.includes("position"));
      const photoIdx = headers.findIndex(h => h.includes("player image"));
      const paymentIdx = headers.findIndex(h => h.includes("payment screenshot"));
      const locationIdx = headers.findIndex(h => h.includes("location"));
      const phoneIdx = headers.findIndex(h => h.includes("contact number"));
      const teamIdx = headers.findIndex(h => h.includes("last season's item name") || h.includes("team name"));
      const jerseyIdx = headers.findIndex(h => h.includes("jersey size"));
      const iconIdx = headers.findIndex(h => h.includes("icon"));
      const videoIdx = headers.findIndex(h => h.includes("video"));

      console.log("Indices found:", { nameIdx, photoIdx, paymentIdx, roleIdx, locationIdx, iconIdx });

      const fixDriveUrl = (url: string) => {
        if (!url) return "";
        // Take first URL if comma-separated
        const firstUrl = url.split(",")[0].trim();
        const match = firstUrl.match(/(?:id=|\/d\/|folderview\?id=)([\w-]+)/);
        if (match) {
          // Use direct lh3 URL - avoids the redirect chain that causes CORS issues in browsers
          return `https://lh3.googleusercontent.com/d/${match[1]}=w800`;
        }
        return firstUrl;
      };

      const mappedPlayers = dataRows.map((row, index) => {
        const id = `CAL26${String(index + 1).padStart(3, "0")}`;
        const name = (nameIdx !== -1 ? row[nameIdx] : "") || "Unknown Player";
        const trimmedName = name.replace(/icon/gi, "").trim();
        
        // Check for icon status (header based or name includes "icon")
        const isIcon = (iconIdx !== -1 && row[iconIdx]?.toLowerCase().includes("yes")) || 
                       name.toLowerCase().includes("icon");

        return {
          id,
          playerId: id,
          name: trimmedName,
          category: ((roleIdx !== -1 ? row[roleIdx] : "") || "General").trim(),
          role: ((roleIdx !== -1 ? row[roleIdx] : "") || "Player").trim(),
          location: ((locationIdx !== -1 ? row[locationIdx] : "") || "Unknown").trim(),
          phone: ((phoneIdx !== -1 ? row[phoneIdx] : "") || "").trim(),
          jerseySize: ((jerseyIdx !== -1 ? row[jerseyIdx] : "") || "").trim(),
          previousTeam: ((teamIdx !== -1 ? row[teamIdx] : "") || "None").trim(),
          image: fixDriveUrl(photoIdx !== -1 ? row[photoIdx] : ""),
          videoLink: ((videoIdx !== -1 ? row[videoIdx] : "") || "").trim(),
          status: "unsold" as const,
          soldPrice: null,
          soldTo: null,
          number: (index + 1).toString(),
          basePrice: 100,
          country: "India",
          stats: {
            matches: 0,
            runs: 0,
            wickets: 0,
            average: 0,
            strikeRate: 0,
            economy: 0,
          },
          isIcon: isIcon,
        };
      });

      await new Promise(resolve => setTimeout(resolve, 1500)); // Take time to sync as requested
      await syncPlayers(mappedPlayers);
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("Failed to sync with Excel. Please check your internet connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const stats = [
    { label: "Total Players", value: players.length, icon: Users, color: "text-primary" },
    { label: "Sold", value: sold.length, icon: TrendingUp, color: "text-success" },
    { label: "Teams", value: teams.length, icon: Shield, color: "text-blue-400" },
    { label: "Total Spent", value: `₹${totalSpent}`, icon: IndianRupee, color: "text-primary" },
  ];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Auction overview and statistics</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
            onClick={handleSync}
            disabled={isSyncing}
          >
            <RefreshCw size={16} className={isSyncing ? "animate-spin" : ""} /> 
            {isSyncing ? "Syncing..." : "Sync with Excel"}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setShowResetDialog(true)}
          >
            <RotateCcw size={16} /> Restart Auction
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <s.icon className={`${s.color}`} size={22} />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="text-3xl font-display font-bold">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold mb-4">Recent Sales</h2>
          {sold.length === 0 ? (
            <p className="text-muted-foreground text-sm">No players sold yet. Start the auction!</p>
          ) : (
            <div className="space-y-3">
              {sold.slice(-5).reverse().map((p) => {
                const team = teams.find((t) => t.id === p.soldTo);
                return (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{p.name}</p>
                        <span className="text-[9px] font-black bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">{p.playerId}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{team?.name}</p>
                    </div>
                    <span className="text-primary font-display font-bold">₹{p.soldPrice}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold mb-4">Team Purses</h2>
          <div className="space-y-4">
            {teams.map((t) => {
              const pct = (t.remainingPurse / t.purse) * 100;
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded bg-muted/50 flex items-center justify-center p-0.5 overflow-hidden shrink-0">
                          <SafeImage src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                        </div>
                        {t.name}
                    </span>
                    <span className="text-muted-foreground">₹{t.remainingPurse} / ₹{t.purse}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full gradient-gold rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-2">
              <RotateCcw size={32} />
            </div>
            <AlertDialogTitle className="text-2xl font-display">
              Restart Auction?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will clear all sales, reset team purses, and shuffle the players again. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                resetAuction();
                setShowResetDialog(false);
              }} 
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
            >
              Restart Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
