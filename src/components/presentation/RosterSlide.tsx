import { motion } from "framer-motion";
import { SafeImage } from "../SafeImage";
import { useAuctionStore } from "@/store/auctionStore";

interface Props {
  teamId: string;
}

export default function RosterSlide({ teamId }: Props) {
  const { teams, players } = useAuctionStore();
  const team = teams.find((t) => t.id === teamId);
  const teamPlayers = players.filter((p) => p.soldTo === teamId);

  if (!team) return null;

  const spent = team.purse - team.remainingPurse;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-5xl px-8"
    >
      <div className="text-center mb-10">
        <div className="w-32 h-32 rounded-3xl mx-auto mb-6 bg-muted/30 border border-white/10 flex items-center justify-center overflow-hidden">
          <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
        </div>
        <h1 className="text-5xl font-display font-bold">{team.name}</h1>
        <p className="text-muted-foreground mt-2">
          {teamPlayers.length} players · ₹{spent} spent · ₹{team.remainingPurse} purse remaining
        </p>
      </div>

      {/* Player Container with Scrolling support */}
      <div className="flex-1 w-full overflow-y-auto custom-scrollbar px-4 pb-12">
        {teamPlayers.length === 0 ? (
          <p className="text-center text-2xl text-muted-foreground mt-20">No players acquired yet</p>
        ) : (
          <div className="flex flex-wrap gap-6 justify-center items-start">
            {teamPlayers.map((player, i) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="w-48 group"
              >
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden glass border border-white/10 group-hover:border-primary/30 transition-all duration-300 shadow-xl mb-3">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                  <SafeImage
                    src={player.image}
                    alt={player.name}
                    className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 left-0 right-0 z-20 text-center">
                     <span className="text-[10px] font-black bg-primary text-black px-2 py-0.5 rounded shadow-lg uppercase tracking-widest">{player.role}</span>
                  </div>
                </div>
                
                <div className="text-center px-1">
                  <div className="flex flex-col items-center">
                    <h3 className="font-display font-black text-sm text-white uppercase tracking-tight truncate w-full mb-0.5">{player.name}</h3>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-black text-muted-foreground uppercase opacity-50 tracking-widest">{player.playerId}</span>
                       <div className="w-1 h-1 rounded-full bg-primary/30" />
                       <span className="text-xs font-black text-primary">₹{player.soldPrice}L</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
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
