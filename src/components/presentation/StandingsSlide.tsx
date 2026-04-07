import { motion, AnimatePresence } from "framer-motion";
import { useTournamentStore } from "@/store/tournamentStore";
import { useAuctionStore } from "@/store/auctionStore";
import { SafeImage } from "@/components/SafeImage";

export default function StandingsSlide() {
  const { standings, pools } = useTournamentStore();
  const { teams } = useAuctionStore();

  const getTeamById = (id: string) => teams.find((t) => t.id === id);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const poolAStandings = pools?.poolA.map(id => standings[id] || { 
    teamId: id, played: 0, won: 0, lost: 0, drawn: 0, points: 0, gd: 0 
  }).sort((a, b) => b.points - a.points || b.gd - a.gd);

  const poolBStandings = pools?.poolB.map(id => standings[id] || { 
    teamId: id, played: 0, won: 0, lost: 0, drawn: 0, points: 0, gd: 0 
  }).sort((a, b) => b.points - a.points || b.gd - a.gd);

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
        className="text-center mb-12"
      >
        <h1 className="text-6xl font-display font-black tracking-tighter text-white">
          POINTS <span className="text-primary">TABLE</span>
        </h1>
        <div className="h-1 w-24 bg-primary mx-auto mt-4 rounded-full" />
      </motion.div>

      <div className="grid grid-cols-2 gap-12 w-full max-w-7xl">
        <StandingTable title="POOL A" teamStandings={poolAStandings || []} getTeamById={getTeamById} />
        <StandingTable title="POOL B" teamStandings={poolBStandings || []} getTeamById={getTeamById} />
      </div>
      <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-20">
        <span>{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span>Live Presentation</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
      </div>
    </motion.div>
  );
}

function StandingTable({ title, teamStandings, getTeamById }: any) {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-display font-black text-primary tracking-widest uppercase border-b border-primary/20 pb-4">{title}</h2>
      <div className="bg-white/5 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <th className="px-6 py-4">Team</th>
              <th className="px-4 py-4 text-center">P</th>
              <th className="px-4 py-4 text-center text-green-500">W</th>
              <th className="px-4 py-4 text-center text-red-500">L</th>
              <th className="px-4 py-4 text-center">PTS</th>
              <th className="px-6 py-4 text-right">GD</th>
            </tr>
          </thead>
          <tbody>
            {teamStandings.map((s: any, idx: number) => {
              const team = getTeamById(s.teamId);
              return (
                <motion.tr 
                  key={s.teamId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`border-t border-white/5 ${idx === 0 ? 'bg-primary/5' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-black/40 rounded p-1 border border-white/10 shrink-0">
                        <SafeImage src={team?.logo} alt="" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-tight text-white/90 truncate max-w-[120px]">
                        {team?.name || 'Unknown'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center text-xs font-medium">{s.played}</td>
                  <td className="px-4 py-4 text-center text-xs font-bold text-green-500/80">{s.won}</td>
                  <td className="px-4 py-4 text-center text-xs font-bold text-red-500/80">{s.lost}</td>
                  <td className="px-4 py-4 text-center">
                    <span className="bg-primary/20 text-primary text-[10px] font-black px-2 py-1 rounded border border-primary/30">
                      {s.points}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-xs font-medium text-muted-foreground">{s.gd > 0 ? `+${s.gd}` : s.gd}</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
