import { useAuctionStore } from "@/store/auctionStore";
import { Users, Shield, DollarSign, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { players, teams, auction } = useAuctionStore();
  const sold = players.filter((p) => p.status === "sold");
  const totalSpent = sold.reduce((s, p) => s + (p.soldPrice || 0), 0);

  const stats = [
    { label: "Total Players", value: players.length, icon: Users, color: "text-primary" },
    { label: "Sold", value: sold.length, icon: TrendingUp, color: "text-success" },
    { label: "Teams", value: teams.length, icon: Shield, color: "text-blue-400" },
    { label: "Total Spent", value: `₹${totalSpent}L`, icon: DollarSign, color: "text-primary" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Auction overview and statistics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <s.icon className={`${s.color}`} size={22} />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="text-3xl font-display font-bold">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold mb-4">Recent Sales</h2>
          {sold.length === 0 ? (
            <p className="text-muted-foreground text-sm">No players sold yet. Start the auction!</p>
          ) : (
            <div className="space-y-3">
              {sold.slice(-5).reverse().map((p) => {
                const team = teams.find((t) => t.id === p.soldTo);
                return (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{team?.name}</p>
                    </div>
                    <span className="text-primary font-display font-bold">₹{p.soldPrice}L</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold mb-4">Team Purses</h2>
          <div className="space-y-4">
            {teams.map((t) => {
              const pct = (t.remainingPurse / t.purse) * 100;
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>
                      {t.logo} {t.name}
                    </span>
                    <span className="text-muted-foreground">₹{t.remainingPurse}L / ₹{t.purse}L</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full gradient-gold rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
