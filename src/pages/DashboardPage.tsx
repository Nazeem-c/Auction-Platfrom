import { useAuctionStore } from "@/store/auctionStore";
import { Users, Shield, IndianRupee, TrendingUp, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { SafeImage } from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { useState } from "react";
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
  const { players, teams, auction, resetAuction } = useAuctionStore();
  const [showResetDialog, setShowResetDialog] = useState(false);
  const sold = players.filter((p) => p.status === "sold");
  const totalSpent = sold.reduce((s, p) => s + (p.soldPrice || 0), 0);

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
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => setShowResetDialog(true)}
        >
          <RotateCcw size={16} /> Restart Auction
        </Button>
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
