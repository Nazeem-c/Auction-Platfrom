import TeamPresentationSlide from "@/components/TeamPresentationSlide";
import { useAuctionStore } from "@/store/auctionStore";
import { usePresentationStore } from "@/store/presentationStore";
import { useTournamentStore } from "@/store/tournamentStore";
import { AnimatePresence, motion } from "framer-motion";
import PlayerSlide from "@/components/PlayerSlide";
import BidToast from "@/components/BidToast";
import confetti from "canvas-confetti";
import AnnouncementSlide from "@/components/presentation/AnnouncementSlide";
import LeaderboardSlide from "@/components/presentation/LeaderboardSlide";
import RosterSlide from "@/components/presentation/RosterSlide";
import CountdownSlide from "@/components/presentation/CountdownSlide";
import CustomImageSlide from "@/components/presentation/CustomImageSlide";
import VideoSlide from "@/components/presentation/VideoSlide";
import SquadPresentationSlide from "@/components/presentation/SquadPresentationSlide";
import RulesDisplay from "@/components/RulesDisplay";
import { useEffect, useCallback, useState, useRef } from "react";
import { Player, Team, BidEntry } from "@/types/auction";
import { Maximize2 } from "lucide-react";
import WelcomeSlide from "@/components/presentation/WelcomeSlide";
import PoolGenerationSlide from "@/components/presentation/PoolGenerationSlide";
import FixturesSlide from "@/components/presentation/FixturesSlide";
import StandingsSlide from "@/components/presentation/StandingsSlide";
import ThankYouSlide from "@/components/presentation/ThankYouSlide";
import FixtureRevealSlide from "@/components/presentation/FixtureRevealSlide";
import FullscreenImageSlide from "@/components/presentation/FullscreenImageSlide";
import RandomizingSlide from "@/components/presentation/RandomizingSlide";

interface NextUpTeaserProps {
  player: Player | null;
}

