import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Play, SkipForward, SkipBack, Shuffle, Maximize, Gavel, XCircle, Timer, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import PlayerSlide from "@/components/PlayerSlide";
import BidPanel from "@/components/BidPanel";

export default function AuctionPage() {
  const { players, teams, auction, startAuction, nextPlayer, prevPlayer, randomPlayer, sellPlayer, markUnsold, setTimer, undoLastBid } = useAuctionStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  // Timer countdown
  useEffect(() => {
    if (auction.status !== "active" || !auction.currentPlayerId) return;
    if (auction.timer <= 0) return;
    const interval = setInterval(() => {
      setTimer(auction.timer - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [auction.status, auction.timer, auction.currentPlayerId, setTimer]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const handleSell = () => {
    sellPlayer();
    setTimeout(() => nextPlayer(), 1500);
  };

  const handleUnsold = () => {
    markUnsold();
    setTimeout(() => nextPlayer(), 500);
  };

  if (auction.status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="text-6xl mb-6">🏆</div>
          <h1 className="text-5xl font-display font-bold mb-4">
            <span className="text-primary">PLAYER</span> AUCTION
          </h1>
          <p className="text-muted-foreground mb-8 text-lg">
            {players.filter((p) => p.status === "unsold").length} players ready · {teams.length} teams competing
          </p>
          <Button onClick={startAuction} size="lg" className="text-lg px-8 py-6 gap-3 glow-gold">
            <Play size={22} /> Start Auction
          </Button>
        </motion.div>
      </div>
    );
  }

  if (auction.status === "completed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-5xl font-display font-bold mb-4">AUCTION COMPLETE</h1>
          <p className="text-muted-foreground text-lg">{players.filter((p) => p.status === "sold").length} players sold</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen ${isFullscreen ? "gradient-dark" : ""}`}>
      {/* Controls Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={prevPlayer}><SkipBack size={16} /></Button>
          <Button variant="outline" size="sm" onClick={nextPlayer}><SkipForward size={16} /></Button>
          <Button variant="outline" size="sm" onClick={randomPlayer}><Shuffle size={16} /></Button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer size={14} />
            <span className={`font-display text-2xl font-bold ${auction.timer <= 5 ? "text-destructive" : "text-primary"}`}>
              {auction.timer}s
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            {auction.currentIndex + 1} / {auction.shuffledOrder.length}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {auction.bidHistory.length > 0 && (
            <Button variant="outline" size="sm" className="gap-2" onClick={undoLastBid}>
              <Undo2 size={16} /> Undo Bid
            </Button>
          )}
          {currentPlayer && auction.currentBidderId && (
            <Button size="sm" className="gap-2 glow-gold" onClick={handleSell}>
              <Gavel size={16} /> Sell
            </Button>
          )}
          {currentPlayer && (
            <Button variant="outline" size="sm" className="gap-2" onClick={handleUnsold}>
              <XCircle size={16} /> Unsold
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            <Maximize size={16} />
          </Button>
        </div>
      </div>

      {/* Main Auction Area */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex items-center justify-center p-8">
          <AnimatePresence mode="wait">
            {currentPlayer && (
              <PlayerSlide
                key={currentPlayer.id}
                player={currentPlayer}
                currentBid={auction.currentBid}
                bidderTeam={currentBidder}
                timer={auction.timer}
              />
            )}
          </AnimatePresence>
        </div>
        <BidPanel />
      </div>
    </div>
  );
}
