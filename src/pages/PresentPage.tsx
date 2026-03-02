import { useAuctionStore } from "@/store/auctionStore";
import { AnimatePresence, motion } from "framer-motion";
import PlayerSlide from "@/components/PlayerSlide";
import { useEffect, useCallback, useState } from "react";

export default function PresentPage() {
  const { players, teams, auction } = useAuctionStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  const enterFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  if (auction.status === "idle") {
    return (
      <div className="flex items-center justify-center h-screen bg-background cursor-pointer" onClick={enterFullscreen}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="text-7xl mb-6">🏆</div>
          <h1 className="text-6xl font-display font-bold mb-4">
            <span className="text-primary">PLAYER</span> AUCTION
          </h1>
          <p className="text-muted-foreground text-lg">Waiting for auction to start…</p>
          {!isFullscreen && (
            <p className="text-xs text-muted-foreground mt-6 animate-pulse">Click anywhere for fullscreen</p>
          )}
        </motion.div>
      </div>
    );
  }

  if (auction.status === "completed") {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="text-7xl mb-6">🎉</div>
          <h1 className="text-6xl font-display font-bold mb-4">AUCTION COMPLETE</h1>
          <p className="text-muted-foreground text-lg">
            {players.filter((p) => p.status === "sold").length} players sold
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-center h-screen bg-background cursor-default select-none"
      onClick={!isFullscreen ? enterFullscreen : undefined}
    >
      <AnimatePresence mode="wait">
        {currentPlayer && (
          <PlayerSlide
            key={currentPlayer.id}
            player={currentPlayer}
            currentBid={auction.currentBid}
            bidderTeam={currentBidder}
          />
        )}
      </AnimatePresence>
      {!isFullscreen && (
        <p className="absolute bottom-6 text-xs text-muted-foreground animate-pulse">
          Click anywhere for fullscreen
        </p>
      )}
    </div>
  );
}
