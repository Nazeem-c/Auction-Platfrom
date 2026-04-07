import { useState, useEffect } from "react";
import { usePresentationStore, SlideType } from "@/store/presentationStore";
import { useAuctionStore } from "@/store/auctionStore";
import { useTournamentStore } from "@/store/tournamentStore";
import { SafeImage } from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { exportPointsTable, exportMatchSchedule } from "@/lib/pdfExport";
import { 
  Trophy, 
  Layout, 
  RotateCcw, 
  Timer, 
  Calendar, 
  MonitorPlay, 
  Download 
} from "lucide-react";

import { toast } from "sonner";

export default function TournamentPage() {
  const { pushSlide, clearSlide } = usePresentationStore();
  const { teams } = useAuctionStore();
  const { 
    pools, 
    updatePools, 
    generateFixtures, 
    fixtures,
    fetchTournamentData,
    loading: tournamentLoading 
  } = useTournamentStore();

  // Interactive Pool State
  const [poolState, setPoolState] = useState<{
    unassigned: string[];
    poolA: string[];
    poolB: string[];
    isSpinning: boolean;
    spinningTeamId: string | null;
    targetPool: 'A' | 'B' | null;
  } | null>(null);

  const [isProcessingSpin, setIsProcessingSpin] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [revealIndex, setRevealIndex] = useState(-1);


  useEffect(() => {
    fetchTournamentData();
  }, [fetchTournamentData]);

  const handlePushFixtureReveal = (index: number) => {
    setRevealIndex(index);
    pushSlide({ 
      type: 'fixture-reveal', 
      revealIndex: index 
    } as any);
  };

  useEffect(() => {
    if (pools && teams.length > 0 && !poolState) {
      // Restore state if any team is assigned or if unassigned is smaller than total (meaning process started)
      const assignedIds = [...pools.poolA, ...pools.poolB];
      if (assignedIds.length > 0 || pools.poolA.length + pools.poolB.length < teams.length) {
        setPoolState({
          unassigned: teams.filter(t => !assignedIds.includes(t.id)).map(t => t.id),
          poolA: pools.poolA,
          poolB: pools.poolB,
          isSpinning: false,
          spinningTeamId: null,
          targetPool: null,
        });
      }
    }
  }, [pools, teams, poolState]);

  const initializePools = async () => {
    if (teams.length < 8) return;
    const initialPoolData = {
      unassigned: teams.map(t => t.id),
      poolA: [],
      poolB: [],
      isSpinning: false,
      spinningTeamId: null,
      targetPool: null,
    };
    setPoolState(initialPoolData);
    pushSlide({
      type: "pool-generation",
      poolData: initialPoolData
    });
  };

  const spinNextTeam = async () => {
    if (!poolState || poolState.unassigned.length === 0 || isProcessingSpin) return;

    setIsProcessingSpin(true);

    const randomTeamIndex = Math.floor(Math.random() * poolState.unassigned.length);
    const teamId = poolState.unassigned[randomTeamIndex];

    // Alternating Logic: If Pool A has more or same as Pool B, add to A (if A not full), otherwise B.
    // Specifically: A, B, A, B, A, B, A, B
    let targetPool: 'A' | 'B';
    if (poolState.poolA.length === poolState.poolB.length) {
      targetPool = 'A';
    } else {
      targetPool = 'B';
    }

    const spinningState = {
      ...poolState,
      isSpinning: true,
      spinningTeamId: teamId,
      targetPool,
    };
    setPoolState(spinningState);
    pushSlide({ type: "pool-generation", poolData: spinningState });

    // Wait for the wheel to spin AND the highlight/showcase phase (4s total)
    await new Promise(resolve => setTimeout(resolve, 7500));

    const finalState = {
      ...spinningState,
      isSpinning: false,
      unassigned: poolState.unassigned.filter(id => id !== teamId),
      poolA: targetPool === 'A' ? [...poolState.poolA, teamId] : poolState.poolA,
      poolB: targetPool === 'B' ? [...poolState.poolB, teamId] : poolState.poolB,
      spinningTeamId: null,
      targetPool: null,
    };
    
    setPoolState(finalState);
    pushSlide({ type: "pool-generation", poolData: finalState });
    
    // Persist to DB after EVERY selection
    await updatePools(finalState.poolA, finalState.poolB);
    
    setIsProcessingSpin(false);
  };

  const handleResetPools = async () => {
    await useTournamentStore.getState().resetTournament();
    setPoolState(null);
    setRevealIndex(-1);
    clearSlide();
    setShowResetConfirm(false);
  };

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display font-black tracking-tighter">
            TOURNAMENT <span className="text-primary">MANAGEMENT</span>
          </h1>
          <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em] mt-1 opacity-60">
            Pools · Fixtures · Standings
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => window.open('/present', '_blank')}
          className="gap-2"
        >
          <MonitorPlay size={18} />
          Launch Presentation
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pool Reveal Section */}
        <Card className="lg:col-span-2 border-white/5 bg-card/50 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-xl flex items-center gap-3">
              <Layout size={24} className="text-primary" /> Pool Reveal Reveal
            </CardTitle>
            {poolState && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowResetConfirm(true)}
                className="text-[10px] font-black uppercase text-destructive hover:bg-destructive/10"
              >
                <RotateCcw size={14} className="mr-2" /> Reset Pools
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!poolState ? (
              <div className="flex flex-col items-center py-12 text-center space-y-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
                  <Layout className="text-primary" size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-display font-black">Generate Pools</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">Randomly divide 8 teams into two competitive pools using the interactive spinner wheel.</p>
                </div>
                <Button size="lg" onClick={initializePools} disabled={teams.length < 8}>
                  Start Reveal Process
                </Button>
              </div>
            ) : (
              <div className="space-y-8">
                {showResetConfirm && (
                   <div className="bg-destructive/10 border border-destructive/20 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3 text-destructive">
                         <RotateCcw size={20} />
                         <span className="font-display font-black text-lg uppercase">Confirm Reset?</span>
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">This will wipe all current pool data and any generated fixtures. This action is permanent.</p>
                      <div className="flex gap-3">
                         <Button variant="destructive" className="flex-1" onClick={handleResetPools}>Yes, Wipe Data</Button>
                         <Button variant="outline" className="flex-1" onClick={() => setShowResetConfirm(false)}>Cancel</Button>
                      </div>
                   </div>
                )}

                <div className="flex items-center justify-between p-6 bg-white/5 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group_hover:opacity-100 transition-opacity" />
                  <div className="relative">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-1">Status</span>
                    <span className="text-2xl font-bold tracking-tight">
                      {poolState.unassigned.length > 0 ? "Wheel Ready" : "Reveal Complete"}
                    </span>
                  </div>
                  <Button
                    size="lg"
                    className="h-14 px-10 gap-3 relative overflow-hidden"
                    onClick={spinNextTeam}
                    disabled={isProcessingSpin || poolState.unassigned.length === 0}
                  >
                    {isProcessingSpin ? (
                      <>
                        <Timer className="animate-spin" size={20} />
                        Spinning...
                      </>
                    ) : (
                      <>
                        <RotateCcw size={20} />
                        Spin Next Team
                      </>
                    )}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {['poolA', 'poolB'].map((pKey) => (
                    <div key={pKey} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="text-xs font-black text-primary uppercase tracking-widest">
                          {pKey === 'poolA' ? 'POOL A' : 'POOL B'}
                        </span>
                        <div className="flex gap-1">
                          {[1,2,3,4].map(i => (
                            <div key={i} className={`h-1 w-4 rounded-full ${i <= poolState[pKey as 'poolA' | 'poolB'].length ? 'bg-primary' : 'bg-white/10'}`} />
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-2">
                        {poolState[pKey as 'poolA' | 'poolB'].map(id => {
                          const team = teams.find(t => t.id === id);
                          return (
                            <div key={id} className="flex items-center gap-4 p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors">
                              <div className="w-10 h-10 bg-black/40 rounded-lg p-2 border border-white/5">
                                <SafeImage src={team?.logo} alt="" />
                              </div>
                              <span className="text-sm font-bold uppercase tracking-tight">{team?.name}</span>
                            </div>
                          );
                        })}
                        {poolState[pKey as 'poolA' | 'poolB'].length < 4 && (
                          <div className="h-12 border border-dashed border-white/10 rounded-xl flex items-center justify-center opacity-30">
                            <span className="text-[10px] font-bold uppercase">Awaiting Selection</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats / Actions */}
        <div className="space-y-8">
           {/* Summary Stats */}
           <div className="grid grid-cols-2 gap-4">
              <Card className="border-white/5 bg-primary/5 backdrop-blur-xl">
                 <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Total Matches</span>
                       <span className="text-3xl font-bold">{fixtures.length}</span>
                    </div>
                 </CardContent>
              </Card>
              <Card className="border-white/5 bg-white/5 backdrop-blur-xl">
                 <CardContent className="pt-6">
                    <div className="flex flex-col items-center">
                       <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Completed</span>
                       <span className="text-3xl font-bold text-green-500">{fixtures.filter(f => f.status === 'completed').length}</span>
                    </div>
                 </CardContent>
              </Card>
           </div>

           <Card className="border-white/5 bg-card/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <MonitorPlay size={18} className="text-primary" /> Presenter Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                 <Button 
                   className="w-full text-xs font-black uppercase h-12 bg-primary/10 border-primary/20 text-primary hover:bg-primary/20" 
                   variant="outline"
                   onClick={() => pushSlide({ type: 'pool-generation', poolData: poolState } as any)}
                   disabled={!poolState}
                 >
                    Push Pool Reveal
                 </Button>
                 <Button 
                   className="w-full text-xs font-black uppercase h-12 bg-white/5 border-white/10 hover:bg-white/10" 
                   variant="outline"
                   onClick={() => pushSlide({ type: 'fixtures' } as any)}
                   disabled={fixtures.length === 0}
                 >
                    Push Matches Schedule
                 </Button>
                 <Button 
                    className="w-full text-xs font-black uppercase h-12 bg-white/5 border-white/10 hover:bg-white/10" 
                    variant="outline"
                    onClick={() => pushSlide({ type: 'standings' } as any)}
                    disabled={fixtures.length === 0}
                 >
                    Push Points Table
                 </Button>
                 <Button 
                    className="w-full text-xs font-black uppercase h-12 bg-primary/20 border-primary/30 text-primary hover:bg-primary/30" 
                    variant="outline"
                    onClick={() => {
                        const next = revealIndex < fixtures.length - 1 ? revealIndex + 1 : 0;
                        handlePushFixtureReveal(next);
                    }}
                    disabled={fixtures.length === 0}
                 >
                    Reveal Match {revealIndex < fixtures.length - 1 ? (revealIndex + 2) : 1}
                 </Button>
                 <Button 
                    className="w-full text-xs font-black uppercase h-12 bg-primary/10 border-primary/20 text-primary hover:bg-primary/20" 
                    variant="outline"
                    onClick={() => pushSlide({ type: 'thank-you' } as any)}
                 >
                    Push Thank You
                 </Button>
              </CardContent>
           </Card>

           <Card className="border-white/5 bg-card/50 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 font-display uppercase tracking-widest">Team Summary</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="space-y-1">
                   {teams.map(team => {
                     const isAssigned = poolState?.poolA.includes(team.id) || poolState?.poolB.includes(team.id);
                     return (
                       <div key={team.id} className="flex items-center justify-between p-2 rounded hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-black/40 rounded flex items-center justify-center p-1 border border-white/5">
                              <SafeImage src={team.logo} alt="" className="w-full h-full object-contain" />
                            </div>
                            <span className={`text-[10px] uppercase font-bold tracking-tight ${isAssigned ? 'text-primary' : 'text-muted-foreground'}`}>
                              {team.name}
                            </span>
                          </div>
                          <span className={`text-[9px] ${isAssigned ? 'text-green-500' : 'text-red-500'} font-black uppercase tracking-widest`}>
                             {isAssigned ? 'Assigned' : 'Pending'}
                          </span>
                       </div>
                     );
                   })}
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Fixtures & Results Management */}
      {fixtures.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
           <Card className="border-white/5 bg-card/50 backdrop-blur-xl">
             <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
               <CardTitle className="text-xl flex items-center gap-3">
                  <Calendar size={24} className="text-primary" /> Live Fixtures
               </CardTitle>
                <div className="flex items-center gap-2">
                   <Button 
                     variant="outline" 
                     size="sm" 
                     onClick={() => exportMatchSchedule(fixtures, teams)}
                     className="h-8 text-[9px] font-black uppercase px-4 bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
                   >
                      <Download size={14} className="mr-2" /> PDF List
                   </Button>
                </div>
            </CardHeader>
              <CardContent className="p-0">
                 <div className="max-h-[600px] overflow-y-auto custom-scrollbar p-6">
                    <div className="space-y-6">
                       {['A', 'B'].map(pool => (
                          <div key={pool} className="space-y-4">
                             <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Pool {pool}</span>
                                <div className="h-px flex-1 bg-white/5" />
                             </div>
                             <div className="space-y-3">
                                {fixtures.filter(f => f.pool === pool).map(fixture => (
                                   <FixtureRow key={fixture.id} fixture={fixture} teams={teams} />
                                ))}
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-white/5 bg-card/50 backdrop-blur-xl">
             <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
               <CardTitle className="text-xl flex items-center gap-3 font-display uppercase">
                  <Trophy size={24} className="text-primary" /> Standings Preview
               </CardTitle>
                <div className="flex items-center gap-2">
                   <Button 
                     variant="outline" 
                     size="sm" 
                     onClick={() => exportPointsTable(useTournamentStore.getState().standings, pools, teams)}
                     className="h-8 text-[9px] font-black uppercase px-4 bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
                   >
                      <Download size={14} className="mr-2" /> PDF List
                   </Button>
                </div>
            </CardHeader>
              <CardContent className="p-0">
                 <div className="p-6 space-y-8">
                    {['A', 'B'].map(pool => (
                       <div key={pool} className="space-y-4">
                          <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Pool {pool} Standings</h4>
                          <div className="bg-black/20 rounded-2xl overflow-hidden border border-white/5">
                             <table className="w-full text-left">
                                <thead className="bg-white/5 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                                   <tr>
                                      <th className="px-4 py-3">Team</th>
                                      <th className="px-2 py-3 text-center">P</th>
                                      <th className="px-2 py-3 text-center">W</th>
                                      <th className="px-2 py-3 text-center text-primary">PTS</th>
                                      <th className="px-4 py-3 text-right">GD</th>
                                   </tr>
                                </thead>
                                <tbody>
                                   {(pool === 'A' ? pools?.poolA : pools?.poolB)?.map(teamId => {
                                      const team = teams.find(t => t.id === teamId);
                                      const s = useTournamentStore.getState().standings[teamId] || { played: 0, won: 0, points: 0, gd: 0 };
                                      return (
                                         <tr key={teamId} className="border-t border-white/5">
                                            <td className="px-4 py-3">
                                               <div className="flex items-center gap-2">
                                                  <div className="w-5 h-5 flex items-center justify-center p-0.5 bg-white/5 rounded">
                                                     <SafeImage src={team?.logo} alt="" className="w-full h-full object-contain" />
                                                  </div>
                                                  <span className="text-[10px] font-bold uppercase truncate max-w-[80px]">{team?.name}</span>
                                               </div>
                                            </td>
                                            <td className="px-2 py-3 text-center text-[10px]">{s.played}</td>
                                            <td className="px-2 py-3 text-center text-[10px] text-green-500 font-bold">{s.won}</td>
                                            <td className="px-2 py-3 text-center">
                                               <span className="text-[11px] font-black text-primary">{s.points}</span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-[10px] text-muted-foreground font-medium">{s.gd > 0 ? `+${s.gd}` : s.gd}</td>
                                         </tr>
                                      );
                                   })}
                                </tbody>
                             </table>
                          </div>
                       </div>
                    ))}
                 </div>
              </CardContent>
           </Card>
        </div>
      )}

      {/* Persistence Controls */}
      <div className="pt-8 border-t border-white/5 flex flex-col items-center">
         <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${fixtures.length ? 'bg-green-500 animate-pulse' : 'bg-white/10'}`} />
               <span className="text-[10px] font-black uppercase text-muted-foreground">Fixtures: {fixtures.length ? 'Generated' : 'Awaiting Pools'}</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-white/10" />
            <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${Object.keys(useTournamentStore.getState().standings).length ? 'bg-green-500' : 'bg-white/10'}`} />
               <span className="text-[10px] font-black uppercase text-muted-foreground">Standings: {Object.keys(useTournamentStore.getState().standings).length ? 'Active' : 'Offline'}</span>
            </div>
         </div>
         <div className="flex gap-4">
            <Button 
               variant="outline" 
               size="sm" 
               onClick={generateFixtures}
               disabled={!pools || pools.poolA.length < 4 || fixtures.length > 0}
               className="text-[10px] font-black uppercase tracking-widest h-10 px-8"
            >
               {fixtures.length > 0 ? "Matches Schedule Saved" : "Initialize Match Schedule"}
            </Button>
         </div>
      </div>


      {/* Fixtures & Results Management */}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(var(--primary), 0.3); border-radius: 10px; }
      `}} />
    </div>
  );
}

function FixtureRow({ fixture, teams }: { fixture: any, teams: any[] }) {
  const { updateFixtureResult, updateFixtureDetails } = useTournamentStore();
  const [scores, setScores] = useState({ home: fixture.homeScore || 0, away: fixture.awayScore || 0 });
  const [details, setDetails] = useState({ time: fixture.time || "", venue: fixture.venue || "" });
  const [isUpdating, setIsUpdating] = useState(false);

  const homeTeam = teams.find(t => t.id === fixture.homeTeamId);
  const awayTeam = teams.find(t => t.id === fixture.awayTeamId);

  const handleUpdate = async () => {
    setIsUpdating(true);
    await updateFixtureResult(fixture.id, Number(scores.home), Number(scores.away));
    await updateFixtureDetails(fixture.id, details);
    setIsUpdating(false);
  };

  return (
    <div className={`p-4 rounded-2xl border transition-all ${fixture.status === 'completed' ? 'bg-green-500/5 border-green-500/10' : 'bg-white/5 border-white/5'}`}>
       <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
             <div className="w-8 h-8 bg-black/40 rounded-lg p-1 border border-white/5 shrink-0">
                <SafeImage src={homeTeam?.logo} alt="" className="w-full h-full object-contain" />
             </div>
             <span className="text-[11px] font-black uppercase tracking-tight truncate">{homeTeam?.name}</span>
          </div>

          <div className="flex items-center gap-2">
             <input 
               type="number" 
               value={scores.home} 
               onChange={e => setScores(prev => ({ ...prev, home: parseInt(e.target.value) || 0 }))}
               className="w-12 h-10 bg-black/60 border border-white/10 rounded-lg text-center text-sm font-black focus:border-primary outline-none transition-colors"
             />
             <span className="text-[10px] font-black opacity-20 uppercase tracking-tighter">VS</span>
             <input 
               type="number" 
               value={scores.away} 
               onChange={e => setScores(prev => ({ ...prev, away: parseInt(e.target.value) || 0 }))}
               className="w-12 h-10 bg-black/60 border border-white/10 rounded-lg text-center text-sm font-black focus:border-primary outline-none transition-colors"
             />
          </div>

          <div className="flex items-center gap-3 flex-1 justify-end min-w-0">
             <span className="text-[11px] font-black uppercase tracking-tight truncate">{awayTeam?.name}</span>
             <div className="w-8 h-8 bg-black/40 rounded-lg p-1 border border-white/5 shrink-0">
                <SafeImage src={awayTeam?.logo} alt="" className="w-full h-full object-contain" />
             </div>
          </div>
       </div>

       <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="space-y-1">
             <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Kick-off Time</span>
             <input 
               type="text" 
               placeholder="e.g. 06:00 PM"
               value={details.time} 
               onChange={e => setDetails(prev => ({ ...prev, time: e.target.value }))}
               className="w-full h-9 bg-black/40 border border-white/5 rounded-lg px-3 text-[10px] font-bold outline-none focus:border-primary/50 transition-colors"
             />
          </div>
          <div className="space-y-1">
             <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">Venue / Ground</span>
             <input 
               type="text" 
               placeholder="e.g. Ground A"
               value={details.venue} 
               onChange={e => setDetails(prev => ({ ...prev, venue: e.target.value }))}
               className="w-full h-9 bg-black/40 border border-white/5 rounded-lg px-3 text-[10px] font-bold outline-none focus:border-primary/50 transition-colors"
             />
          </div>
       </div>
       
       <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
          <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${fixture.status === 'completed' ? 'text-green-500' : 'text-orange-500'}`}>
             {fixture.status === 'completed' ? 'Result Recorded' : 'Awaiting Score'}
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleUpdate}
            disabled={isUpdating}
            className="h-8 text-[9px] font-black uppercase px-4 bg-white/5 border-white/10 hover:bg-primary hover:text-white transition-all transform active:scale-95 transition-duration-200"
          >
             {isUpdating ? 'Saving...' : 'Update Fixture'}
          </Button>
       </div>
    </div>
  );
}
