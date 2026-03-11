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

      {teamPlayers.length === 0 ? (
        <p className="text-center text-2xl text-muted-foreground">No players acquired yet</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {teamPlayers.map((player, i) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-xl overflow-hidden"
            >
              <div className="h-32 overflow-hidden">
                <SafeImage
                  src={player.image}
                  alt={player.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="font-display font-bold text-sm truncate">{player.name}</h3>
                  <span className="text-[8px] font-black bg-primary/20 text-primary px-1 rounded border border-primary/30 shrink-0">{player.playerId}</span>
                </div>
                <p className="text-xs text-muted-foreground">{player.role}</p>
                <p className="text-xs font-semibold text-primary mt-1">₹{player.soldPrice}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