function NextUpTeaser({ player }: NextUpTeaserProps) {
  if (!player) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center relative z-10"
    >
      <motion.div
        animate={{ 
          y: [0, -10, 0],
          rotateY: [0, 10, -10, 0]
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className="mb-8 relative inline-block"
      >
        <div className="w-64 h-80 bg-card/40 backdrop-blur-xl border-2 border-primary/30 rounded-[2rem] flex flex-col items-center justify-center relative overflow-hidden group shadow-2xl">
          {/* Mystery Background Effects */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent opacity-50" />
          <motion.div 
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-from),transparent_70%)] from-primary/10"
          />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-40 h-40 bg-muted/50 rounded-full flex items-center justify-center mb-6 border border-border/50 shadow-inner">
              <Maximize2 size={80} className="text-primary/40 animate-pulse" />
            </div>
            
            <div className="space-y-3">
              <div className="h-6 w-40 bg-muted/40 rounded-full animate-pulse mx-auto" />
              <div className="h-4 w-24 bg-muted/30 rounded-full animate-pulse mx-auto" />
            </div>
          </div>

          {/* Glowing bottom bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-4xl font-display font-bold mb-2 tracking-tight">
          NEXT <span className="text-primary">PREMIER</span> PLAYER
        </h2>
        <div className="flex items-center justify-center gap-3 text-muted-foreground uppercase tracking-[0.3em] text-sm">
          <span className="text-primary/70 font-black">{player.playerId}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
          <span>{player.role}</span>
        </div>
        
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-8 py-2 px-6 rounded-full border border-primary/20 bg-primary/5 inline-block"
        >
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">
            Preparing for Reveal...
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface SoldInfo {
  playerName: string;
  amount: number;
  team: Team;
}

export default function PresentPage() {
  const { players, teams, auction } = useAuctionStore();
  const { currentSlide } = usePresentationStore();
  const { fetchTournamentData } = useTournamentStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  useEffect(() => {
    fetchTournamentData();
  }, [fetchTournamentData]);

  useEffect(() => {
    const tournamentSlides = ["fixtures", "standings", "fixture-reveal", "pool-generation"];
    if (tournamentSlides.includes(currentSlide.type)) {
      fetchTournamentData();
    }
  }, [currentSlide.type, fetchTournamentData]);
  const [soldInfo, setSoldInfo] = useState<SoldInfo | null>(null);
  
  // Track an array of active bids for the notification stack
  const [activeBids, setActiveBids] = useState<{ id: string; bid: BidEntry; team: Team }[]>([]);
  const prevPlayersRef = useRef<Player[]>(players);
  const prevBidHistoryLenRef = useRef(0);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);

  // Detect when a new bid is placed
  useEffect(() => {
    const hist = auction.bidHistory;
    if (hist.length > prevBidHistoryLenRef.current && hist.length > 0) {
      const entry = hist[hist.length - 1];
      const team = teams.find((t) => t.id === entry.teamId);
      if (team) {
        const id = `${entry.timestamp}-${Math.random()}`;
        setActiveBids(prev => [...prev.slice(-10), { id, bid: entry, team }]); // Support up to 10 floating at once
        
        // Auto-remove after 4s to match new float animation
        setTimeout(() => {
          setActiveBids(prev => prev.filter(b => b.id !== id));
        }, 4000);
        
        prevBidHistoryLenRef.current = hist.length;
      }
    }
    // Reset counter when player changes (bidHistory resets to [])
    if (hist.length === 0) prevBidHistoryLenRef.current = 0;
  }, [auction.bidHistory, teams]);

  // Detect when a player goes from active → sold
  useEffect(() => {
    const prevPlayers = prevPlayersRef.current;
    for (const player of players) {
      const prev = prevPlayers.find((p) => p.id === player.id);
      if (prev && prev.status === "active" && player.status === "sold" && player.soldTo) {
        const team = teams.find((t) => t.id === player.soldTo);
        if (team) {
          // Fire confetti from both sides behind the card
          const fire = (x: number) =>
            confetti({
              particleCount: 80,
              angle: x < 0.5 ? 60 : 120,
              spread: 55,
              origin: { x, y: 0.65 },
              colors: ["#f5a623", "#f7c948", "#fff", "#e8912d"],
            });
          fire(0.15);
          fire(0.85);
          setTimeout(() => { fire(0.3); fire(0.7); }, 400);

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

  // Render the pushed slide content
  const renderSlide = () => {
    const effectiveSlideType = currentSlide.type;

    switch (effectiveSlideType) {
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
      
      case "squad-presentation":
        return currentSlide.teamId ? (
          <SquadPresentationSlide key={`squad-${currentSlide.teamId}`} teamId={currentSlide.teamId} />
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

      case "video":
        return currentSlide.videoUrl ? (
          <VideoSlide key="video" videoUrl={currentSlide.videoUrl} />
        ) : null;

      case "pool-generation":
        return currentSlide.poolData ? (
          <PoolGenerationSlide key="pool-generation" poolData={currentSlide.poolData as any} />
        ) : null;

      case "fixtures":
        return <FixturesSlide key="fixtures" />;
      
      case "standings":
        return <StandingsSlide key="standings" />;

      case "thank-you":
        return <ThankYouSlide key="thank-you" />;

      case "fixture-reveal":
        return <FixtureRevealSlide key="fixture-reveal" revealIndex={currentSlide.revealIndex || 0} />;

      case "team-presentation":
        return currentSlide.teamId ? (
          <TeamPresentationSlide 
            key={`team-pres-${currentSlide.teamId}`} 
            team={teams.find(t => t.id === currentSlide.teamId)!} 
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

      case "fullscreen-image":
        return currentSlide.imageUrl ? (
          <FullscreenImageSlide 
            key="fullscreen-image" 
            imageUrl={currentSlide.imageUrl} 
          />
        ) : null;

      case "idle":
        return <WelcomeSlide key="welcome" teams={teams} />;
      case "randomizing":
        return <RandomizingSlide key="randomizing" />;
      default:
        return null;
    }
  };

  // Show the slide content (WelcomeSlide is the default for 'idle' type)
  return (
    <div
      className="relative h-screen bg-[#020202] cursor-pointer select-none overflow-hidden"
      onClick={enterFullscreen}
    >

      {/* Mesh Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:60px_60px]" />
      
      {/* Full-screen slide area */}
      <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {renderSlide()}
        </AnimatePresence>
      </div>

      {/* Rules Overlay for Presentation */}
      <AnimatePresence>
        {auction.showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center p-8 bg-black/80 backdrop-blur-xl"
          >
            {/* Animated Ambient Glow for the background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" />
              <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="w-full max-w-6xl h-full max-h-[90vh] bg-[#0A0A0A] border-2 border-white/10 rounded-[2.5rem] p-12 shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col"
            >
              {/* Top Accent Bar */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
              
              <div className="flex flex-col mb-10 shrink-0">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center gap-4 mb-2"
                >
                  <div className="h-8 w-1.5 bg-primary rounded-full" />
                  <span className="text-primary font-black uppercase tracking-[0.4em] text-sm">Official Guidelines</span>
                </motion.div>
                <h1 className="text-6xl font-black text-white uppercase tracking-tighter leading-none flex flex-wrap gap-x-6 items-baseline">
                  ലേല നിയമങ്ങൾ <span className="text-2xl text-white/40 tracking-[0.2em]">| AUCTION RULES</span>
                </h1>
              </div>

              <div className="w-full flex-grow overflow-auto pr-6 custom-scrollbar">
                <RulesDisplay />
              </div>

              {/* Decorative MSL Logo in background */}
              <div className="absolute -bottom-20 -right-20 opacity-[0.03] select-none pointer-events-none">
                <h2 className="text-[20rem] font-black leading-none">MSL</h2>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen button floating bottom-right */}
      {!isFullscreen && (
        <button
          onClick={(e) => { e.stopPropagation(); enterFullscreen(); }}
          className="absolute bottom-5 right-5 z-[9999] flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white/70 hover:text-white text-xs font-semibold px-3 py-2 rounded-lg backdrop-blur-sm transition-all pointer-events-auto shadow-2xl"
        >
          <Maximize2 size={13} /> Fullscreen
        </button>
      )}

      {/* Floating Bid Notifications */}
      <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden">
        <AnimatePresence>
          {activeBids.map((item) => (
            <BidToast
              key={item.id}
              bid={item.bid}
              teamLogo={item.team.logo}
              teamColor={item.team.color}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

