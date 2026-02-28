import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Play, SkipForward, SkipBack, Shuffle, Maximize, Gavel, XCircle, Timer, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback, useRef } from "react";
import { playTimerWarning, playSoldSound, playUnsoldSound } from "@/lib/sounds";
import PlayerSlide from "@/components/PlayerSlide";
import BidPanel from "@/components/BidPanel";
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

export default function AuctionPage() {
  const { players, teams, auction, lastSale, startAuction, nextPlayer, prevPlayer, randomPlayer, sellPlayer, markUnsold, setTimer, undoLastSale } = useAuctionStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSellDialog, setShowSellDialog] = useState(false);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  // Timer countdown + warning sound
  const prevTimerRef = useRef(auction.timer);
  useEffect(() => {
    if (auction.status !== "active" || !auction.currentPlayerId) return;
    if (auction.timer <= 0) return;
    const interval = setInterval(() => {
      setTimer(auction.timer - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [auction.status, auction.timer, auction.currentPlayerId, setTimer]);

  useEffect(() => {
    if (auction.status === "active" && auction.timer <= 5 && auction.timer > 0 && auction.timer < prevTimerRef.current) {
      playTimerWarning();
    }
    prevTimerRef.current = auction.timer;
  }, [auction.timer, auction.status]);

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

  const confirmSell = () => {
    setShowSellDialog(false);
    playSoldSound();
    sellPlayer();
    setTimeout(() => nextPlayer(), 1500);
  };

  const handleUnsold = () => {
    playUnsoldSound();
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
          {lastSale && (
            <Button variant="outline" size="sm" className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10" onClick={undoLastSale}>
              <Undo2 size={16} /> Undo Sale
            </Button>
          )}
          {currentPlayer && auction.currentBidderId && (
            <Button size="sm" className="gap-2 glow-gold" onClick={() => setShowSellDialog(true)}>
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

      {/* Sell Confirmation Dialog */}
      <AlertDialog open={showSellDialog} onOpenChange={setShowSellDialog}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 0.5 }}
              className="text-6xl"
            >
              🎉
            </motion.div>
            <AlertDialogTitle className="text-2xl font-display">
              Confirm Sale
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-center">
                <p className="text-muted-foreground">
                  Sell <span className="font-bold text-foreground">{currentPlayer?.name}</span> to
                </p>
                {currentBidder && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center gap-3 bg-primary/10 border border-primary/30 rounded-xl px-5 py-3"
                  >
                    <span className="text-3xl">{currentBidder.logo}</span>
                    <span className="text-xl font-display font-bold text-primary">{currentBidder.name}</span>
                  </motion.div>
                )}
                <p className="text-3xl font-display font-bold text-primary">
                  ₹{auction.currentBid}L
                </p>
                <div className="flex justify-center gap-1 text-2xl">
                  {["🎊", "🥳", "🎉", "🏆", "🎊"].map((e, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * i }}
                    >
                      {e}
                    </motion.span>
                  ))}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSell} className="glow-gold gap-2">
              <Gavel size={16} /> Confirm Sale
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
