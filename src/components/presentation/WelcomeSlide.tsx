import { motion } from "framer-motion";
import { Team } from "@/types/auction";
import { SafeImage } from "../SafeImage";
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
        
        {/* Subtle Noise Texture */}
        <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      {/* ── Gold Dust Particles ── */}
      <div className="absolute inset-0 z-0">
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
            className="absolute bg-yellow-400 rounded-full blur-[1px]"
            style={{ width: p.size, height: p.size }}
          />
        ))}
      </div>

      {/* ── Main Content ── */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-12">
        
        {/* Logo Section */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative group"
        >
          {/* Hex/Diamond Background Glow */}
          <div className="absolute inset-0 bg-yellow-500/20 blur-[60px] rounded-full opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          
          <div className="relative w-40 h-40 lg:w-48 lg:h-48 flex items-center justify-center bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden p-6 animate-float">
             <img src="/Logo-dark.svg" alt="MSL Logo" className="w-full h-full object-contain brightness-110 drop-shadow-[0_0_15px_rgba(234,179,8,0.4)]" />
             {/* Glossy Reflection Overlay */}
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
          </div>
        </motion.div>

        {/* Title Section */}
        <div className="space-y-4">
          <motion.p
            initial={{ opacity: 0, letterSpacing: "1em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="text-[10px] lg:text-xs font-black text-yellow-500 uppercase tracking-[0.5em] mb-4"
          >
            Welcome to the Premiere Edition
          </motion.p>
          
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-7xl lg:text-[10rem] font-black text-white leading-none tracking-tighter uppercase flex flex-col items-center"
          >
            <span className="block italic text-white/90">MAHI SUPER</span>
            <span className="block text-yellow-500 relative">
               LEAGUE
               {/* Underline Accent */}
               <motion.span 
                 initial={{ width: 0 }}
                 animate={{ width: "100%" }}
                 transition={{ duration: 1.5, delay: 1.2 }}
                 className="absolute -bottom-2 left-0 h-1 lg:h-2 bg-yellow-500 rounded-full"
               />
            </span>
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="flex items-center justify-center gap-4 text-white/40 text-sm lg:text-base font-medium tracking-widest uppercase"
          >
             <span>Season 2026</span>
             <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
             <span>Auction Championship</span>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom Scrolling Strip ── */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-16 w-full flex flex-col items-center space-y-6"
      >
        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Participating Franchises</p>
        
        <div className="w-full relative overflow-hidden flex items-center">
            {/* Fade Gradients */}
            <div className="absolute left-0 top-0 bottom-0 w-40 bg-gradient-to-r from-[#050505] to-transparent z-20" />
            <div className="absolute right-0 top-0 bottom-0 w-40 bg-gradient-to-l from-[#050505] to-transparent z-20" />

            <motion.div
              className="flex gap-16 items-center flex-nowrap pl-10"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            >
              {[...teams, ...teams].map((team, i) => (
                <div
                  key={`strip-${team.id}-${i}`}
                  className="flex items-center gap-6 group shrink-0"
                >
                  <div className="relative w-16 h-16 rounded-2xl bg-white/5 border border-white/10 p-3 group-hover:border-yellow-500/50 transition-all duration-500 overflow-hidden">
                     <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain brightness-90 group-hover:brightness-100 group-hover:scale-110 transition-all duration-500" />
                     {/* Dynamic Tint Based on Team Color */}
                     <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity" style={{ background: `hsl(${team.color})` }} />
                  </div>
                  <span className="text-sm font-black text-white/40 group-hover:text-white transition-colors uppercase tracking-wider">{team.name}</span>
                </div>
              ))}
            </motion.div>
        </div>
      </motion.div>

      {/* ── Status Bar ── */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="flex items-center gap-3"
          >
             <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
             <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">System Online • Ready for Kickoff</span>
          </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}} />
    </div>
  );
}

