import { useAuctionStore, MIN_PLAYERS, BASE_PRICE } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { playBidSound } from "@/lib/sounds";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Undo2, History } from "lucide-react";

export default function BidPanel() {
  const { teams, auction, placeBid, undoBid } = useAuctionStore();
  const increment = 100;
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  const handleBid = (teamId: string, amount: number) => {
    placeBid(teamId, amount);
    playBidSound();
    setCustomAmounts((prev) => ({ ...prev, [teamId]: "" }));
  };

  if (!auction.currentPlayerId) return null;

  return (
    <div className="w-full bg-card/60 backdrop-blur-md border-t border-border flex flex-col md:flex-row h-64">
      {/* Bid Control Area (Left) */}
      <div className="flex-1 overflow-x-auto p-4 custom-scrollbar">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-sm uppercase tracking-[0.2em] text-primary flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Active Bidding
          </h3>
          {auction.bidHistory.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={undoBid}
              className="h-7 gap-1.5 text-[10px] border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              <Undo2 size={12} /> Undo Bid
            </Button>
          )}
        </div>

        {/* 8 Team Grid (4 cols x 2 rows or similar) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-2">
          {teams.map((t) => {
            const slotsNeeded = Math.max(0, MIN_PLAYERS - (t.players.length + 1));
            const budgetReserved = slotsNeeded * BASE_PRICE;
            const maxPossibleBid = t.remainingPurse - budgetReserved;
            const nextBid = auction.currentBid + increment;
            const canAfford = nextBid <= maxPossibleBid;
            const isHighest = auction.currentBidderId === t.id;
            
            const customVal = customAmounts[t.id] || "";
            const customNum = parseInt(customVal, 10);
            const isValidCustom = !isNaN(customNum) && customNum > auction.currentBid && customNum <= maxPossibleBid;

            return (
              <motion.div
                key={t.id}
                whileHover={canAfford ? { scale: 1.02, y: -2 } : {}}
                whileTap={canAfford ? { scale: 0.98 } : {}}
                onClick={() => canAfford && handleBid(t.id, nextBid)}
                className={`group relative rounded-2xl border transition-all duration-300 p-4 cursor-pointer select-none ${
                  isHighest
                    ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(234,179,8,0.2)] ring-1 ring-primary/40"
                    : "border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/30"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="text-3xl drop-shadow-sm">{t.logo}</span>
                    <div className="overflow-hidden">
                      <p className="font-bold text-sm truncate leading-tight uppercase tracking-wider">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground font-semibold mt-0.5">₹{t.remainingPurse}L left</p>
                    </div>
                  </div>
                  {isHighest && (
                    <div className="bg-primary text-black text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg animate-bounce">
                      Leading
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className={`flex-1 flex flex-col items-center justify-center h-10 rounded-xl transition-colors ${isHighest ? 'bg-primary/20' : 'bg-muted/80'}`}>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground">Next Bid</p>
                    <p className={`text-sm font-black ${isHighest ? 'text-primary' : ''}`}>₹{nextBid}L</p>
                  </div>
                  
                  <div 
                    className="w-24 flex bg-muted/80 rounded-xl overflow-hidden border border-border/50 focus-within:border-primary/50 transition-colors h-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="number"
                      placeholder="Jump"
                      className="bg-transparent border-none w-full px-2 text-xs focus:ring-0 placeholder:text-muted-foreground/50 transition-all text-center font-bold"
                      value={customVal}
                      onChange={(e) => setCustomAmounts(prev => ({ ...prev, [t.id]: e.target.value }))}
                    />
                    <button
                      disabled={!isValidCustom}
                      onClick={() => isValidCustom && handleBid(t.id, customNum)}
                      className={`px-2 transition-colors border-l border-border/20 ${isValidCustom ? 'text-primary hover:text-primary-foreground hover:bg-primary' : 'text-muted-foreground/30'}`}
                    >
                      🚀
                    </button>
                  </div>
                </div>
                
                {!canAfford && !isHighest && (
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] rounded-2xl flex items-center justify-center p-4 text-center z-10">
                    <div className="px-3 py-1 bg-destructive/10 border border-destructive/20 rounded-full">
                      <p className="text-[9px] font-black text-destructive uppercase tracking-widest">
                        Budget Limit
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bid History (Right Side) */}
      <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-border bg-muted/20 p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
            <History size={12} />
            History
          </h4>
          <span className="text-[10px] font-mono text-muted-foreground">{auction.bidHistory.length} bids</span>
        </div>
        
        <div className="space-y-2 max-h-40 md:max-h-full overflow-y-auto custom-scrollbar pr-2 pb-2">
          {auction.bidHistory.length === 0 ? (
            <div className="h-20 flex flex-col items-center justify-center text-muted-foreground/30 gap-1 border border-dashed border-border rounded-xl">
               <History size={20} />
               <p className="text-[10px] font-medium italic">Timeline Empty</p>
            </div>
          ) : (
            [...auction.bidHistory].reverse().map((b, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-card border border-border shadow-sm"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                  <span className="text-[10px] font-bold truncate leading-tight">{b.teamName}</span>
                </div>
                <span className="text-[11px] font-black text-primary ml-2">₹{b.amount}L</span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
