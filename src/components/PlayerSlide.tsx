import { Player, Team } from "@/types/auction";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

interface Props {
  player: Player;
  currentBid: number;
  bidderTeam: Team | undefined;
}

// Helper to animate numbers smoothly
function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring(value, { mass: 0.8, stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => Math.round(current).toString());

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}

export default function PlayerSlide({ player, currentBid, bidderTeam }: Props) {
  // Use player's role/position for the top-right pill
  const pillText = player.role.toUpperCase();

  const stats = [
    { label: "PAC", value: player.stats.pace || 0 },
    { label: "SHO", value: player.stats.shooting || 0 },
    { label: "PAS", value: player.stats.passing || 0 },
    { label: "DRI", value: player.stats.dribbling || 0 },
    { label: "DEF", value: player.stats.defending || 0 },
    { label: "PHY", value: player.stats.physical || 0 },
  ];

  // Standardize color theme for every card
  const getRoleColors = (role: string) => {
    return {
      bgGlow1: "bg-red-600/10",
      bgGlow2: "bg-yellow-500/10",
      cardOuterGradient: "from-yellow-400 via-orange-500 to-yellow-500",
      cardInnerBg: "bg-[#1A0505]",
      cardInnerSwirlBorder1: "border-red-600/30",
      cardInnerSwirlBorder2: "border-red-500/20",
      cardInnerSwirlGradient: "from-red-600/40",
      bottomInfoGradient: "from-yellow-400 via-yellow-500 to-orange-500",
      bottomInfoTopFade: "from-[#1A0505]",
      nameColor1: "text-[#1A0505]",
      nameColor2: "text-red-700",
      statsBg: "bg-[#1A0505]/5",
      statsBorder: "border-[#1A0505]/10",
      statsTextColor1: "text-[#1A0505]/50",
      statsTextColor2: "text-[#1A0505]",
      cornerColor: "bg-[#1A0505]",
      pillBg: "bg-white",
      pillText: "text-black",
    };
  };

  const colors = getRoleColors(player.role);

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center gap-6 overflow-hidden bg-[#111] px-12 pb-6 pt-4"
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
    >
      <span className="text-4xl font-black text-white uppercase">MAHI SUPER LEAGUE - 2026</span>
      {/* ── Ambient background textures ── */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-[20%] right-[30%] w-[40vw] h-[40vw] ${colors.bgGlow2} rounded-full blur-[100px] opacity-50`} />
        <div className={`absolute bottom-[10%] left-[20%] w-[30vw] h-[30vw] ${colors.bgGlow1} rounded-full blur-[100px] opacity-30`} />
        {/* Subtle noise/texture overlay */}
        <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      {/* 1. Main Player Container (Top - Wide Layout) */}
      <div className="relative w-full max-w-[1000px] h-[58vh] mt-2 z-10 shrink-0">
        
        {/* ── Background Glow behind card ── */}
        <div className={`absolute -inset-4 bg-gradient-to-tr ${colors.cardOuterGradient} blur-2xl rounded-2xl opacity-30 pointer-events-none`} />

        {/* ── The Card Base ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full h-full bg-gradient-to-b ${colors.cardOuterGradient} rounded-2xl p-[3px] shadow-2xl overflow-visible`}
        >
          {/* Inner Dark Area */}
          <div className={`relative w-full h-full ${colors.cardInnerBg} rounded-[14px] overflow-hidden flex flex-row`}>
            
            {/* Swirl / Abstract background pattern inside card */}
            <div className="absolute inset-0 opacity-80 mix-blend-screen pointer-events-none">
                <div className={`absolute -bottom-1/2 -left-1/4 w-[100%] h-[200%] rounded-full border-[60px] ${colors.cardInnerSwirlBorder1} blur-3xl`} />
                <div className={`absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l ${colors.cardInnerSwirlGradient} to-transparent blur-2xl`} />
            </div>

            {/* Left Box: Player Image */}
            <div className="relative w-[45%] h-full flex items-end justify-center z-20">
               <motion.div
                 initial={{ opacity: 0, scale: 0.85, x: -50 }}
                 animate={{ opacity: 1, scale: 1, x: 0 }}
                 transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                 className="relative w-full h-[120%] -mb-2 pointer-events-none flex items-end justify-center drop-shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
               >
                  <img 
                    src={player.image} 
                    alt={player.name}
                    className="w-full h-full object-contain object-bottom pointer-events-none"
                  />
               </motion.div>
               {/* Fade from side to blend image with right side */}
               <div className={`absolute inset-y-0 right-0 w-32 bg-gradient-to-r from-transparent to-${colors.cardInnerBg.replace('bg-', '')} z-10`} />

            </div>

            {/* Right Box: Info & Stats */}
            <div className={`relative w-[55%] h-full bg-gradient-to-br ${colors.bottomInfoGradient} p-10 flex flex-col justify-center z-40 shadow-[-20px_0_40px_rgba(0,0,0,0.4)]`}>
              
              {/* Top edge fade of the info box */}
              <div className={`absolute top-0 left-0 right-0 h-10 bg-gradient-to-b ${colors.bottomInfoTopFade} to-transparent opacity-20 pointer-events-none`} />

              {/* Top Right Broadcast logo / position indicator */}
              <div className="absolute top-8 right-8 z-40 flex flex-col items-end">
                  
                  <span className="text-[11px] font-black text-[#1A0505]/60 tracking-widest uppercase mb-1.5 text-right">Position</span>
                  <div className={`${colors.pillBg} ${colors.pillText} font-black px-4 py-1.5 text-sm tracking-widest rounded-sm shadow-sm`}>
                      {pillText}
                  </div>
              </div>

              <div className="flex flex-col w-full relative z-10 pt-4">
                <motion.h1 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="font-black leading-[0.85] tracking-tighter mb-4"
                  style={{ fontSize: "clamp(3.5rem, 6cqw, 5.5rem)" }}
                ><div className="flex flex-col items-start mb-4">
                    <div className="bg-[#1A0505] text-white font-black px-4 py-1.5 text-sm tracking-[0.2em] rounded border border-white/20 shadow-lg group-hover:scale-110 transition-transform">
                        {player.playerId || "— — —"}
                    </div>
                  </div>
                  <span className={`${colors.nameColor1} block uppercase`}>{player.name.split(' ')[0]}</span>
                  <span className={`${colors.nameColor2} block uppercase pt-1`}>{player.name.split(' ').slice(1).join(' ')}</span>
                </motion.h1>

                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className={`flex items-center gap-3 ${colors.nameColor1} font-black text-sm md:text-base tracking-widest uppercase py-4 border-y border-[#1A0505]/10`}
                >
                  <span>{player.role}</span>
                  {/* <span className="opacity-30">•</span>
                  <span>{player.age} YRS</span> */}
                  <span className="opacity-30">•</span>
                  <span>Ex-{player.previousTeam || player.country}</span>
                </motion.div>

                {/* Player Stats Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="grid grid-cols-6 gap-3 mt-6"
                >
                  {stats.map(s => (
                    <div key={s.label} className={`flex flex-col items-center justify-center ${colors.statsBg} rounded-xl border ${colors.statsBorder} p-3 py-4 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] transition-transform hover:scale-105`}>
                       <span className={`text-[10px] font-black ${colors.statsTextColor1} uppercase tracking-widest mb-1`}>{s.label}</span>
                       <span className={`text-2xl font-black ${colors.statsTextColor2} leading-none`}>{s.value}</span>
                    </div>
                  ))}
                </motion.div>
              </div>


            </div>
            
          </div>

            {/* SOLD / UNSOLD Stamps — top-left of the full card */}
            <AnimatePresence>
              {player.status === "sold" && player.soldPrice && (
                <motion.div
                  key="sold-stamp"
                  initial={{ opacity: 0, y: -60, scale: 1.4, rotate: -18 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: -8 }}
                  transition={{ type: "spring", damping: 14, stiffness: 240, delay: 0.1 }}
                  className="absolute top-6 left-6 z-50 pointer-events-none"
                >
                  <div className="border-[3px] border-yellow-400 bg-yellow-500/30 backdrop-blur-md rounded-xl p-3 px-5 flex flex-col items-center shadow-[0_0_30px_rgba(250,204,21,0.5)]"
                    style={{ transform: "rotate(-8deg)" }}>
                    <span className="text-2xl font-black text-yellow-300 uppercase tracking-[0.25em] drop-shadow-md">SOLD</span>
                    <div className="flex items-center gap-2 mt-1 bg-black/50 px-3 py-1 rounded-full border border-yellow-400/30">
                      <span className="text-xl">{bidderTeam?.logo}</span>
                      <span className="text-lg font-black text-white">₹{player.soldPrice}L</span>
                    </div>
                  </div>
                </motion.div>
              )}
              {player.status === "unsold" && (
                <motion.div
                  key="unsold-stamp"
                  initial={{ opacity: 0, y: -60, scale: 1.4, rotate: 12 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 8 }}
                  transition={{ type: "spring", damping: 14, stiffness: 240, delay: 0.1 }}
                  className="absolute top-6 left-6 z-50 pointer-events-none"
                >
                  <div className="border-[3px] border-red-500 bg-red-600/30 backdrop-blur-md rounded-xl p-3 px-6 flex flex-col items-center shadow-[0_0_30px_rgba(220,38,38,0.5)]"
                    style={{ transform: "rotate(8deg)" }}>
                    <span className="text-2xl font-black text-red-400 uppercase tracking-[0.2em] drop-shadow-md">UNSOLD</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

        </motion.div>
      </div>

      {/* 2. Bid Details Container (Bottom Horizontal Bar) */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[1000px] h-[16vh] shrink-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-500 rounded-2xl p-[3px] shadow-[0_10px_40px_rgba(255,170,0,0.15)] z-10"
      >
         <div className="relative w-full h-full bg-[#1A0505] rounded-[14px] overflow-hidden flex flex-row px-8 py-4 items-center gap-8 justify-between">
            {/* Red Swirl Background */}
            <div className="absolute inset-0 opacity-80 mix-blend-screen pointer-events-none">
                <div className="absolute -top-1/2 -left-1/4 w-[150%] h-[200%] rounded-full border-[40px] border-red-600/20 blur-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-red-600/20 to-transparent blur-xl" />
            </div>

            {/* Current Bid Area */}
            <div className="z-10 flex-1 bg-white/5 rounded-2xl p-4 px-6 border border-white/10 flex flex-col justify-center shadow-xl backdrop-blur-sm relative overflow-hidden h-full">
               <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
               <span className="text-yellow-500/80 text-[10px] font-black uppercase tracking-[0.25em] mb-1">Current Bid</span>
               
               <div className="text-5xl font-black text-white tracking-tighter flex items-end leading-none">
                  <span className="text-2xl mb-1 opacity-50 mr-1">₹</span>
                  <AnimatedNumber value={currentBid} />
                  <span className="text-2xl mb-1 opacity-50 ml-1">L</span>
               </div>
            </div>

            {/* Highest Bidder Area */}
            {bidderTeam ? (
               <motion.div 
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="z-10 flex-[0.8] bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-4 flex flex-row items-center justify-start gap-4 shadow-[0_10px_30px_rgba(255,170,0,0.2)] h-full"
               >
                  <div className="text-5xl drop-shadow-md">{bidderTeam.logo}</div>
                  <div className="flex flex-col">
                     <span className="text-[#1A0505]/60 text-[9px] font-black uppercase tracking-[0.25em] mb-1">Highest Bidder</span>
                     <span className="text-[#1A0505] font-black text-xl uppercase tracking-wider leading-tight line-clamp-2">{bidderTeam.name}</span>
                  </div>
               </motion.div>
            ) : (
               <div className="z-10 flex-[0.8] bg-white/5 rounded-2xl p-4 flex flex-row items-center justify-start gap-4 border border-dashed border-white/20 opacity-60 h-full">
                  <div className="w-10 h-10 shrink-0 rounded-full border-2 border-dashed border-white/30 animate-[spin_4s_linear_infinite]" />
                  <div className="flex flex-col">
                     <span className="text-white/50 text-[9px] font-black uppercase tracking-[0.25em] mb-1">Highest Bidder</span>
                     <span className="text-white font-black text-base uppercase tracking-wider">Awaiting Bids</span>
                  </div>
               </div>
            )}
          </div>
       </motion.div>
      
    </motion.div>
  );
}
