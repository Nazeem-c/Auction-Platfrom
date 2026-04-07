import { motion, AnimatePresence } from "framer-motion";
import { useAuctionStore } from "@/store/auctionStore";
import { SafeImage } from "@/components/SafeImage";
import { useEffect, useState, useMemo } from "react";

interface PoolGenerationSlideProps {
  poolData: {
    unassigned: string[];
    poolA: string[];
    poolB: string[];
    isSpinning: boolean;
    spinningTeamId: string | null;
    targetPool: 'A' | 'B' | null;
  };
}

export default function PoolGenerationSlide({ poolData }: PoolGenerationSlideProps) {
  const { teams } = useAuctionStore();
  const [rotation, setRotation] = useState(0);
  const [showHighlight, setShowHighlight] = useState(false);
  const [highlightedTeamId, setHighlightedTeamId] = useState<string | null>(null);

  const getTeamById = (id: string) => teams.find((t) => t.id === id);

  const availableTeams = useMemo(() => {
    const assigned = new Set([...poolData.poolA, ...poolData.poolB]);
    return teams.filter(t => !assigned.has(t.id));
  }, [teams, poolData.poolA, poolData.poolB]);

  useEffect(() => {
    if (poolData.isSpinning && poolData.spinningTeamId) {
      setShowHighlight(false);
      setHighlightedTeamId(null);
      
      const teamIndex = availableTeams.findIndex(t => t.id === poolData.spinningTeamId);
      if (teamIndex !== -1) {
        const segmentAngle = 360 / availableTeams.length;
        const targetAngle = 360 - (teamIndex * segmentAngle);
        const totalRotation = rotation + (360 * 5) + (targetAngle - (rotation % 360));
        setRotation(totalRotation);
      }
    } else if (!poolData.isSpinning && poolData.spinningTeamId) {
      // Spinning finished, show highlight
      setHighlightedTeamId(poolData.spinningTeamId);
      setShowHighlight(true);
      
      // Auto-hide highlight after 3 seconds
      const timer = setTimeout(() => {
        setShowHighlight(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [poolData.isSpinning, poolData.spinningTeamId, availableTeams]);

  const hTeam = highlightedTeamId ? getTeamById(highlightedTeamId) : null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#050505] p-12 overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(var(--primary),0.05)_0%,transparent_70%)] pointer-events-none" />

      {/* Background patterns */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-12 relative z-10"
      >
        <h1 className="text-6xl font-display font-black tracking-tighter text-white uppercase">
          POOL <span className="text-primary">REVEAL</span>
        </h1>
        <div className="h-1 w-24 bg-primary mx-auto mt-4 rounded-full" />
      </motion.div>

      <div className="flex gap-20 items-center justify-center w-full max-w-7xl relative z-10">
        {/* Pool A */}
        <PoolColumn 
          title="POOL A" 
          teams={poolData.poolA.map(id => getTeamById(id)).filter(Boolean) as any} 
          isTarget={poolData.targetPool === 'A' && !poolData.isSpinning && !showHighlight}
        />

        {/* Spinner Section */}
        <div className="relative flex flex-col items-center justify-center scale-90 xxl:scale-100">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-6 w-10 h-10 bg-primary z-50 clip-path-pointer shadow-[0_0_30px_rgba(var(--primary),0.8)] border-b-4 border-black/30" />
          
          <div className="relative w-[540px] h-[540px] rounded-full border-[14px] border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.8)] bg-[#080808] overflow-hidden ring-[6px] ring-primary/20">
            <motion.div
              animate={{ rotate: rotation }}
              transition={{ 
                duration: poolData.isSpinning ? 4 : 0, 
                ease: [0.25, 1, 0.5, 1] 
              }}
              className="w-full h-full relative"
            >
              {availableTeams.length > 0 ? (
                availableTeams.map((team, idx) => {
                  const angle = 360 / availableTeams.length;
                  const currentRotation = idx * angle;
                  return (
                    <div
                      key={team.id}
                      className="absolute top-0 left-0 w-full h-full origin-center"
                      style={{ 
                        transform: `rotate(${currentRotation}deg)`,
                        clipPath: availableTeams.length > 1 ? `polygon(50% 50%, ${50 - 50 * Math.tan((angle * Math.PI) / 360)}% 0%, ${50 + 50 * Math.tan((angle * Math.PI) / 360)}% 0%)` : 'none'
                      }}
                    >
                      <div 
                        className={`w-full h-full flex flex-col items-center pt-16 border-r border-white/5 transition-colors ${
                          idx % 2 === 0 
                            ? 'bg-gradient-to-b from-white/[0.08] to-transparent' 
                            : 'bg-gradient-to-b from-white/[0.04] to-transparent'
                        }`}
                      >
                         <div 
                          className="w-24 h-24 bg-white rounded-full border border-white/10 shadow-2xl mb-6 flex items-center justify-center transition-transform hover:scale-110 overflow-hidden"
                          style={{ transform: `rotate(${-currentRotation}deg)` }}
                         >
                            <SafeImage src={team.logo} alt="" className="w-full h-full object-contain" />
                         </div>
                        <span className="text-sm font-white uppercase tracking-[0.4em] text-white/90 vertical-text pb-10 font-display drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                           {team.name}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full flex items-center justify-center text-primary/10 font-black text-3xl uppercase tracking-tighter rotate-[-rotation]">
                   Generation Complete
                </div>
              )}
            </motion.div>
            
            {/* Center Cap */}
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-32 h-32 rounded-full bg-[#0a0a0a] border-[8px] border-white/5 flex items-center justify-center shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] relative">
                  <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse blur-xl" />
                  <img src="/Logo-dark.svg" className="w-16 h-16 object-contain relative z-10 opacity-80" alt="MSL" />
               </div>
            </div>
          </div>

          <AnimatePresence>
            {!poolData.isSpinning && !poolData.spinningTeamId && availableTeams.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-10 text-primary font-black uppercase tracking-[0.4em] text-xs flex items-center gap-4 bg-primary/10 px-6 py-2 rounded-full border border-primary/20"
              >
                 <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                 Ready for Reveal
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pool B */}
        <PoolColumn 
          title="POOL B" 
          teams={poolData.poolB.map(id => getTeamById(id)).filter(Boolean) as any} 
          isTarget={poolData.targetPool === 'B' && !poolData.isSpinning && !showHighlight}
        />
      </div>

      {/* Winner Spotlight Overlay - Cinematic Reveal */}
      <AnimatePresence>
        {showHighlight && hTeam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-[100px]"
          >
             {/* Dynamic Background Effects */}
             <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div 
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 0.3, scale: 2 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-primary rounded-full blur-[200px]"
                />
                <motion.div 
                   animate={{ rotate: 360 }}
                   transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                   className="absolute inset-0 opacity-[0.03] bg-[conic-gradient(from_0deg,transparent_0%,rgba(255,255,255,0.5)_50%,transparent_100%)]"
                />
             </div>

             <motion.div
               initial={{ scale: 0.2, opacity: 0, rotate: -15 }}
               animate={{ scale: 1, opacity: 1, rotate: 0 }}
               exit={{ scale: 2, opacity: 0, filter: "blur(20px)" }}
               transition={{ type: "spring", stiffness: 100, damping: 15 }}
               className="relative flex flex-col items-center"
             >
                <div className="text-primary font-black uppercase tracking-[1em] text-2xl mb-16 animate-pulse scale-110">
                   TEAM SELECTED
                </div>

                <div className="relative group">
                   {/* Massive Outer Glow */}
                   <div className="absolute -inset-10 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
                   
                   <div className="w-[600px] h-[600px] bg-white rounded-full p-20 shadow-[0_0_150px_rgba(var(--primary),0.8)] border-[12px] border-primary relative overflow-hidden flex flex-col items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-primary/10" />
                      
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1.1, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="w-full aspect-square bg-white rounded-full overflow-hidden flex items-center justify-center mb-10 relative z-10"
                      >
                         <SafeImage src={hTeam.logo} alt="" className="w-full h-full object-contain scale-150" />
                      </motion.div>
                      
                      <motion.div
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-center relative z-10"
                      >
                         <h3 className="text-4xl font-display font-medium text-black/40 uppercase tracking-[-0.05em] mb-1">
                            {hTeam.name}
                         </h3>
                         <p className="text-6xl font-display font-black tracking-tight text-black uppercase leading-[0.9] text-balance">
                            IS GOING TO <br/>
                            <span className="text-primary text-7xl mt-2 block tracking-tighter">
                               {poolData.targetPool === 'A' ? 'POOL A' : 'POOL B'}
                            </span>
                         </p>
                      </motion.div>
                   </div>
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="mt-16 flex items-center gap-6"
                >
                   <div className="h-px w-24 bg-gradient-to-r from-transparent to-white/20" />
                   <div className="text-white font-black uppercase tracking-[0.6em] text-xl">
                      MSL <span className="text-primary">2026</span>
                   </div>
                   <div className="h-px w-24 bg-gradient-to-l from-transparent to-white/20" />
                </motion.div>
             </motion.div>
          </motion.div>
        )}

        {/* Global Completion Overlay */}
        {poolData.poolA.length + poolData.poolB.length === 8 && !showHighlight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-[110] flex flex-col items-center justify-center pointer-events-none"
          >
             <motion.div
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-primary/90 backdrop-blur-3xl px-16 py-8 rounded-[3rem] border-4 border-white/20 shadow-[0_0_100px_rgba(var(--primary),0.5)] flex flex-col items-center"
             >
                <h2 className="text-6xl font-display font-black text-white uppercase tracking-tighter mb-2">
                   POOLING <span className="text-black/40">COMPLETE</span>
                </h2>
                <div className="flex items-center gap-4">
                   <div className="h-px w-12 bg-white/20" />
                   <span className="text-xs font-black text-white/60 uppercase tracking-[0.5em]">Tournament Pools Finalized</span>
                   <div className="h-px w-12 bg-white/20" />
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-[120]">
        <span>{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span>Live Presentation</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .clip-path-pointer {
          clip-path: polygon(0% 0%, 100% 0%, 50% 100%);
        }
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
          font-family: inherit;
        }
      `}} />
    </div>
  );
}

function PoolColumn({ title, teams, isTarget }: { title: string, teams: any[], isTarget?: boolean }) {
  return (
    <div className={`flex flex-col gap-6 w-80 transition-all duration-500 ${isTarget ? 'scale-110' : ''}`}>
      <div className={`px-8 py-8 bg-white/5 backdrop-blur-xl border rounded-[3rem] flex items-center justify-between overflow-hidden transition-all duration-500 ${isTarget ? 'border-primary shadow-[0_0_60px_rgba(var(--primary),0.3)] bg-primary/10' : 'border-white/5'}`}>
        <h2 className={`text-2xl font-display font-black tracking-widest uppercase transition-colors ${isTarget ? 'text-primary' : 'text-white'}`}>
          {title}
        </h2>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-black text-muted-foreground uppercase opacity-40 leading-none">{teams.length}/4</span>
          <div className="flex gap-1 mt-1">
             {[1,2,3,4].map(idx => (
               <div key={idx} className={`h-1 w-2 rounded-full ${idx <= teams.length ? 'bg-primary' : 'bg-white/10'}`} />
             ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 min-h-[380px]">
        <AnimatePresence mode="popLayout">
          {teams.map((team, idx) => (
            <motion.div
              key={team.id}
              initial={{ scale: 0.8, opacity: 0, x: title === 'POOL A' ? 80 : -80 }}
              animate={{ scale: 1, opacity: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 15 }}
              className="flex items-center gap-5 p-5 bg-white/5 border border-white/5 rounded-[2rem] group hover:bg-white/10 transition-all"
            >
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shrink-0 border border-white/10 overflow-hidden">
                <SafeImage src={team.logo} alt="" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black uppercase tracking-tight text-white/95 group-hover:text-primary transition-colors">
                  {team.name}
                </span>
                <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-40">
                  {team.managerName}
                </span>
              </div>
            </motion.div>
          ))}
          {Array.from({ length: 4 - teams.length }).map((_, i) => (
            <div key={`empty-${i}`} className="h-[94px] border-2 border-dashed border-white/5 rounded-[2rem] flex items-center justify-center opacity-10">
               <span className="text-[10px] font-black uppercase tracking-[0.4em]">Slot {teams.length + i + 1}</span>
            </div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
