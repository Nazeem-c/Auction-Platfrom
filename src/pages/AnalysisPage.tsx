import { useAuctionStore } from "@/store/auctionStore";
import { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  Users, 
  History, 
  Layers, 
  PieChart as PieChartIcon, 
  Target,
  ArrowUpRight,
  Zap,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from "recharts";
import { SafeImage } from "@/components/SafeImage";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AnalysisPage() {
  const { players, teams, saleHistory } = useAuctionStore();
  const [isLoading, setIsLoading] = useState(true);

  const fetchLatestData = async () => {
    try {
      const [players, teams, auctionState, saleHistory, settings] = await Promise.all([
        api.getPlayers(),
        api.getTeams(),
        api.getAuctionState(),
        api.getSaleHistory(),
        api.getSettings(),
      ]);
      
      const auction = {
        currentRound: 1,
        roundHistory: [],
        ...auctionState,
      };
      if (!auction.roundHistory) auction.roundHistory = [];
      
      useAuctionStore.setState({ players, teams, auction, saleHistory, settings });
    } catch (error) {
      console.error("Failed to refetch analysis data:", error);
      toast.error("Failed to load latest auction data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestData();
  }, []);

  const soldPlayers = useMemo(() => players.filter(p => p.status === "sold"), [players]);
  
  const stats = useMemo(() => {
    const totalSpent = soldPlayers.reduce((acc, p) => acc + (p.soldPrice || 0), 0);
    const avgPrice = soldPlayers.length > 0 ? totalSpent / soldPlayers.length : 0;
    const totalBids = saleHistory.reduce((acc, sale) => acc + (sale.bidHistory?.length || 0), 0);
    
    // Find most contested player (most bids)
    let mostContestedPlayer = null;
    let maxBids = 0;
    
    saleHistory.forEach(sale => {
      if ((sale.bidHistory?.length || 0) > maxBids) {
        maxBids = sale.bidHistory.length;
        mostContestedPlayer = players.find(p => p.id === sale.playerId);
      }
    });

    return {
      totalSpent,
      avgPrice,
      totalBids,
      mostContestedPlayer,
      contestedBids: maxBids
    };
  }, [soldPlayers, saleHistory, players]);

  const roundsData = useMemo(() => {
    const rounds: Record<number, { round: number, count: number, spent: number }> = {};
    
    saleHistory.forEach(sale => {
      const r = sale.round || 1;
      if (!rounds[r]) rounds[r] = { round: r, count: 0, spent: 0 };
      rounds[r].count += 1;
      rounds[r].spent += sale.amount;
    });
    
    return Object.values(rounds).sort((a, b) => a.round - b.round);
  }, [saleHistory]);

  const teamSpendingData = useMemo(() => {
    return teams.map(t => ({
      name: t.name,
      spent: t.purse - t.remainingPurse,
      playersCount: t.players.length,
      color: `hsl(${t.color || '210 90% 55%'})`
    })).sort((a, b) => b.spent - a.spent);
  }, [teams]);

  const categoryDistribution = useMemo(() => {
    const dist: Record<string, number> = {};
    soldPlayers.forEach(p => {
      dist[p.category] = (dist[p.category] || 0) + 1;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value }));
  }, [soldPlayers]);

  const COLORS = ['#FFD700', '#C0C0C0', '#CD7F32', '#4169E1', '#32CD32'];

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-display font-black uppercase tracking-widest text-sm">Analyzing Database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-display font-black tracking-tight uppercase">
          Auction <span className="text-primary">Analysis</span>
        </h1>
        <p className="text-muted-foreground font-medium">Live insights directly from the auction database</p>
      </header>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Spent" 
          value={`₹${stats.totalSpent}L`} 
          desc="Across all franchises"
          icon={<TrendingUp className="text-primary" size={20} />}
        />
        <StatCard 
          title="Total Bids" 
          value={stats.totalBids.toString()} 
          desc="Bidding intensity"
          icon={<Zap className="text-yellow-500" size={20} />}
        />
        <StatCard 
          title="Average Price" 
          value={`₹${stats.avgPrice.toFixed(1)}L`} 
          desc="Per player sold"
          icon={<Target className="text-blue-500" size={20} />}
        />
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Users className="text-purple-500" size={20} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground opacity-50">Most Contested</span>
            </div>
            {stats.mostContestedPlayer ? (
              <div>
                <h3 className="text-2xl font-display font-black leading-none mb-1">{stats.mostContestedPlayer.name}</h3>
                <p className="text-xs text-muted-foreground">{stats.contestedBids} bids recorded</p>
              </div>
            ) : (
              <p className="text-muted-foreground">--</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Spending Chart */}
        <Card className="lg:col-span-2 border-border/50 bg-card/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieChartIcon size={18} className="text-primary" />
              <CardTitle className="font-display font-black uppercase text-sm tracking-widest">Franchise Spending</CardTitle>
            </div>
            <CardDescription>Budget allocation across all teams</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamSpendingData} layout="vertical" margin={{ left: 40, right: 30 }}>
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  width={100} 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 700 }}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                />
                <Bar dataKey="spent" radius={[0, 4, 4, 0]} barSize={20}>
                  {teamSpendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-primary" />
              <CardTitle className="font-display font-black uppercase text-sm tracking-widest">Market Breakdown</CardTitle>
            </div>
            <CardDescription>Players sold by category</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Round-wise Analysis */}
      <h2 className="text-xl font-display font-black uppercase tracking-widest flex items-center gap-2 pt-4">
        <History size={20} className="text-primary" /> Round-wise Performance
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roundsData.map((round) => (
          <motion.div
            key={round.round}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: round.round * 0.1 }}
          >
            <Card className="border-border/50 bg-card/50 overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="p-4 bg-muted/30 border-b border-border/50 flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-tighter text-muted-foreground">Round</span>
                <span className="text-3xl font-display font-black leading-none">0{round.round}</span>
              </div>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Sales Volume</p>
                    <p className="text-2xl font-display font-bold leading-none">{round.count} <span className="text-xs text-muted-foreground font-sans">Players</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Capital Flow</p>
                    <p className="text-2xl font-display font-bold leading-none text-primary">₹{round.spent}L</p>
                  </div>
                </div>
                
                <div className="space-y-2 pt-4">
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Key Deals</p>
                  <div className="space-y-1.5">
                    {saleHistory
                      .filter(s => (s.round || 1) === round.round)
                      .sort((a, b) => b.amount - a.amount)
                      .slice(0, 3)
                      .map(sale => {
                        const player = players.find(p => p.id === sale.playerId);
                        const team = teams.find(t => t.id === sale.teamId);
                        return (
                          <div key={sale.playerId} className="flex items-center justify-between text-xs p-2 rounded bg-muted/20">
                            <div className="flex items-center gap-2">
                              <SafeImage src={player?.image} className="w-6 h-6 rounded-full object-cover" />
                              <span className="font-bold">{player?.name}</span>
                            </div>
                            <span className="text-primary font-black">₹{sale.amount}L</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Full Sales History */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
          <div>
            <CardTitle className="font-display font-black uppercase text-sm tracking-widest flex items-center gap-2">
              <History size={18} className="text-primary" /> Full Sales History
            </CardTitle>
            <CardDescription>Chronological log of all successful bids</CardDescription>
          </div>
          <div className="flex items-center gap-2 bg-muted/50 px-3 py-1 rounded-full border border-border/50">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{saleHistory.length} Total Sales</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr className="text-left border-b border-border/50">
                  <th className="p-4 font-black uppercase text-[10px] tracking-widest text-muted-foreground">Round</th>
                  <th className="p-4 font-black uppercase text-[10px] tracking-widest text-muted-foreground">Player</th>
                  <th className="p-4 font-black uppercase text-[10px] tracking-widest text-muted-foreground">Team</th>
                  <th className="p-4 font-black uppercase text-[10px] tracking-widest text-muted-foreground">Amount</th>
                  <th className="p-4 font-black uppercase text-[10px] tracking-widest text-muted-foreground text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {[...saleHistory]
                  .sort((a, b) => b.timestamp - a.timestamp)
                  .map((sale) => {
                  const player = players.find(p => p.id === sale.playerId);
                  const team = teams.find(t => t.id === sale.teamId);
                  const saleTime = new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                  
                  return (
                    <tr key={`${sale.playerId}-${sale.timestamp}`} className="hover:bg-muted/10 transition-colors group">
                      <td className="p-4">
                        <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-black border border-primary/20">
                          R0{sale.round || 1}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-border/50 shrink-0">
                            <SafeImage src={player?.image} alt={player?.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-foreground group-hover:text-primary transition-colors">{player?.name || 'Unknown'}</span>
                            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">{player?.playerId || '---'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                           <div className="w-5 h-5 rounded-full overflow-hidden border border-border/50 bg-muted/50 p-0.5">
                            <SafeImage src={team?.logo} alt={team?.name} className="w-full h-full object-contain" />
                          </div>
                          <span className="font-medium">{team?.name || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="font-display font-black text-primary">₹{sale.amount}L</span>
                      </td>
                      <td className="p-4 text-right text-muted-foreground text-xs font-medium font-mono">
                        {saleTime}
                      </td>
                    </tr>
                  );
                })}
                {saleHistory.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-muted-foreground font-medium">
                      No sales recorded yet. Start the auction to see data here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, desc, icon }: { title: string, value: string, desc: string, icon: React.ReactNode }) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden relative">
      <div className="absolute top-0 right-0 p-3 opacity-10">
        <TrendingUp size={60} />
      </div>
      <CardContent className="pt-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-muted rounded-lg border border-border/50">
            {icon}
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground opacity-50">{title}</span>
        </div>
        <h3 className="text-3xl font-display font-black leading-none mb-1">{value}</h3>
        <p className="text-xs text-muted-foreground font-medium">{desc}</p>
      </CardContent>
    </Card>
  );
}
