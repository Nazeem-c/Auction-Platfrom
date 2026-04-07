import { Team } from "@/types/auction";
import { motion, AnimatePresence } from "framer-motion";
import { SafeImage } from "./SafeImage";
import { useAuctionStore } from "@/store/auctionStore";
import { Trophy, Star, Users, Shield, Crown } from "lucide-react";

interface Props {
  team: Team;
}

export default function TeamPresentationSlide({ team }: Props) {
  // Extract major components from team color
  // Assuming team.color is in HSL format "210 100% 50%"
  const teamColorValue = team.color || "210 100% 50%";

  const videoUrl = team.videoLink;

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#020202] text-white font-sans"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <style>{`
        @keyframes pulse-soft {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.25; transform: scale(1.1); }
        }
        .animate-pulse-soft {
          animation: pulse-soft 8s infinite ease-in-out;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.8);
        }
        .text-glow {
          text-shadow: 0 0 30px hsla(${teamColorValue}, 0.5);
        }
      `}</style>

      {/* ── Immersive Background ── */}
      <div className="absolute inset-0 z-0">
        {/* Deep background gradients */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{ 
            background: `radial-gradient(circle at 50% 50%, hsl(${teamColorValue}) 0%, transparent 70%)` 
          }}
        />
        
        {/* Animated Background Orbs */}
        <div 
          className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] animate-pulse-soft"
          style={{ background: `hsla(${teamColorValue}, 0.15)` }}
        />
        <div 
          className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[120px] animate-pulse-soft"
          style={{ background: `hsla(${teamColorValue}, 0.15)`, animationDelay: '2s' }}
        />

        {/* Texture overlay */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('/carbon-fibre.png')]" />
      </div>

      {/* ── Top Navigation/Branding ── */}
      <div className="absolute top-10 w-full px-20 flex justify-between items-center z-40">
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex items-center gap-4"
        >
          <div className="p-2">
            <img src={useAuctionStore.getState().settings?.tournamentLogo || "/Logo-dark.svg"} alt="MSL Logo" className="h-8 w-auto brightness-125" />
          </div>
          <div className="flex flex-col">
            {useAuctionStore.getState().settings?.organizingCommittee && (
              <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/40">
                <span className="text-white">{useAuctionStore.getState().settings.organizingCommittee}</span> Presents
              </span>
            )}
            <span className="text-xs font-black tracking-[0.1em] uppercase text-primary">{(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League 2026").toUpperCase()}</span>
          </div>
        </motion.div>

        <motion.div
           initial={{ x: 30, opacity: 0 }}
           animate={{ x: 0, opacity: 1 }}
           transition={{ duration: 0.8, delay: 0.6 }}
           className="px-6 py-2 rounded-full flex items-center gap-3 border border-white/5"
        >
          <Shield size={16} className="text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/50">Official Team Card</span>
        </motion.div>
      </div>

      {/* ── Main Cinematic Centerpiece ── */}
      <div className="relative z-10 w-full max-w-7xl flex items-center justify-center h-[75vh]">
        
        {/* Left Side: Team Information */}
        <div className="w-5/12 flex flex-col items-start px-12">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {/* Team Logo Placement */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="mb-8"
            >
              <SafeImage src={team.logo} alt={team.name} className="w-40 h-40 object-contain brightness-110 drop-shadow-[0_10px_20px_rgba(255,255,255,0.2)] rounded-full overflow-hidden" />
            </motion.div>

            <div className="flex items-center gap-3 mb-4">
              <div className="h-[2px] w-12 bg-primary" />
              <span className="text-sm font-bold tracking-[0.4em] uppercase text-primary/80">Franchise Profile</span>
            </div>
            
            <h1 className="text-7xl font-black uppercase tracking-tighter leading-[0.8] mb-8 text-glow">
              {team.name}
            </h1>

            <div className="flex flex-col gap-6 mt-8">
               <div className="flex items-center gap-6">
                  <div className="p-4 border border-white/5 rounded-2xl">
                     <Users className="text-primary" size={24} />
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-1">Team Manager</span>
                     <span className="text-xl font-black uppercase tracking-tight">{team.managerName || "Not Assigned"}</span>
                  </div>
               </div>

               <div className="flex items-center gap-6">
                  <div className="p-4 border border-white/5 rounded-2xl">
                     <Trophy className="text-primary" size={24} />
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-1">Championships</span>
                     <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-primary">{team.championships || 0}</span>
                        <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Titles Earned</span>
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Visual Centerpiece (Icon Player/Video) */}
        <div className="w-7/12 relative h-full flex items-center justify-center">
           {/* Decorative Rings */}
           <motion.div 
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             transition={{ duration: 1.5, delay: 0.5 }}
             className="absolute"
           >
              <div className="w-[600px] h-[600px] rounded-full border border-white/5 absolute -translate-x-1/2 -translate-y-1/2" />
              <div className="w-[700px] h-[700px] rounded-full border border-white/5 absolute -translate-x-1/2 -translate-y-1/2 opacity-50" />
           </motion.div>

           {/* Media Widget */}
           <motion.div
             initial={{ x: 100, opacity: 0, scale: 0.9 }}
             animate={{ x: 0, opacity: 1, scale: 1 }}
             transition={{ duration: 1.2, delay: 1, ease: "easeOut" }}
             className="relative z-20 h-full flex items-center justify-center pt-10"
           >
              <div className="relative group rounded-[40px] bg-white/[0.02] border border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden aspect-[4/5] h-[85vh]">
                 {/* Visual Glow behind player */}
                 <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full opacity-30 group-hover:opacity-50 transition-opacity duration-1000 z-10" />
                 
                 {videoUrl && videoUrl.trim().length > 0 ? (
                   <video 
                     src={videoUrl.trim()}
                     className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 z-0"
                     autoPlay
                     loop
                     muted
                     playsInline
                   />
                 ) : (
                   <SafeImage 
                     src={team.iconPlayerPhoto || "/player-placeholder.svg"} 
                     alt={team.iconPlayerName} 
                     className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 z-0"
                   />
                 )}

                 {/* Bottom Shadow for Text Contrast */}
                 <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-20 pointer-events-none" />

                 {/* Icon Player Name Tag */}
                 <motion.div 
                   initial={{ y: 40, opacity: 0 }}
                   animate={{ y: 0, opacity: 1 }}
                   transition={{ duration: 1, delay: 2, ease: "easeOut" }}
                   className="absolute bottom-10 inset-x-0 z-30 flex flex-col items-center"
                 >
                    <div className="bg-primary/20 border border-primary/30 px-3 py-1 rounded-full mb-3 flex items-center gap-2">
                       <Crown size={12} className="text-primary fill-primary" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-primary">Icon Player</span>
                    </div>
                    <span className="text-5xl font-black uppercase tracking-tight text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)] text-center px-4">
                      {team.iconPlayerName || "Icon Player"}
                    </span>
                 </motion.div>
              </div>
           </motion.div>
        </div>

      </div>

      {/* ── Footer Branding ── */}
      <div className="absolute bottom-10 w-full px-20 flex justify-between items-end z-40">
         <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ duration: 0.8, delay: 2 }}
           className="flex flex-col gap-1"
         >
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.5em]">Global Franchise Identity</span>
            <span className="text-xs font-medium text-white/50 tracking-widest">© 2026 MSL OFFICIAL PRESENTATION PROTOCOL</span>
         </motion.div>
      </div>

    </motion.div>
  );
}
