import { Player, Team } from "@/types/auction";
import { motion, AnimatePresence, useSpring, useTransform } from "framer-motion";
import { SafeImage } from "./SafeImage";
import { useAuctionStore } from "@/store/auctionStore";
import { useEffect, useState } from "react";

interface Props {
  player: Player;
  currentBid?: number;
  bidderTeam?: Team;
  previewMode?: boolean;
  showContact?: boolean;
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

// Helper to create circular status text
function CircularStamp({ 
  text, 
  logo, 
  color = "yellow", 
  logoBg = "bg-black/40" 
}: { 
  text: string; 
  logo?: string; 
  color?: "yellow" | "red";
  logoBg?: string;
}) {
  const isRed = color === "red";
  const textColor = isRed ? "fill-red-500" : "fill-yellow-400";
  const borderColor = isRed ? "border-red-500" : "border-yellow-400";
  const shadowColor = isRed ? "shadow-[0_0_50px_rgba(220,38,38,0.4)]" : "shadow-[0_0_50px_rgba(234,179,8,0.4)]";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 2, rotate: 10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: "spring", damping: 15, stiffness: 150 }}
      className="relative w-48 h-48 flex items-center justify-center"
    >
      {/* Rotating Text Ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <path
          id="circlePath"
          d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0"
          fill="none"
        />
        <text className={`text-[18px] font-black uppercase tracking-[0.2em] ${textColor}`}>
          <textPath href="#circlePath" startOffset="0%">
            {text} • {text} • {text} • {text}
          </textPath>
        </text>
      </motion.svg>

      {/* Center Logo/Icon */}
      <div className={`relative w-24 h-24 rounded-full border-[4px] ${borderColor} ${logoBg} backdrop-blur-md flex items-center justify-center p-4 overflow-hidden ${shadowColor}`}>
        {logo ? (
          <SafeImage src={logo} alt="Status" className="w-full h-full object-contain" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
             <div className={`w-3 h-3 rounded-full ${isRed ? 'bg-red-500' : 'bg-yellow-400'} animate-pulse`} />
          </div>
        )}
      </div>

      {/* Outer Glow Ring */}
      <div className={`absolute inset-4 rounded-full border border-dashed ${isRed ? 'border-red-500/30' : 'border-yellow-400/30'} animate-spin-slow`} />
    </motion.div>
  );
}

