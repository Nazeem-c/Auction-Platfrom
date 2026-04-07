import { motion, AnimatePresence } from "framer-motion";
import { useTournamentStore } from "@/store/tournamentStore";
import { useAuctionStore } from "@/store/auctionStore";
import { SafeImage } from "@/components/SafeImage";

interface FixtureRevealSlideProps {
  revealIndex: number;
}

export default function FixtureRevealSlide({ revealIndex }: FixtureRevealSlideProps) {
  const { fixtures } = useTournamentStore();
  const { teams } = useAuctionStore();

  const getTeamById = (id: string) => teams.find((t) => t.id === id);

  // Filter out any fixtures that might be empty/invalid
  const validFixtures = fixtures.slice(0, revealIndex + 1);
  const currentMatch = fixtures[revealIndex];

  if (!currentMatch) return (
     <div className="text-center">
        <h2 className="text-3xl font-display font-black text-white/20 uppercase tracking-[1em]">Awaiting Reveal</h2>
     </div>
  );

  const homeTeam = getTeamById(currentMatch.homeTeamId);
  const awayTeam = getTeamById(currentMatch.awayTeamId);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-12 bg-[#050505] overflow-hidden relative">
      {/* Background Animated Elements */}
      <div className="absolute inset-0 opacity-20">
         <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
         <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-12 relative z-10"
      >
        <div className="inline-block px-6 py-2 bg-primary/10 border border-primary/20 rounded-full mb-4">
           <span className="text-sm font-black text-primary uppercase tracking-[0.5em]">
              Match {revealIndex + 1} Reveal
           </span>
        </div>
        <h1 className="text-7xl font-display font-black tracking-tighter text-white uppercase">
          POOL <span className="text-primary">{currentMatch.pool}</span> MATCHUP
        </h1>
      </motion.div>

      <div className="flex items-center gap-12 max-w-7xl w-full relative z-10">
        {/* Home Team */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="flex-1 flex flex-col items-center gap-8"
        >
          <div className="relative group">
             <div className="absolute -inset-8 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
             <div className="w-80 h-80 bg-white rounded-[4rem] p-12 shadow-[0_0_80px_rgba(0,0,0,0.5)] border-[10px] border-white/5 relative overflow-hidden flex items-center justify-center">
                <SafeImage src={homeTeam?.logo} alt="" className="w-full h-full object-contain" />
             </div>
          </div>
          <motion.h3 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-display font-black text-white uppercase tracking-tight text-center"
          >
            {homeTeam?.name}
          </motion.h3>
        </motion.div>

        {/* VS Divider */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.5 }}
          className="relative px-8"
        >
           <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(var(--primary),0.5)]">
              <span className="text-5xl font-black text-white">VS</span>
           </div>
           {/* Animated Rings */}
           <motion.div 
             animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
             transition={{ duration: 2, repeat: Infinity }}
             className="absolute inset-0 border-4 border-primary rounded-full"
           />
        </motion.div>

        {/* Away Team */}
        <motion.div 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="flex-1 flex flex-col items-center gap-8"
        >
          <div className="relative group">
             <div className="absolute -inset-8 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
             <div className="w-80 h-80 bg-white rounded-[4rem] p-12 shadow-[0_0_80px_rgba(0,0,0,0.5)] border-[10px] border-white/5 relative overflow-hidden flex items-center justify-center">
                <SafeImage src={awayTeam?.logo} alt="" className="w-full h-full object-contain" />
             </div>
          </div>
          <motion.h3 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-display font-black text-white uppercase tracking-tight text-center"
          >
            {awayTeam?.name}
          </motion.h3>
        </motion.div>
      </div>

      {/* Footer Info */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-20 flex flex-col items-center gap-2"
      >
         <div className="text-white/40 font-black uppercase tracking-[0.8em] text-xs">
            {(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()} Season
         </div>
         <div className="h-px w-64 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </motion.div>
    </div>
  );
}
