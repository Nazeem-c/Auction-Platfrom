import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { playBidSound } from "@/lib/sounds";

export default function BidPanel() {
  const { teams, auction, placeBid } = useAuctionStore();
  const increment = 10;

  const handleBid = (teamId: string, amount: number) => {
    placeBid(teamId, amount);
    playBidSound();
  };

  if (!auction.currentPlayerId) return null;

  return (
    <div className="w-80 border-l border-border bg-card/50 flex flex-col">
      <div className="p-4 border-b border-border">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground">
          Team Bidding
        </h3>
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {teams.map((t) => {
          const canAfford = t.remainingPurse >= auction.currentBid + increment;
          const isHighest = auction.currentBidderId === t.id;
          return (
            <motion.button
              key={t.id}
              whileHover={canAfford ? { scale: 1.02 } : {}}
              whileTap={canAfford ? { scale: 0.98 } : {}}
              onClick={() => canAfford && handleBid(t.id, auction.currentBid + increment)}
              disabled={!canAfford}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left ${
                isHighest
                  ? "border-primary bg-primary/10 glow-gold"
                  : canAfford
                  ? "border-border hover:border-primary/50 bg-muted/50"
                  : "border-border opacity-40 cursor-not-allowed bg-muted/20"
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
              {canAfford && !isHighest && (
                <span className="text-xs text-muted-foreground">
                  Bid ₹{auction.currentBid + increment}L
                </span>
              )}
            </motion.button>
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
