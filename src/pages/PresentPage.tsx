import { useAuctionStore } from "@/store/auctionStore";
import { usePresentationStore } from "@/store/presentationStore";
import { AnimatePresence, motion } from "framer-motion";
import PlayerSlide from "@/components/PlayerSlide";
import SoldOverlay from "@/components/SoldOverlay";
import AnnouncementSlide from "@/components/presentation/AnnouncementSlide";
import LeaderboardSlide from "@/components/presentation/LeaderboardSlide";
import RosterSlide from "@/components/presentation/RosterSlide";
import CountdownSlide from "@/components/presentation/CountdownSlide";
import CustomImageSlide from "@/components/presentation/CustomImageSlide";
import { useEffect, useCallback, useState, useRef } from "react";
import { Player, Team } from "@/types/auction";

interface SoldInfo {
  playerName: string;
  amount: number;
  team: Team;
}

export default function PresentPage() {
  const { players, teams, auction } = useAuctionStore();
  const { currentSlide } = usePresentationStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soldInfo, setSoldInfo] = useState<SoldInfo | null>(null);
  const prevPlayersRef = useRef<Player[]>(players);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  // Detect when a player goes from active → sold
  useEffect(() => {
    const prevPlayers = prevPlayersRef.current;
    for (const player of players) {
      const prev = prevPlayers.find((p) => p.id === player.id);
      if (prev && prev.status === "active" && player.status === "sold" && player.soldTo) {
        const team = teams.find((t) => t.id === player.soldTo);
        if (team) {
          setSoldInfo({ playerName: player.name, amount: player.soldPrice!, team });
          const timer = setTimeout(() => setSoldInfo(null), 4000);
          prevPlayersRef.current = players;
          return () => clearTimeout(timer);
        }
      }
    }
    prevPlayersRef.current = players;
  }, [players, teams]);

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

  // Render the pushed slide content
  const renderSlide = () => {
    switch (currentSlide.type) {
      case "announcement":
        return (
          <AnnouncementSlide
            key="announcement"
            title={currentSlide.title || ""}
            body={currentSlide.body}
          />
        );

      case "leaderboard":
        return <LeaderboardSlide key="leaderboard" />;

      case "roster":
        return currentSlide.teamId ? (
          <RosterSlide key={`roster-${currentSlide.teamId}`} teamId={currentSlide.teamId} />
        ) : null;

      case "countdown":
        return currentSlide.countdownTo ? (
          <CountdownSlide
            key="countdown"
            title={currentSlide.title || "Countdown"}
            countdownTo={currentSlide.countdownTo}
          />
        ) : null;

      case "custom-image":
        return currentSlide.imageUrl ? (
          <CustomImageSlide
            key="custom-image"
            title={currentSlide.title}
            imageUrl={currentSlide.imageUrl}
          />
        ) : null;

      case "auction":
        // Show live auction view
        if (auction.status === "completed") {
          return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
              <div className="text-7xl mb-6">🎉</div>
              <h1 className="text-6xl font-display font-bold mb-4">AUCTION COMPLETE</h1>
              <p className="text-muted-foreground text-lg">
                {players.filter((p) => p.status === "sold").length} players sold
              </p>
            </motion.div>
          );
        }
        return currentPlayer ? (
          <PlayerSlide
            key={currentPlayer.id}
            player={currentPlayer}
            currentBid={auction.currentBid}
            bidderTeam={currentBidder}
          />
        ) : null;

      case "idle":
      default:
        return null;
    }
  };

  // Idle screen (when no slide is pushed and auction is idle)
  if (currentSlide.type === "idle" && auction.status === "idle") {
    return (
      <div
        className="flex flex-col items-center justify-center h-screen bg-background cursor-pointer overflow-hidden"
        onClick={enterFullscreen}
      >
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12 z-10"
        >
          <div className="text-7xl mb-6">🏆</div>
          <h1 className="text-6xl font-display font-bold mb-3">
            <span className="text-primary">PLAYER</span> AUCTION
          </h1>
          <p className="text-xl text-muted-foreground">Season 2026 · Grand Tournament</p>
        </motion.div>

        <div className="w-full overflow-hidden py-6">
          <motion.div
            className="flex gap-12 items-center"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {[...teams, ...teams, ...teams, ...teams].map((team, i) => (
              <motion.div
                key={`${team.id}-${i}`}
                className="flex flex-col items-center gap-3 shrink-0"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i % teams.length) * 0.15, duration: 0.5 }}
              >
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl shadow-lg border border-border"
                  style={{ background: `hsl(${team.color} / 0.15)` }}
                >
                  {team.logo}
                </div>
                <span className="text-sm font-display font-semibold text-foreground whitespace-nowrap">
                  {team.name}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-muted-foreground text-sm mt-10"
        >
          Waiting for auction to begin…
        </motion.p>

        {!isFullscreen && (
          <p className="absolute bottom-6 text-xs text-muted-foreground animate-pulse">
            Click anywhere for fullscreen
          </p>
        )}
      </div>
    );
  }

  // When auction is active but no specific slide is pushed, auto-show auction
  const effectiveSlide = currentSlide.type === "idle" && auction.status === "active" 
    ? { ...currentSlide, type: "auction" as const } 
    : currentSlide;

  return (
    <div
      className="flex items-center justify-center h-screen bg-background cursor-default select-none overflow-auto"
      onClick={!isFullscreen ? enterFullscreen : undefined}
    >
      <AnimatePresence mode="wait">
        {effectiveSlide.type === "auction" ? (
          <>
            {currentPlayer && (
              <PlayerSlide
                key={currentPlayer.id}
                player={currentPlayer}
                currentBid={auction.currentBid}
                bidderTeam={currentBidder}
              />
            )}
          </>
        ) : (
          renderSlide()
        )}
      </AnimatePresence>

      <AnimatePresence>
        {soldInfo && (
          <SoldOverlay
            key="sold"
            playerName={soldInfo.playerName}
            amount={soldInfo.amount}
            team={soldInfo.team}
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
