import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

export default function ResultsPage() {
  const { players, teams } = useAuctionStore();
  const sold = players.filter((p) => p.status === "sold");

  const sortedTeams = [...teams].sort((a, b) => b.players.length - a.players.length);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Auction Results</h1>
        <p className="text-muted-foreground mt-1">{sold.length} players sold across {teams.length} teams</p>
      </div>

      {/* Leaderboard */}
      <div className="mb-8">
        <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2">
          <Trophy size={20} className="text-primary" /> Team Leaderboard
        </h2>
        <div className="space-y-3">
          {sortedTeams.map((t, i) => {
            const teamPlayers = players.filter((p) => p.soldTo === t.id);
            const spent = t.purse - t.remainingPurse;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl p-5 flex items-center gap-4"
              >
                <span className="text-2xl font-display font-bold text-muted-foreground w-8">#{i + 1}</span>
                <span className="text-3xl">{t.logo}</span>
                <div className="flex-1">
                  <h3 className="font-display font-semibold">{t.name}</h3>
                  <p className="text-xs text-muted-foreground">{teamPlayers.length} players · ₹{spent}L spent</p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-primary text-xl">₹{t.remainingPurse}L</p>
                  <p className="text-xs text-muted-foreground">remaining</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* All Sales */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">All Sales</h2>
        {sold.length === 0 ? (
          <p className="text-muted-foreground">No sales yet.</p>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left p-4">ID</th>
                  <th className="text-left p-4">Player</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Base</th>
                  <th className="text-left p-4">Sold For</th>
                  <th className="text-left p-4">Team</th>
                </tr>
              </thead>
              <tbody>
                {sold.map((p) => {
                  const team = teams.find((t) => t.id === p.soldTo);
                  return (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="p-4">
                        <span className="text-[10px] font-black bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                          {p.playerId}
                        </span>
                      </td>
                      <td className="p-4 font-medium">{p.name}</td>
                      <td className="p-4 text-muted-foreground">{p.role}</td>
                      <td className="p-4 text-muted-foreground">₹{p.basePrice}L</td>
                      <td className="p-4 font-display font-bold text-primary">₹{p.soldPrice}L</td>
                      <td className="p-4 text-muted-foreground">
                        <span className="flex items-center gap-2">
                          <span className="text-lg">{team?.logo}</span>
                          {team?.name}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
