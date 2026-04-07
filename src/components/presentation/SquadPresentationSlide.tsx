import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { SafeImage } from "../SafeImage";
import { User } from "lucide-react";

interface Props {
  teamId: string;
}

export default function SquadPresentationSlide({ teamId }: Props) {
  const { teams, players } = useAuctionStore();
  const team = teams.find((t) => t.id === teamId);
  const teamPlayers = players.filter((p) => p.soldTo === teamId);

  if (!team) return null;

  // Group players by requested rows: GK, MID (Defenders + Midfielders), FWD
  const groupedPlayers = {
    GK: teamPlayers.filter(p => p.role === "Goal Keeper"),
    MID: teamPlayers.filter(p => p.role === "Defender" || p.role === "Midfielder"),
    FWD: teamPlayers.filter(p => p.role === "Forward")
  };

  const layout = [
    { id: 'GK', label: 'Goalkeepers', players: groupedPlayers.GK },
    { id: 'MID', label: 'Defenders', players: groupedPlayers.MID },
    { id: 'FWD', label: 'Forwards', players: groupedPlayers.FWD }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-8 overflow-hidden bg-[#050505]">
      {/* Local Animations */}
      <style>{`
        @keyframes shimmer-sweep {
          0% { transform: translateX(-200%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-sweep {
          animation: shimmer-sweep 3s infinite linear;
        }
      `}</style>
      
      {/* Ambient backgrounds */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 blur-[120px]"
          style={{ 
            background: `radial-gradient(circle at center, hsl(${team.color}), transparent 70%)` 
          }}
        />
        <div className="absolute inset-0 bg-[#050505]/40 backdrop-blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-screen-2xl flex items-stretch h-full max-h-[90vh] gap-12 px-12 pt-8">
        
        {/* Left Side: Franchise Identity & Icon Player */}
        <div className="w-4/12 hidden md:flex flex-col items-center justify-center shrink-0 relative pr-12 border-r border-white/5">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center mb-8 shrink-0 w-full text-center"
          >
            <div className="w-40 h-40 mb-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-hidden shrink-0">
               <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain hover:scale-110 transition-transform duration-500" />
            </div>
            <h1 className="text-4xl font-display font-black text-white uppercase tracking-tighter leading-none mb-2">
               {team.name} <span className="text-primary block mt-1">SQUAD</span>
            </h1>
            <div className="flex flex-col items-center border-t border-white/10 pt-4 mt-2 w-1/2 mx-auto">
               <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">Manager</span>
               <span className="text-sm font-bold text-white uppercase tracking-wider text-center">{team.managerName || "Not Assigned"}</span>
            </div>
          </motion.div>
          
          {/* Massive Icon Player Card */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="w-full max-w-[280px] aspect-[4/5] relative group/icon rounded-[30px] border-[1.5px] border-yellow-500/30 overflow-hidden bg-black/60 shadow-[0_0_40px_rgba(234,179,8,0.15)] flex flex-col"
          >
             {/* Dynamic Background */}
             <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 via-transparent to-transparent opacity-60 mix-blend-overlay z-0" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-yellow-500/20 blur-[60px] rounded-full z-0 pointer-events-none" />
             
             {/* Shimmer sweep */}
             <motion.div 
               className="absolute inset-x-0 inset-y-[-150%] w-full bg-gradient-to-r from-transparent via-yellow-300/20 to-transparent -skew-x-[35deg] z-0 pointer-events-none"
               animate={{ x: ['-250%', '350%'] }}
               transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
             />

             {/* Player Image / Video */}
             <div className="absolute inset-0 z-10">
                {team.videoLink && team.videoLink.trim().length > 0 ? (
                  <video 
                    src={team.videoLink.trim()}
                    className="w-full h-full object-cover filter brightness-110 contrast-125 transition-transform duration-700 group-hover/icon:scale-110"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                ) : (
                  <SafeImage src={team.iconPlayerPhoto || "/player-placeholder.svg"} alt={team.iconPlayerName} className="w-full h-full object-cover filter brightness-110 contrast-125 object-top transition-transform duration-700 group-hover/icon:scale-110" />
                )}
             </div>

             {/* Inner Gradient */}
             <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent z-20 pointer-events-none" />

             {/* Details Overlay */}
             <div className="absolute bottom-6 inset-x-4 z-30 flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5 mb-2 bg-yellow-500/20 border border-yellow-500/40 px-3 py-1 rounded-full backdrop-blur-sm">
                   <motion.div 
                     className="w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(234,179,8,1)]" 
                     animate={{ scale: [1, 1.8, 1], opacity: [0.6, 1, 0.6] }}
                     transition={{ duration: 1.5, repeat: Infinity }}
                   />
                   <span className="text-[10px] font-black text-yellow-400 uppercase tracking-[0.2em] pt-0.5">Icon Player</span>
                </div>
                <span className="text-3xl font-black text-white uppercase tracking-tighter leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                   {team.iconPlayerName || "Marquee"}
                </span>
             </div>
          </motion.div>
        </div>

        {/* Right Side: Dynamic Rows */}
        <div className="w-full md:w-8/12 flex flex-col justify-center gap-2 overflow-hidden py-4 h-full">
          {layout.map((row, rowIndex) => (
            <div key={row.id} className="flex flex-col items-start w-full mb-6">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: rowIndex * 0.2 }}
                className="flex items-center gap-3 mb-4 w-full"
              >
                <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.8)]" />
                <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.4em]">
                  {row.label}
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent ml-4" />
              </motion.div>

              <div className="flex flex-wrap gap-4 items-center w-full min-h-[140px] pl-5">
                <AnimatePresence mode="popLayout">
                  {row.players.length === 0 ? (
                    <motion.div 
                      key={`${row.id}-empty`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.3 }}
                      className="text-xs font-bold text-white/30 uppercase tracking-widest pl-4"
                    >
                      No {row.id} Acquired
                    </motion.div>
                  ) : (
                    row.players.map((p, i) => {
                      const delay = (rowIndex * 0.2) + (i * 0.1);
                      return (
                        <motion.div
                          key={p.id}
                          layout
                          initial={{ opacity: 0, scale: 0.8, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay, duration: 0.5 }}
                          className="flex flex-col items-center group w-24 shrink-0"
                        >
                          <div className="relative w-20 h-24 mb-2 cursor-pointer pointer-events-auto">
                             {/* Outer Glow */}
                             <div className="absolute inset-x-2 -inset-y-2 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full z-0 pointer-events-none" />
                             
                             {/* Hexagon Clip Path */}
                             <div 
                                className="absolute inset-0 bg-primary/30 p-[1.5px] z-10" 
                                style={{ 
                                  clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" 
                                }}
                             >
                                <div 
                                  className="w-full h-full bg-[#111] relative overflow-hidden"
                                  style={{ 
                                    clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" 
                                  }}
                                >
                                  <SafeImage 
                                    src={p.image} 
                                    alt={p.name} 
                                    className="w-full h-full object-cover object-top filter group-hover:brightness-110 group-hover:scale-110 transition-all duration-500" 
                                  />
                                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent pointer-events-none" />
                                </div>
                             </div>
                             
                             {/* Border Line */}
                             <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_0_5px_rgba(var(--primary),0.3)] z-20" viewBox="0 0 100 115">
                                <polygon 
                                  fill="none" 
                                  stroke="currentColor" 
                                  strokeWidth="1.5"
                                  className="text-primary/40 group-hover:text-primary transition-colors duration-500"
                                  points="50,2 98,26 98,89 50,113 2,89 2,26"
                                />
                             </svg>
                          </div>
                          
                          <div className="text-center w-full z-20">
                             <p className="text-[10px] font-black text-white uppercase tracking-tight line-clamp-1 leading-none mb-1 group-hover:text-primary transition-colors">{p.name.split(' ').pop()}</p>
                             <p className="text-[8px] font-black text-primary/70 tracking-widest uppercase bg-primary/10 inline-block px-2 py-0.5 rounded-full border border-primary/20">₹{p.soldPrice}L</p>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>

        {/* Global Footer */}
        <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-20 pointer-events-none">
          <span>{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}</span>
          <div className="w-1 h-1 rounded-full bg-white/10" />
          <span>Live Presentation</span>
          <div className="w-1 h-1 rounded-full bg-white/10" />
          <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
        </div>
      </div>
    </div>
  );
}
