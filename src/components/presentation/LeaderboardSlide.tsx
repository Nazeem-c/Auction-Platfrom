import { motion } from "framer-motion";
import { useAuctionStore } from "@/store/auctionStore";
import { SafeImage } from "../SafeImage";

export default function LeaderboardSlide() {
  const { teams, players } = useAuctionStore();

  const sorted = [...teams].sort((a, b) => {
    const aCount = players.filter((p) => p.soldTo === a.id).length;
    const bCount = players.filter((p) => p.soldTo === b.id).length;
    return bCount - aCount || b.remainingPurse - a.remainingPurse; // Tiebreak: more purse = lower rank? Or vice versa? Usually more purse left is "better" if count is same, but higher spending might be seen as more aggressive. Let's stick to purse descending for count tiebreak.
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full h-full flex flex-col items-center justify-center max-w-7xl px-8 md:px-16"
    >
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 relative"
      >
        <span className="text-primary text-[10px] font-display font-bold tracking-[0.5em] uppercase mb-2 block opacity-60">{(useAuctionStore.getState().settings.tournamentName || "MSL 2026").toUpperCase()} LIVE</span>
        <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight text-white/90 uppercase">
          BLANCE<span className="text-primary">SHEET</span>
        </h1>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-40 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
      </motion.div>

      <div className="w-full glass rounded-[2.5rem] overflow-hidden border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr className="bg-white/5 border-b border-white/10">
              <th className="px-6 py-4 text-left text-[10px] font-display font-black tracking-[0.3em] uppercase text-primary/40">Team Franchise</th>
              <th className="w-32 px-6 py-4 text-center text-[10px] font-display font-black tracking-[0.3em] uppercase text-primary/40">Players</th>
              <th className="w-40 px-6 py-4 text-right text-[10px] font-display font-black tracking-[0.3em] uppercase text-primary/40">Spent (₹L)</th>
              <th className="w-44 px-6 py-4 text-right text-[10px] font-display font-black tracking-[0.3em] uppercase text-primary/40">Remaining (₹L)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sorted.map((team, i) => {
              const teamPlayers = players.filter((p) => p.soldTo === team.id);
              const spent = team.purse - team.remainingPurse;
              
              return (
                <motion.tr
                  key={team.id}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 + 0.2 }}
                  className="hover:bg-white/[0.03] transition-colors group"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-2xl md:text-3xl shadow-lg border border-white/10 group-hover:scale-105 transition-transform duration-500"
                        style={{ 
                          background: `linear-gradient(135deg, hsl(${team.color} / 0.1), hsl(${team.color} / 0.05))`,
                          boxShadow: `0 4px 16px hsl(${team.color} / 0.15)` 
                        }}
                      >
                        <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain p-1.5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl md:text-2xl font-display font-black text-white uppercase tracking-tighter transition-colors group-hover:text-primary leading-tight">
                          {team.name}
                        </span>
                        <span className="text-[9px] text-white/30 font-bold tracking-[0.2em] uppercase">{useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"} Challenger</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-xl bg-white/5 border border-white/10 text-lg md:text-xl font-display font-black text-white/80 group-hover:border-primary/50 transition-colors">
                      {teamPlayers.length}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className="text-xl md:text-2xl font-display font-medium text-white/50 tabular-nums">
                      {spent}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className="text-2xl md:text-3xl font-display font-black text-primary drop-shadow-[0_0_12px_rgba(234,179,8,0.2)] tabular-nums">
                      {team.remainingPurse}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Aesthetic Footer Info */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-8 flex items-center gap-8 text-white/20 font-display font-bold text-[9px] tracking-[0.3em] uppercase"
      >
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Live Standings
        </div>
        <div className="w-px h-4 bg-white/10" />
        <div>{useAuctionStore.getState().settings?.tournamentName || "Mahi Super League"} Auction</div>
        <div className="w-px h-4 bg-white/10" />
        <div>Total Players: {players.filter(p => p.status === 'sold').length} / {players.length}</div>
      </motion.div>
    </motion.div>
  );
}

