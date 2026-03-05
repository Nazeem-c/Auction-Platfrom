import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { playBidSound } from "@/lib/sounds";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Undo2 } from "lucide-react";

export default function BidPanel() {
  const { teams, auction, placeBid, undoBid } = useAuctionStore();
  const increment = 10;
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  const handleBid = (teamId: string, amount: number) => {
    placeBid(teamId, amount);
    playBidSound();
    setCustomAmounts((prev) => ({ ...prev, [teamId]: "" }));
  };

  const handleUndoBid = () => {
    undoBid();
  };

  if (!auction.currentPlayerId) return null;

  return (
    <div className="w-80 border-l border-border bg-card/50 flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">
          Team Bidding
        </h3>
        {auction.bidHistory.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleUndoBid}
            className="gap-1.5 text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
          >
            <Undo2 size={14} /> Undo Bid
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {teams.map((t) => {
          const canAffordIncrement = t.remainingPurse >= auction.currentBid + increment;
          const isHighest = auction.currentBidderId === t.id;
          const customVal = customAmounts[t.id] || "";
          const customNum = parseInt(customVal, 10);
          const isValidCustom =
            !isNaN(customNum) &&
            customNum > auction.currentBid &&
            customNum <= t.remainingPurse;

          return (
            <div
              key={t.id}
              className={`rounded-xl border transition-all ${
                isHighest
                  ? "border-primary bg-primary/10 glow-gold"
                  : "border-border bg-muted/50"
              }`}
            >
              {/* Team row: click for standard increment bid */}
              <motion.button
                whileHover={canAffordIncrement ? { scale: 1.01 } : {}}
                whileTap={canAffordIncrement ? { scale: 0.99 } : {}}
                onClick={() =>
                  canAffordIncrement && handleBid(t.id, auction.currentBid + increment)
                }
                disabled={!canAffordIncrement && !isHighest}
                className={`w-full flex items-center gap-3 p-3 text-left ${
                  !canAffordIncrement && !isHighest ? "opacity-40 cursor-not-allowed" : ""
                }`}
              >
                <span className="text-2xl">{t.logo}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">₹{t.remainingPurse}L left</p>
                </div>
                {isHighest && (
                  <span className="text-xs font-bold text-primary uppercase">Leading</span>
                )}
                {canAffordIncrement && !isHighest && (
                  <span className="text-xs text-muted-foreground">
                    Bid ₹{auction.currentBid + increment}L
                  </span>
                )}
              </motion.button>

              {/* Custom bid input */}
              {!isHighest && (
                <div className="flex gap-2 px-3 pb-3">
                  <Input
                    type="number"
                    placeholder="Custom ₹"
                    value={customVal}
                    onChange={(e) =>
                      setCustomAmounts((prev) => ({ ...prev, [t.id]: e.target.value }))
                    }
                    className="h-8 text-xs"
                    min={auction.currentBid + 1}
                    max={t.remainingPurse}
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs px-3"
                    disabled={!isValidCustom}
                    onClick={() => isValidCustom && handleBid(t.id, customNum)}
                  >
                    Jump
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Bid History */}
      <div className="border-t border-border p-4 max-h-48 overflow-auto">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Bid History</p>
        {auction.bidHistory.length === 0 ? (
          <p className="text-xs text-muted-foreground">No bids yet</p>
        ) : (
          <div className="space-y-1">
            {[...auction.bidHistory].reverse().map((b, i) => (
              <div key={i} className="flex justify-between text-xs py-1">
                <span className="text-muted-foreground">{b.teamName}</span>
                <span className="text-primary font-semibold">₹{b.amount}L</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
