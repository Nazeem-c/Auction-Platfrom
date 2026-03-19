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
    GK: teamPlayers.filter(p => p.role === "Goalkeeper"),
    MID: teamPlayers.filter(p => p.role === "Defender" || p.role === "Midfielder"),
    FWD: teamPlayers.filter(p => p.role === "Forward")
  };

  const layout = [
    { id: 'GK', label: 'Goalkeepers', players: groupedPlayers.GK },
    { id: 'MID', label: 'Midfielders & Defenders', players: groupedPlayers.MID },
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

      <div className="relative z-10 w-full max-w-7xl flex flex-col items-center h-full max-h-[90vh] justify-center">
        {/* Team Header - Refined */}
        <motion.div 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-6 shrink-0"
        >
          <div className="flex items-center gap-6 mb-4">
            <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 p-3 flex items-center justify-center shadow-2xl overflow-hidden shrink-0">
               <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
            </div>
            <h1 className="text-5xl font-display font-black text-white uppercase tracking-tighter leading-none">
               {team.name} <span className="text-primary">SQUAD</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6 px-8 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md relative overflow-hidden group/header">
             <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">Manager</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider">{team.managerName || "Not Assigned"}</span>
             </div>
             
             <div className="w-px h-10 bg-white/10 mx-2" />
             
             {/* Icon Player Highlighted Section - Ultra Premium Mode */}
             <motion.div 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="relative flex items-center gap-4 pl-4 pr-6 py-2 rounded-2xl border border-yellow-400/50 bg-gradient-to-r from-yellow-500/20 via-yellow-500/10 to-transparent overflow-hidden shadow-[0_0_30px_rgba(234,179,8,0.15)] group/icon"
             >
                {/* 1. Golden Shimmer/Sweep Background */}
                <motion.div 
                  className="absolute inset-x-0 inset-y-[-150%] w-32 bg-gradient-to-r from-transparent via-yellow-300/30 to-transparent -skew-x-[35deg]"
                  animate={{ 
                    x: ['-250%', '650%'],
                  }}
                  transition={{ 
                    duration: 2.5, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    repeatDelay: 1.5
                  }}
                />

                {/* 2. Intense Bloom Glow */}
                <div className="absolute inset-0 bg-yellow-500/10 animate-pulse mix-blend-overlay" />
                <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-400/20 blur-[40px] rounded-full -translate-y-1/2 translate-x-1/2" />
                
                {/* 3. The Animated Border Trail (Lumisense) */}
                <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-yellow-300 to-transparent animate-shimmer-sweep shadow-[0_0_10px_rgba(234,179,8,1)]" />
                <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-yellow-300 to-transparent animate-shimmer-sweep [animation-delay:1.5s] shadow-[0_0_10px_rgba(234,179,8,1)]" />

                <motion.div 
                  className="relative w-14 h-14 rounded-xl border-2 border-yellow-400/40 overflow-hidden bg-[#050505] shadow-[0_0_20px_rgba(234,179,8,0.5)] z-10"
                  animate={{ 
                    y: [0, -3, 0],
                    boxShadow: [
                      "0 0 15px rgba(234,179,8,0.3)",
                      "0 0 25px rgba(234,179,8,0.5)",
                      "0 0 15px rgba(234,179,8,0.3)"
                    ]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                   <SafeImage src={team.iconPlayerPhoto} alt={team.iconPlayerName} className="w-full h-full object-cover transition-all duration-700 group-hover/icon:scale-125" />
                   <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/30 to-transparent opacity-0 group-hover/icon:opacity-100 transition-opacity" />
                </motion.div>
                
                <div className="relative flex flex-col z-10">
                   <div className="flex items-center gap-2 mb-0.5">
                      <div className="flex items-center gap-1 bg-yellow-500/20 border border-yellow-500/40 px-2 py-0.5 rounded-sm">
                         <span className="text-[10px] font-black text-yellow-400 uppercase tracking-[0.2em]">Icon Player</span>
                      </div>
                      <motion.div 
                        className="w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(234,179,8,1)]" 
                        animate={{ scale: [1, 1.8, 1], opacity: [0.6, 1, 0.6] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                   </div>
                   <span className="text-xl font-black text-white uppercase tracking-tighter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] group-hover/icon:text-yellow-100 transition-colors">
                      {team.iconPlayerName || "Marquee"}
                   </span>
                </div>

                {/* Sparkling particles effect (subtle) */}
                <div className="absolute right-2 top-2 opacity-50">
                   <div className="w-1 h-1 bg-white rotate-45 animate-ping" />
                </div>
             </motion.div>
          </div>
        </motion.div>

        {/* Dynamic Rows */}
        <div className="flex-1 w-full flex flex-col justify-around gap-4 overflow-hidden">
          {layout.map((row, rowIndex) => (
            <div key={row.id} className="flex flex-col items-center w-full">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: rowIndex * 0.2 }}
                className="flex items-center gap-3 mb-4 w-full"
              >
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] px-4 py-1 rounded-full border border-primary/20 bg-primary/5">
                  {row.label}
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </motion.div>

              <div className="flex flex-wrap gap-4 justify-center items-center w-full">
                <AnimatePresence mode="popLayout">
                  {row.players.length === 0 ? (
                    <motion.div 
                      key={`${row.id}-empty`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.3 }}
                      className="text-[10px] font-bold text-white/50 uppercase tracking-widest py-4"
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
                          className="flex flex-col items-center group w-24"
                        >
                          <div className="relative w-20 h-24 mb-2">
                             {/* Outer Glow */}
                             <div className="absolute inset-x-2 -inset-y-2 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
                             
                             {/* Hexagon Clip Path - Smaller for grid */}
                             <div 
                                className="absolute inset-0 bg-primary/30 p-[1.5px]" 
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
                                    className="w-full h-full object-cover object-top filter group-hover:brightness-110 transition-all duration-500" 
                                  />
                                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent" />
                                </div>
                             </div>
                             
                             {/* Border Line */}
                             <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_0_5px_rgba(var(--primary),0.3)]" viewBox="0 0 100 115">
                                <polygon 
                                  fill="none" 
                                  stroke="currentColor" 
                                  strokeWidth="1.5"
                                  className="text-primary/40"
                                  points="50,2 98,26 98,89 50,113 2,89 2,26"
                                />
                             </svg>
                          </div>
                          
                          <div className="text-center w-full">
                             <p className="text-[10px] font-black text-white uppercase tracking-tight line-clamp-1 leading-none mb-1">{p.name.split(' ').pop()}</p>
                             <p className="text-[7px] font-black text-primary/50 tracking-widest uppercase">₹{p.soldPrice}L</p>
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
        <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-20">
          <span>MSL 2026</span>
          <div className="w-1 h-1 rounded-full bg-white/10" />
          <span>Live Presentation</span>
          <div className="w-1 h-1 rounded-full bg-white/10" />
          <span className="opacity-50">© <span className="text-yellow-500/80">ENZEE CREATIONS</span></span>
        </div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.2 }}
          transition={{ delay: 2 }}
          className="mt-16 flex flex-col items-center"
        >
           <p className="text-[10px] font-black text-white/40 tracking-[0.5em] uppercase px-4 text-center">Mahi Super League | Official Squad Registry</p>
        </motion.div>
      </div>
    </div>
  );
}
