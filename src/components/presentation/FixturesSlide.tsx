import { motion, AnimatePresence } from "framer-motion";
import { useTournamentStore } from "@/store/tournamentStore";
import { useAuctionStore } from "@/store/auctionStore";
import { SafeImage } from "@/components/SafeImage";

export default function FixturesSlide() {
  const { fixtures } = useTournamentStore();
  const { teams } = useAuctionStore();

  const getTeamById = (id: string) => teams.find((t) => t.id === id);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.3 
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    },
  };

  const poolAFixtures = fixtures.filter(f => f.pool === 'A');
  const poolBFixtures = fixtures.filter(f => f.pool === 'B');

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full h-full flex flex-col items-center justify-center p-12 bg-[#050505] overflow-hidden"
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-16"
      >
        <h1 className="text-6xl font-display font-black tracking-tighter text-white">
          MATCH <span className="text-primary">SCHEDULE</span>
        </h1>
        <div className="h-1 w-24 bg-primary mx-auto mt-4 rounded-full" />
      </motion.div>

      <div className="grid grid-cols-2 gap-16 w-full max-w-7xl">
        {/* Pool A */}
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-primary/20 pb-4">
             <h2 className="text-3xl font-display font-black text-primary tracking-widest uppercase">POOL A</h2>
             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{poolAFixtures.length} Matches</span>
          </div>
          <div className="grid gap-4 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {poolAFixtures.map((fixture, idx) => (
                <FixtureCard 
                  key={fixture.id} 
                  fixture={fixture} 
                  homeTeam={getTeamById(fixture.homeTeamId)}
                  awayTeam={getTeamById(fixture.awayTeamId)}
                  variants={itemVariants}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Pool B */}
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-primary/20 pb-4">
             <h2 className="text-3xl font-display font-black text-primary tracking-widest uppercase">POOL B</h2>
             <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{poolBFixtures.length} Matches</span>
          </div>
          <div className="grid gap-4 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {poolBFixtures.map((fixture, idx) => (
                <FixtureCard 
                  key={fixture.id} 
                  fixture={fixture} 
                  homeTeam={getTeamById(fixture.homeTeamId)}
                  awayTeam={getTeamById(fixture.awayTeamId)}
                  variants={itemVariants}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-20">
        <span>{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span>Live Presentation</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(var(--primary), 0.3);
          border-radius: 10px;
        }
      `}} />
    </motion.div>
  );
}

function FixtureCard({ fixture, homeTeam, awayTeam, variants }: any) {
  if (!homeTeam || !awayTeam) return null;

  return (
    <motion.div
      variants={variants}
      className="group relative overflow-hidden flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl transition-all hover:bg-white/10 hover:border-white/10"
    >
      <div className="flex items-center gap-4 flex-1">
        <div className="w-12 h-12 bg-black/40 rounded-xl p-2 border border-white/5 flex items-center justify-center">
           <SafeImage src={homeTeam.logo} alt="" className="w-full h-full object-contain" />
        </div>
        <span className="text-sm font-black uppercase tracking-tight text-white/90 truncate max-w-[120px]">
          {homeTeam.name}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1 mx-4 shrink-0 px-6 py-2 bg-black/40 rounded-xl border border-white/5">
        {fixture.status === 'completed' ? (
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black text-primary">{fixture.homeScore}</span>
            <span className="text-[10px] font-black opacity-20 uppercase tracking-tighter">VS</span>
            <span className="text-2xl font-black text-primary">{fixture.awayScore}</span>
          </div>
        ) : (
          <>
            <span className="text-[10px] font-black text-primary uppercase">VS</span>
            {(fixture.time || fixture.venue) && (
              <div className="flex flex-col items-center gap-0.5 mt-1 border-t border-white/5 pt-1">
                {fixture.time && <span className="text-[8px] font-bold text-white/40 uppercase tracking-tight">{fixture.time}</span>}
                {fixture.venue && <span className="text-[8px] font-bold text-white/40 uppercase tracking-tight">{fixture.venue}</span>}
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex items-center gap-4 flex-1 justify-end">
        <span className="text-sm font-black uppercase tracking-tight text-white/90 truncate max-w-[120px]">
          {awayTeam.name}
        </span>
        <div className="w-12 h-12 bg-black/40 rounded-xl p-2 border border-white/5 flex items-center justify-center">
           <SafeImage src={awayTeam.logo} alt="" className="w-full h-full object-contain" />
        </div>
      </div>
      
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}