export default function PlayerSlide({ player, currentBid = 0, bidderTeam, previewMode = false, showContact = false }: Props) {
  // Enhanced Bid Animation State
  const [biddingPulse, setBiddingPulse] = useState(false);
  
  useEffect(() => {
    if (currentBid > 0) {
      setBiddingPulse(true);
      const timer = setTimeout(() => setBiddingPulse(false), 600);
      return () => clearTimeout(timer);
    }
  }, [currentBid]);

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
  const getRoleColors = (role: string, isIcon: boolean = false) => {
    if (isIcon) {
      return {
        bgGlow1: "bg-yellow-600/20",
        bgGlow2: "bg-yellow-400/20",
        cardOuterGradient: "from-yellow-400 via-yellow-600 to-yellow-400",
        cardInnerBg: "bg-[#1A0D00]", // Darker gold/brown instead of red
        cardInnerSwirlBorder1: "border-yellow-600/30",
        cardInnerSwirlBorder2: "border-yellow-500/20",
        cardInnerSwirlGradient: "from-yellow-600/40",
        bottomInfoGradient: "from-yellow-400 via-yellow-500 to-orange-500",
        bottomInfoTopFade: "from-[#1A0D00]",
        nameColor1: "text-[#1A0D00]",
        nameColor2: "text-yellow-900",
        statsBg: "bg-[#1A0D00]/5",
        statsBorder: "border-[#1A0D00]/10",
        statsTextColor1: "text-[#1A0D00]/50",
        statsTextColor2: "text-[#1A0D00]",
        cornerColor: "bg-[#1A0D00]",
        pillBg: "bg-black",
        pillText: "text-yellow-500",
      };
    }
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

  const colors = getRoleColors(player.role, player.isIcon);

  return (
    <motion.div
      className="relative w-full h-full flex flex-col items-center justify-center gap-6 overflow-hidden bg-[#111] px-12 pb-6 pt-4"
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
    >
      <style>{`
        @keyframes sweep {
          0% { transform: translateX(-200%) skewX(-15deg); }
          100% { transform: translateX(300%) skewX(-15deg); }
        }
        .animate-sweep {
          animation: sweep 4s infinite ease-in-out;
        }
        @keyframes sweep-gold {
          0% { transform: translateX(-150%) skewX(-15deg); opacity: 0; }
          50% { opacity: 0.8; }
          100% { transform: translateX(150%) skewX(-15deg); opacity: 0; }
        }
        .animate-sweep-gold {
          animation: sweep-gold 1s ease-out;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 6s infinite ease-in-out;
        }
        @keyframes shimmer-sweep {
          0% { transform: translateX(-200%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-sweep {
          animation: shimmer-sweep 3s infinite linear;
        }
      `}</style>

      <span className="text-4xl font-black text-white uppercase">{(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League - 2026").toUpperCase()}</span>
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
          className={`relative w-full h-full bg-gradient-to-b ${colors.cardOuterGradient} rounded-2xl p-[3px] shadow-[0_0_50px_rgba(234,179,8,0.2)] overflow-visible`}
        >
          {/* Moving Sweep Highlight */}
          <div className="absolute inset-0 overflow-hidden rounded-[14px]">
             <div className="absolute inset-y-0 w-32 bg-white/10 blur-2xl animate-sweep pointer-events-none z-10" />
          </div>

          {/* New Lumisense Elements */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-[14px]">
             {/* 1. Intense Background Bloom */}
             <div className="absolute inset-0 bg-yellow-500/10 animate-pulse mix-blend-overlay" />
             
             {/* 2. Top & Bottom Shimmer Trails */}
             <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-yellow-300 to-transparent animate-shimmer-sweep shadow-[0_0_10px_rgba(234,179,8,1)]" />
             <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-yellow-300 to-transparent animate-shimmer-sweep [animation-delay:1.5s] shadow-[0_0_10px_rgba(234,179,8,1)]" />
          </div>

          {/* Inner Dark Area */}
          <div className={`relative w-full h-full ${colors.cardInnerBg} rounded-[14px] overflow-hidden flex flex-row`}>
            
            {/* Swirl / Abstract background pattern inside card */}
            <div className="absolute inset-0 opacity-80 mix-blend-screen pointer-events-none">
                <motion.div 
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className={`absolute -bottom-1/2 -left-1/4 w-[100%] h-[200%] rounded-full border-[60px] ${colors.cardInnerSwirlBorder1} blur-3xl`} 
                />
                <motion.div 
                  animate={{ opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className={`absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l ${colors.cardInnerSwirlGradient} to-transparent blur-2xl`} 
                />
            </div>

            {/* Left Box: Player Image */}
            <div className="relative w-[45%] h-full flex items-end justify-center z-20">
               <motion.div
                 initial={{ opacity: 0, scale: 0.85, x: -50 }}
                 animate={{ opacity: 1, scale: 1, x: 0 }}
                 transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                 className="relative w-full h-[120%] -mb-2 pointer-events-none flex items-end justify-center drop-shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
               >
                <motion.div 
                  layoutId={`player-image-${player.id}`}
                  className="w-full aspect-[4/5] bg-card/40 rounded-3xl overflow-hidden border-2 border-gold/30 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] relative group"
                >
                <SafeImage 
                  src={player.image} 
                  className="w-full h-full object-cover object-top transition-all duration-700 group-hover:scale-105" 
                  alt={player.name} 
                />
                </motion.div>
               </motion.div>
               {/* Fade from side to blend image with right side */}
               <div className={`absolute inset-y-0 right-0 w-32 bg-gradient-to-r from-transparent to-${colors.cardInnerBg.replace('bg-', '')} z-10`} />

            </div>

            {/* Right Box: Info & Stats */}
            <motion.div 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className={`relative w-[55%] h-full bg-gradient-to-br ${colors.bottomInfoGradient} p-10 flex flex-col justify-center z-40 shadow-[-20px_0_40px_rgba(0,0,0,0.4)]`}>
              
              {/* Top edge fade of the info box */}
              <div className={`absolute top-0 left-0 right-0 h-10 bg-gradient-to-b ${colors.bottomInfoTopFade} to-transparent opacity-20 pointer-events-none`} />

              {/* Top Right Broadcast logo / position indicator */}
              <div className="absolute top-8 right-8 z-40 flex flex-col items-end">
                  
                  <span className="text-[11px] font-black text-[#1A0505]/60 tracking-widest uppercase mb-1.5 text-right">Position</span>
                  <div className={`${colors.pillBg} ${colors.pillText} font-black px-4 py-1.5 text-sm tracking-widest rounded-sm shadow-sm flex items-center gap-2`}>
                      {player.isIcon && <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />}
                      {player.isIcon ? "ICON PLAYER" : pillText}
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
                  className={`flex items-center gap-3 ${colors.nameColor1} font-black text-sm md:text-base tracking-widest uppercase py-4 border-t border-[#1A0505]/10`}
                >
                  <span>{player.role}</span>
                  {player.previousTeam && player.previousTeam !== "None" && (
                    <>
                      <span className="opacity-30">•</span>
                      <span>Ex-{player.previousTeam}</span>
                    </>
                  )}
                </motion.div>

                {showContact && player.phone && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55 }}
                    className={`mt-2 flex items-center gap-2 ${colors.nameColor1} font-black text-xs tracking-[0.2em] uppercase`}
                  >
                    <span className="opacity-50">Contact:</span>
                    <span className="bg-[#1A0505] text-white px-2 py-0.5 rounded text-[10px]">{player.phone}</span>
                  </motion.div>
                )}

                {/* Player Stats Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="grid grid-cols-6 gap-2 mb-2 pb-2"
                >
                  {stats.map((s, i) => (
                    <motion.div 
                      key={s.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.7 + (i * 0.05) }}
                      className={`flex flex-col items-center justify-center ${colors.statsBg} rounded-xl border ${colors.statsBorder} p-3 py-4 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] transition-transform hover:scale-105`}
                    >
                       <span className={`text-[10px] font-black ${colors.statsTextColor1} uppercase tracking-widest mb-1`}>{s.label}</span>
                       <span className={`text-2xl font-black ${colors.statsTextColor2} leading-none`}>{s.value}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>


            </div>
            
          

            {/* SOLD / UNSOLD Stamps — top-left of the full card */}
            {!previewMode && (
              <AnimatePresence>
                {player.status === "sold" && player.soldPrice && (
                  <motion.div
                    key="sold-stamp"
                    className="absolute top-4 left-4 z-50 pointer-events-none"
                  >
                    <CircularStamp 
                      text={`SOLD • ${bidderTeam?.name || 'SOLD'}`} 
                      logo={bidderTeam?.logo} 
                      color="yellow" 
                    />
                  </motion.div>
                )}
                {player.status === "unsold" && (
                  <motion.div
                    key="unsold-stamp"
                    className="absolute top-4 left-4 z-50 pointer-events-none"
                  >
                    <CircularStamp 
                      text="UNSOLD • UNSOLD • UNSOLD" 
                      color="red" 
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            )}

        </motion.div>
      </div>

      {/* 2. Bid Details Container (Bottom Horizontal Bar) */}
      {!previewMode && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full max-w-[1000px] h-[16vh] shrink-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-500 rounded-2xl p-[3px] shadow-[0_10px_40px_rgba(255,170,0,0.15)] z-10 transition-shadow duration-500 ${biddingPulse ? 'shadow-[0_0_80px_rgba(234,179,8,0.4)]' : ''}`}
        >
           <div className="relative w-full h-full bg-[#1A0505] rounded-[14px] overflow-hidden flex flex-row px-8 py-4 items-center gap-8 justify-between">
              {/* Red Swirl Background */}
              <div className="absolute inset-0 opacity-80 mix-blend-screen pointer-events-none">
                  <div className="absolute -top-1/2 -left-1/4 w-[150%] h-[200%] rounded-full border-[40px] border-red-600/20 blur-2xl" />
                  <div className="absolute inset-0 bg-gradient-to-t from-red-600/20 to-transparent blur-xl" />
              </div>

              {/* Current Bid Area */}
              <motion.div 
                key={`${player.id}-${currentBid}`}
                initial={{ scale: 1 }}
                animate={biddingPulse ? { 
                  scale: [1, 1.15, 1],
                  rotate: [0, -1, 1, 0]
                } : {}}
                transition={{ duration: 0.6, ease: "backOut" }}
                className="z-10 flex-1 bg-white/5 rounded-2xl p-4 px-6 border border-white/10 flex flex-col justify-center shadow-xl backdrop-blur-sm relative overflow-hidden h-full"
              >
                 <motion.div 
                  initial={{ opacity: 0 }}
                  animate={biddingPulse ? { opacity: [0, 1, 0] } : { opacity: 0.1 }}
                  className="absolute inset-0 bg-yellow-500/30 pointer-events-none" 
                 />

                 {/* Gold Sweep on change */}
                 {biddingPulse && (
                   <div className="absolute inset-0 overflow-hidden">
                      <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent animate-sweep-gold" />
                   </div>
                 )}

                 <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                 <span className="text-yellow-500/80 text-[10px] font-black uppercase tracking-[0.25em] mb-1">Current Bid</span>
                 
                 <div className="text-5xl font-black text-white tracking-tighter flex items-end leading-none">
                    <span className="text-2xl mb-1 opacity-50 mr-1">₹</span>
                    <div className="relative">
                      <AnimatedNumber value={currentBid} />
                      <AnimatePresence>
                        {biddingPulse && (
                          <motion.span
                            initial={{ opacity: 0.5, y: 0, scale: 1 }}
                            animate={{ opacity: 0, y: -50, scale: 1.5 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 text-yellow-500 pointer-events-none"
                          >
                            <AnimatedNumber value={currentBid} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                 </div>
              </motion.div>

              {/* Highest Bidder Area */}
              {bidderTeam ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="z-10 flex-[0.8] bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-4 flex flex-row items-center justify-start gap-4 shadow-[0_10px_30px_rgba(255,170,0,0.2)] h-full"
                  >
                     <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center shadow-inner shrink-0 border border-black/5 overflow-hidden">
                        <SafeImage src={bidderTeam.logo} alt={bidderTeam.name} className="w-full h-full object-contain" />
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[#1A0505]/60 text-[9px] font-black uppercase tracking-[0.25em] mb-1">Highest Bidder</span>
                        <span className="text-[#1A0505] font-black text-xl uppercase tracking-wider leading-tight line-clamp-2">{bidderTeam.name}</span>
                     </div>
                  </motion.div>
              ) : (
                 <div className="z-10 flex-[0.8] bg-white/5 rounded-2xl p-4 flex flex-row items-center justify-start gap-4 border border-dashed border-white/20 opacity-60 h-full">
                    <div className="w-[12%] aspect-square rounded-xl overflow-hidden bg-white/10 p-1 flex items-center justify-center border border-white/20">
                    <SafeImage src={player.image} alt="Team" className="w-full h-full object-contain" />
                  </div>
                    <div className="flex flex-col">
                       <span className="text-white/50 text-[9px] font-black uppercase tracking-[0.25em] mb-1">Highest Bidder</span>
                       <span className="text-white font-black text-base uppercase tracking-wider">Awaiting Bids</span>
                    </div>
                 </div>
              )}
            </div>
         </motion.div>
      )}
      
      <div className="absolute bottom-6 left-8 flex items-center gap-4 text-white/10 font-black uppercase tracking-[0.5em] text-[10px] z-20">
        <span>{(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span>Live Presentation</span>
        <div className="w-1 h-1 rounded-full bg-white/10" />
        <span className="opacity-50">© <span className="text-yellow-500/80">{useAuctionStore.getState().settings?.organizingCommittee || "ENZEE CREATIONS"}</span></span>
      </div>
    </motion.div>
  );
}
