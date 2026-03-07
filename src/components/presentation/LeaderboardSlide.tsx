import { motion } from "framer-motion";
import { useAuctionStore } from "@/store/auctionStore";

export default function LeaderboardSlide() {
  const { teams, players } = useAuctionStore();

  const sorted = [...teams].sort((a, b) => {
    const aCount = players.filter((p) => p.soldTo === a.id).length;
    const bCount = players.filter((p) => p.soldTo === b.id).length;
    return bCount - aCount || a.remainingPurse - b.remainingPurse;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-4xl px-8"
    >
      <h1 className="text-5xl font-display font-bold text-center mb-10">
        <span className="text-primary">TEAM</span> LEADERBOARD
      </h1>
      <div className="space-y-4">
        {sorted.map((team, i) => {
          const teamPlayers = players.filter((p) => p.soldTo === team.id);
          const spent = team.purse - team.remainingPurse;
          return (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
              className="glass rounded-2xl p-6 flex items-center gap-6"
            >
              <span className="text-3xl font-display font-bold text-muted-foreground w-10">
                #{i + 1}
              </span>
              <span className="text-4xl">{team.logo}</span>
              <div className="flex-1">
                <h2 className="text-2xl font-display font-bold">{team.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {teamPlayers.length} players · ₹{spent}L spent · ₹{team.remainingPurse}L remaining
                </p>
              </div>
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-display font-bold"
                style={{ background: `hsl(${team.color} / 0.2)`, color: `hsl(${team.color})` }}
              >
                {teamPlayers.length}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
