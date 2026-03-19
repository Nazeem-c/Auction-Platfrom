import { useAuctionStore } from "@/store/auctionStore";
import { AnimatePresence, motion } from "framer-motion";
import { Users, Eye } from "lucide-react";
import PlayerSlide from "@/components/PlayerSlide";
import { SafeImage } from "@/components/SafeImage";
import { useCallback, useState, useEffect } from "react";

export default function SpectatorPage() {
  const { players, teams, auction } = useAuctionStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  const enterFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement && document.documentElement) {
        const docEl = document.documentElement as any;
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().catch((err: any) => console.log(err));
        } else if (docEl.webkitRequestFullscreen) { /* Safari */
          docEl.webkitRequestFullscreen();
        } else if (docEl.msRequestFullscreen) { /* IE11 */
          docEl.msRequestFullscreen();
        }
        setIsFullscreen(true);
      }
    } catch (err) {
      console.error("Error attempting to enable fullscreen:", err);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  if (auction.status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gradient-dark p-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <Eye className="w-16 h-16 text-primary mx-auto mb-6 opacity-60" />
          <h1 className="text-5xl font-display font-bold mb-4">
            <span className="text-primary">SPECTATOR</span> MODE
          </h1>
          <p className="text-muted-foreground text-lg mb-2">Waiting for the auction to begin…</p>
          <p className="text-sm text-muted-foreground">
            {players.filter((p) => p.status === "unsold").length} players · {teams.length} teams
          </p>
        </motion.div>
      </div>
    );
  }

  if (auction.status === "completed") {
    const soldPlayers = players.filter((p) => p.status === "sold");
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gradient-dark p-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-5xl font-display font-bold mb-4">AUCTION COMPLETE</h1>
          <p className="text-muted-foreground text-lg">{soldPlayers.length} players sold</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen gradient-dark cursor-default select-none" onClick={enterFullscreen}>
      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-8 py-3 border-b border-border/30 bg-background/30 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Eye size={16} className="text-primary" />
          <span className="text-xs font-display uppercase tracking-widest text-muted-foreground">
            Spectator View
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {auction.currentIndex + 1} / {(auction.shuffledOrder || []).length}
            </span>
          </div>
        </div>
        {!isFullscreen && (
          <span className="text-xs text-muted-foreground animate-pulse">Click anywhere for fullscreen</span>
        )}
        {isFullscreen && <div />}
      </div>

      {/* Main slide area */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex items-center justify-center p-8">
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
        </div>

        {/* Simplified bid log sidebar */}
        <div className="w-72 border-l border-border/30 bg-background/20 backdrop-blur-sm flex flex-col">
          <div className="p-4 border-b border-border/30">
            <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              Live Bids
            </h3>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-2">
            {auction.bidHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center mt-8">Waiting for bids…</p>
            ) : (
              [...auction.bidHistory].reverse().map((b, i) => (
                <motion.div
                  key={i}
                  initial={i === 0 ? { opacity: 0, y: -10 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex justify-between text-sm py-2 px-3 rounded-lg ${i === 0 ? "bg-primary/10 border border-primary/30" : ""}`}
                >
                  <div>
                    <span className="text-muted-foreground">{b.teamName}</span>
                    {b.playerDisplayId && (
                      <span className="text-[8px] font-black bg-white/5 border border-white/10 px-1 ml-2 text-white/40 rounded uppercase tracking-tighter">
                        {b.playerDisplayId}
                      </span>
                    )}
                  </div>
                  <span className="text-primary font-display font-bold">₹{b.amount}</span>
                </motion.div>
              ))
            )}
          </div>

          {/* Team purses */}
          <div className="border-t border-border/30 p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Teams</p>
            <div className="space-y-2">
              {teams.map((t) => (
                <div key={t.id} className="flex items-center gap-2 text-xs">
                  <div className="w-5 h-5 rounded bg-muted/50 flex items-center justify-center p-0.5 overflow-hidden shrink-0">
                    <SafeImage src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="flex-1 text-muted-foreground truncate">{t.name}</span>
                  <span className="font-display font-semibold">₹{t.remainingPurse}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
