import { Team } from "@/types/auction";
import { Fixture, TeamStanding as Standing } from "@/store/tournamentStore";
import { SafeImage } from "./SafeImage";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

interface PosterProps {
  type: "standings" | "fixtures";
  format: "landscape" | "post" | "story";
  data: {
    teams: Team[];
    fixtures?: Fixture[];
    standings?: Record<string, Standing>;
    pools?: { poolA: string[], poolB: string[] };
  };
  id: string;
}

export function TournamentPoster({ type, format, data, id }: PosterProps) {
  const { teams, fixtures, standings, pools } = data;
  const isPost = format === "post";
  const isStory = format === "story";

  let containerClass = "relative flex flex-col bg-[#050505] overflow-hidden";
  if (format === "landscape") containerClass += " w-[1920px] h-[1080px] p-20";
  if (format === "post") containerClass += " w-[1080px] h-[1080px] p-16";
  if (format === "story") containerClass += " w-[1080px] h-[1920px] p-16 pt-32";

  return (
    <div id={id} className={containerClass}>
       {/* Background Effects */}
       <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-yellow-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-yellow-600/5 rounded-full blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
          <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%22%3E")' }} />
       </div>

       <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          <div className={`flex items-start justify-between shrink-0 ${isStory ? 'flex-col gap-10 mb-20' : 'mb-16'}`}>
             <div>
                <p className="text-yellow-500 font-black uppercase tracking-[0.5em] text-sm mb-4">AUCTION SERIES 2026</p>
                <h1 className={`font-display font-black tracking-tighter leading-none mb-2 uppercase ${isStory ? 'text-8xl' : 'text-9xl'} text-white`}>
                   {type === "standings" ? "POINTS " : "MATCH "}
                   <span className="text-yellow-500">{type === "standings" ? "TABLE" : "SCHEDULE"}</span>
                </h1>
                <p className="text-white/40 font-black uppercase tracking-[0.4em] text-2xl">Official Tournament Record</p>
             </div>
             {!isStory && (
                <div className="h-32 opacity-80 flex items-center justify-center p-6 bg-white/5 rounded-3xl border border-white/10">
                   <Trophy className="h-full w-auto text-yellow-500" />
                </div>
             )}
          </div>

          {/* Content */}
          <div className="flex-1 min-h-0">
             {type === "standings" && pools && standings && (
                <div className={`grid gap-12 ${isStory ? 'grid-cols-1' : 'grid-cols-2'}`}>
                   {['A', 'B'].map(pKey => (
                      <div key={pKey} className="space-y-6">
                         <div className="flex items-center gap-6">
                            <span className="text-yellow-500 font-display font-black text-4xl uppercase">POOL {pKey}</span>
                            <div className="h-px flex-1 bg-white/10" />
                         </div>
                         <div className="bg-white/5 rounded-[2rem] border border-white/10 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                               <thead className="bg-white/5">
                                  <tr>
                                     <th className="px-8 py-6 text-white/40 font-black uppercase tracking-widest text-xs">Team</th>
                                     <th className="px-4 py-6 text-center text-white/40 font-black text-xs">P</th>
                                     <th className="px-4 py-6 text-center text-white/40 font-black text-xs">W</th>
                                     <th className="px-4 py-6 text-center text-yellow-500 font-black text-xs">PTS</th>
                                     <th className="px-8 py-6 text-right text-white/40 font-black text-xs">GD</th>
                                  </tr>
                               </thead>
                               <tbody>
                                  {(pKey === 'A' ? pools.poolA : pools.poolB).map(tId => {
                                     const team = teams.find(t => t.id === tId);
                                     const s = standings[tId] || { played: 0, won: 0, points: 0, gd: 0 };
                                     return (
                                        <tr key={tId} className="border-t border-white/5">
                                           <td className="px-8 py-5">
                                              <div className="flex items-center gap-4">
                                                 <div className="w-10 h-10 bg-black/40 rounded-xl p-2 border border-white/10 shrink-0">
                                                    <SafeImage src={team?.logo} alt="" className="w-full h-full object-contain" />
                                                 </div>
                                                 <span className="text-xl font-bold text-white uppercase truncate max-w-[200px]">{team?.name}</span>
                                              </div>
                                           </td>
                                           <td className="px-4 py-5 text-center text-xl text-white/60 font-medium">{s.played}</td>
                                           <td className="px-4 py-5 text-center text-xl text-green-500 font-bold">{s.won}</td>
                                           <td className="px-4 py-5 text-center">
                                              <span className="px-4 py-1 bg-yellow-500 text-black rounded-lg font-black text-xl">{s.points}</span>
                                           </td>
                                            <td className="px-8 py-5 text-right text-lg text-white/40 font-mono font-medium">{s.gd > 0 ? `+${s.gd}` : s.gd}</td>
                                        </tr>
                                     );
                                  })}
                               </tbody>
                            </table>
                         </div>
                      </div>
                   ))}
                </div>
             )}

             {type === "fixtures" && fixtures && (
                <div className={`grid gap-10 ${isStory ? 'grid-cols-1' : (isPost ? 'grid-cols-1' : 'grid-cols-2')}`}>
                   {['A', 'B'].map(pool => (
                     <div key={pool} className="space-y-6">
                        <div className="flex items-center gap-6">
                           <span className="text-yellow-500 font-display font-black text-4xl uppercase">POOL {pool}</span>
                           <div className="h-px flex-1 bg-white/10" />
                        </div>
                        <div className="grid gap-4">
                           {fixtures.filter(f => f.pool === pool).map((f, idx) => {
                              const home = teams.find(t => t.id === f.homeTeamId);
                              const away = teams.find(t => t.id === f.awayTeamId);
                              return (
                                 <div key={f.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between gap-8">
                                    <div className="flex items-center gap-6 flex-1 min-w-0">
                                       <div className="w-12 h-12 bg-black/40 rounded-xl p-2 border border-white/10 shrink-0">
                                          <SafeImage src={home?.logo} alt="" className="w-full h-full object-contain" />
                                       </div>
                                       <span className="text-xl font-black text-white/90 uppercase truncate">{home?.name}</span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                       <div className="px-4 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
                                          <span className="text-yellow-500 font-black text-sm">VS</span>
                                       </div>
                                       <span className="text-[10px] text-white/20 font-black uppercase tracking-widest">Match {idx + 1}</span>
                                    </div>
                                    <div className="flex items-center gap-6 flex-1 justify-end min-w-0">
                                       <span className="text-xl font-black text-white/90 uppercase truncate">{away?.name}</span>
                                       <div className="w-12 h-12 bg-black/40 rounded-xl p-2 border border-white/10 shrink-0">
                                          <SafeImage src={away?.logo} alt="" className="w-full h-full object-contain" />
                                       </div>
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     </div>
                   ))}
                </div>
             )}
          </div>

          {/* Footer */}
          <div className={`mt-auto pt-12 flex justify-between items-end border-t border-white/5 ${isStory ? 'flex-col items-center gap-8' : ''}`}>
             <div className={isStory ? 'text-center' : ''}>
                <p className="text-white/20 font-black uppercase tracking-[0.6em] text-sm mb-2">Grand Auction Event 2026</p>
                 <p className="text-white/10 font-bold text-xs uppercase tracking-widest">Generated by Auction Platform Protocol</p>
             </div>
             {isStory && (
                <div className="h-24 opacity-60 flex items-center justify-center p-4 bg-white/5 rounded-2xl border border-white/10">
                   <Trophy className="h-full w-auto text-yellow-500" />
                </div>
             )}
             <div className={isStory ? 'text-center' : 'text-right'}>
                <p className="text-white/30 font-black uppercase tracking-widest text-xs mb-1">Authenticated On</p>
                <p className="text-yellow-500/50 font-mono font-black text-2xl">{new Date().toLocaleDateString('en-GB')}</p>
             </div>
          </div>
       </div>
    </div>
  );
}
