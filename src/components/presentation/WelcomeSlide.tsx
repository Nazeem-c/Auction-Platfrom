import { motion } from "framer-motion";
import { Team } from "@/types/auction";
import { SafeImage } from "../SafeImage";
import { useAuctionStore } from "@/store/auctionStore";
import { useEffect, useState } from "react";

interface Props {
  teams: Team[];
}

export default function WelcomeSlide({ teams }: Props) {
  const [particles, setParticles] = useState<{ id: number, x: number, y: number, size: number, delay: number }[]>([]);

  useEffect(() => {
    // Generate static-ish particles to avoid hydration mismatches
    const p = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
    }));
    setParticles(p);
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden flex flex-col items-center justify-center">
      
      {/* ── Background Layers ── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Animated Radial Gradients */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[20%] -right-[10%] w-[80vw] h-[80vw] bg-yellow-500/20 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.2, 0.1],
            x: [0, -40, 0],
            y: [0, 20, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-[10%] -left-[10%] w-[70vw] h-[70vw] bg-yellow-600/15 rounded-full blur-[100px]" 
        />
        
        {/* Sweeping Light Ray */}
        <motion.div 
          animate={{ 
            x: ["-100%", "200%"],
            rotate: [15, 15]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
          className="absolute inset-y-0 w-32 bg-white/5 blur-[80px] pointer-events-none z-10"
        />

        {/* Cinematic Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)] z-20" />
        
        {/* Subtle Noise Texture */}
        <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay z-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      {/* ── Gold Dust Particles ── */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: "100vh" }}
            animate={{ 
              opacity: [0, 0.8, 0],
              y: ["100vh", "-10vh"],
              x: [`${p.x}vw`, `${p.x + (Math.random() * 10 - 5)}vw`]
            }}
            transition={{ 
              duration: 10 + Math.random() * 10, 
              repeat: Infinity, 
              delay: p.delay,
              ease: "linear"
            }}
            className="absolute bg-yellow-400 rounded-full"
            style={{ 
              width: p.size, 
              height: p.size,
              filter: `blur(${p.size > 2 ? '2px' : '0.5px'})`,
              opacity: p.size > 2 ? 0.3 : 0.6
            }}
          />
        ))}
      </div>

      {/* ── Main Content ── */}
      <div className="relative z-30 flex flex-col items-center text-center space-y-12">
        
        {/* Logo Section */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative group"
        >
          {/* Enhanced Aura Pulse */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.4, 0.6, 0.4]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-yellow-500/30 blur-[80px] rounded-full" 
          />
          
          <div className="relative w-44 h-44 lg:w-56 lg:h-56 flex items-center justify-center bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden p-8 animate-float">
             <img src={useAuctionStore.getState().settings?.tournamentLogo || "/Logo-dark.svg"} alt="MSL Logo" className="w-full h-full object-contain brightness-110 drop-shadow-[0_0_20px_rgba(234,179,8,0.5)]" />
             {/* Glossy Reflection Overlay */}
             <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none" />
             
             {/* Scanning Line Effect */}
             <motion.div 
               animate={{ y: ["-100%", "200%"] }}
               transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
               className="absolute inset-x-0 h-10 bg-gradient-to-t from-transparent via-yellow-500/10 to-transparent pointer-events-none"
             />
          </div>
        </motion.div>

        {/* Title Section */}
        <div className="space-y-6">
          <div className="flex flex-col items-center mb-10">
            {useAuctionStore.getState().settings?.organizingCommittee && (
              <>
                <motion.p
                  initial={{ opacity: 0, y: -20, letterSpacing: "0.5em" }}
                  animate={{ opacity: 1, y: 0, letterSpacing: "0.3em" }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="text-xl lg:text-xl font-black text-white uppercase mb-2 text-glow"
                  style={{ textShadow: '0 0 20px rgba(255,255,255,0.4)' }}
                >
                  {useAuctionStore.getState().settings.organizingCommittee}
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, letterSpacing: "1em" }}
                  animate={{ opacity: 1, letterSpacing: "0.5em" }}
                  transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                  className="text-[10px] lg:text-xs font-black text-yellow-500 uppercase tracking-[0.5em]"
                >
                  presents
                </motion.p>
              </>
            )}
          </div>
          
          <div className="relative">
            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl lg:text-[5rem] font-black text-white leading-none tracking-tighter uppercase text-center"
            >
              {useAuctionStore.getState().settings?.tournamentName || "MAHI SUPER LEAGUE"}
            </motion.h1>
            
            {/* Shifting Glow behind title */}
            <div className="absolute -inset-x-10 top-1/2 -translate-y-1/2 h-20 bg-yellow-500/5 blur-[100px] -z-10 animate-pulse" />
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="flex items-center justify-center gap-6 text-white/50 text-sm lg:text-lg font-bold tracking-[0.3em] uppercase"
          >
             <span className="hover:text-white transition-colors cursor-default">{useAuctionStore.getState().settings?.season || "Season 2026"}</span>
             <span className="w-2 h-2 bg-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
             <span className="hover:text-white transition-colors cursor-default">Player Auction</span>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom Scrolling Strip ── */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-12 w-full flex flex-col items-center space-y-6 z-40"
      >
        <div className="flex items-center gap-4">
           <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-white/20" />
           <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.6em]">Participating Franchises</p>
           <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-white/20" />
        </div>
        
        <div className="w-full relative overflow-hidden flex items-center py-4 bg-white/[0.02] border-y border-white/5 backdrop-blur-sm">
            {/* Fade Gradients */}
            <div className="absolute left-0 top-0 bottom-0 w-64 bg-gradient-to-r from-[#050505] to-transparent z-20" />
            <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-l from-[#050505] to-transparent z-20" />

            <motion.div
              className="flex gap-20 items-center flex-nowrap"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            >
              {[...teams, ...teams].map((team, i) => (
                <div
                  key={`strip-${team.id}-${i}`}
                  className="flex items-center gap-8 group shrink-0"
                >
                  <div className="relative w-14 h-14 rounded-full bg-white border border-white/10 group-hover:border-yellow-500/50 group-hover:shadow-[0_0_20px_rgba(234,179,8,0.2)] transition-all duration-500 overflow-hidden">
                     <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain brightness-90 group-hover:brightness-110 group-hover:scale-110 transition-all duration-500 scale-150" />
                     {/* Dynamic Tint Based on Team Color */}
                     <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity" style={{ background: `hsl(${team.color})` }} />
                  </div>
                  {/* <span className="text-sm font-black text-white/30 group-hover:text-white transition-all duration-500 uppercase tracking-widest group-hover:tracking-[0.2em] transform">{team.name}</span> */}
                </div>
              ))}
            </motion.div>
        </div>
      </motion.div>

      {/* ── Status Bar ── */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none z-40">
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="flex items-center gap-3"
          >
             <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
             <span className="text-[8px] font-bold text-white/20 uppercase tracking-[0.4em]">Broadcast Live Stream</span>
          </motion.div>
      </div>

      <div className="absolute bottom-6 left-10 flex items-center gap-6 text-white/20 font-black uppercase tracking-[0.4em] text-[10px] z-40">
        <span className="hover:text-yellow-500/50 transition-colors cursor-default">{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()} EDITION</span>
        <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
        <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(1deg); }
        }
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }
        .text-glow {
          text-shadow: 0 0 20px rgba(255,255,255,0.3), 0 0 40px rgba(234,179,8,0.2);
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.9; text-shadow: 0 0 20px rgba(234,179,8,0.4); }
          50% { opacity: 1; text-shadow: 0 0 40px rgba(234,179,8,0.7); }
        }
        .animate-pulse-glow {
          animation: pulse-glow 4s ease-in-out infinite;
        }
      `}} />
    </div>
  );
}

