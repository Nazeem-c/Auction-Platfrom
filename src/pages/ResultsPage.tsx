import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";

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

      {/* Leaderboard Table */}
      <div className="mb-12">
        <h2 className="text-xl font-display font-black mb-6 flex items-center gap-2 uppercase tracking-tight">
          <Trophy size={20} className="text-gold" /> Team Standings
        </h2>
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="text-left p-4 pl-6 w-16">Rank</th>
                <th className="text-left p-4">Team</th>
                <th className="text-center p-4">Squad</th>
                <th className="text-right p-4">Spent</th>
                <th className="text-right p-4 pr-6">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {sortedTeams.map((t, i) => {
                const teamPlayers = players.filter((p) => p.soldTo === t.id);
                const spent = t.purse - t.remainingPurse;
                return (
                  <motion.tr
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-border last:border-0 hover:bg-muted/10 transition-colors"
                  >
                    <td className="p-4 pl-6 font-display font-black text-xl text-muted-foreground/40">
                      #{i + 1}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted/50 border border-border flex items-center justify-center p-1 overflow-hidden shrink-0">
                          <SafeImage src={t.logo} alt={t.name} className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <p className="font-display font-black text-base leading-none mb-1">{t.name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{t.managerName || 'Official Franchise'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-primary/10 text-primary font-black px-2 py-1 rounded text-xs border border-primary/20">
                        {teamPlayers.length}
                      </span>
                    </td>
                    <td className="p-4 text-right font-display font-bold text-slate-400">
                      ₹{spent}L
                    </td>
                    <td className="p-4 text-right pr-6">
                      <p className="font-display font-black text-primary text-xl leading-none">₹{t.remainingPurse}L</p>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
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
                      <td className="p-4 text-muted-foreground">₹{p.basePrice}</td>
                      <td className="p-4 font-display font-bold text-primary">₹{p.soldPrice}</td>
                      <td className="p-4 text-muted-foreground">
                        <span className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded bg-muted/50 flex items-center justify-center p-1 overflow-hidden shrink-0">
                            <SafeImage src={team?.logo} alt={team?.name} className="w-full h-full object-contain" />
                          </div>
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
