import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { useAuctionStore } from "@/store/auctionStore";
import { User, Zap, Shield, Target, Activity } from "lucide-react";

export default function RandomizingSlide() {
  const { players } = useAuctionStore();
  const [displayPlayers, setDisplayPlayers] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDecelerating, setIsDecelerating] = useState(false);
  const timerRef = useRef<any>(null);

  // Pick some random unsold players to cycle through
  useEffect(() => {
    const unsold = players.filter(p => p.status === "unsold");
    const shuffle = [...unsold].sort(() => 0.5 - Math.random()).slice(0, 15);
    setDisplayPlayers(shuffle);
  }, [players]);

  useEffect(() => {
    if (displayPlayers.length === 0) return;
    
    let speed = 80; // Start fast
    const minSpeed = 300; // Slowest speed
    const totalTime = 2500;
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / totalTime;

      setCurrentIndex((prev) => (prev + 1) % displayPlayers.length);

      if (progress < 0.8) {
        // High speed phase
        speed = 80;
      } else {
        // Deceleration phase
        setIsDecelerating(true);
        speed = 80 + (minSpeed - 80) * ((progress - 0.8) / 0.2);
      }

      if (elapsed < totalTime) {
        timerRef.current = setTimeout(tick, speed);
      }
    };

    tick();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [displayPlayers]);

  const currentPlayer = displayPlayers[currentIndex];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#020202]">
      {/* Cinematic Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle_at_center,rgba(var(--primary-rgb),0.2)_0%,transparent_70%)] animate-pulse" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:60px_60px]" />
        
        {/* Occasional Glitch Streaks */}
        <motion.div 
          animate={{ x: [-1000, 2000], opacity: [0, 0.5, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
          className="absolute top-1/3 left-0 w-full h-[1px] bg-primary/30 blur-sm"
        />
        <motion.div 
          animate={{ x: [2000, -1000], opacity: [0, 0.3, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 5 }}
          className="absolute bottom-1/4 left-0 w-full h-[2px] bg-primary/20 blur-md"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           className="mb-12 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Zap className="text-primary w-6 h-6 animate-pulse" />
            <span className="text-primary font-black tracking-[0.5em] text-[10px] uppercase">Initiating CAL Protocol</span>
            <Zap className="text-primary w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-6xl font-display font-black text-white uppercase tracking-[0.2em] drop-shadow-[0_0_30px_rgba(var(--primary-rgb),0.4)]">
            RANDOMIZING <span className="text-primary font-black">THE</span> <span className="bg-primary text-background px-4 py-1">SPOTLIGHT</span>
          </h2>
        </motion.div>

        <div className="relative h-[500px] w-[380px]">
          {/* Layered High-Tech Borders */}
          <div className="absolute -inset-10 border border-primary/10 rounded-[4rem] animate-[spin_20s_linear_infinity] pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-primary/20 rounded-full blur-sm" />
          </div>
          <div className="absolute -inset-6 border border-primary/20 rounded-[3.5rem] animate-pulse pointer-events-none" />
          
          <div className="h-full w-full bg-black/60 backdrop-blur-3xl border-2 border-primary/30 rounded-[3rem] overflow-hidden relative shadow-[0_0_100px_rgba(var(--primary-rgb),0.2)] flex flex-col items-center justify-center">
             {/* HUD Elements */}
             <div className="absolute top-6 inset-x-8 flex justify-between items-center opacity-30">
               <div className="flex gap-1">
                 <div className="w-1 h-3 bg-primary" />
                 <div className="w-1 h-2 bg-primary/50" />
                 <div className="w-1 h-4 bg-primary" />
               </div>
               <span className="text-[8px] font-black text-primary tracking-widest">A-X26.SYNC</span>
             </div>

             <AnimatePresence mode="popLayout">
               {currentPlayer ? (
                 <motion.div
                   key={currentPlayer.id}
                   initial={{ y: 50, opacity: 0, scale: 0.9, filter: "brightness(2) blur(10px)" }}
                   animate={{ y: 0, opacity: 1, scale: 1, filter: "brightness(1) blur(0px)" }}
                   exit={{ y: -50, opacity: 0, scale: 0.9, filter: "brightness(0.5) blur(10px)" }}
                   transition={{ duration: 0.1, ease: "linear" }}
                   className="flex flex-col items-center gap-8"
                 >
                   <div className="relative">
                     <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
                     <div className="w-56 h-56 rounded-full border-4 border-primary/50 p-2 relative z-10 bg-black/40">
                       <div className="w-full h-full rounded-full overflow-hidden grayscale contrast-125 opacity-70">
                         {currentPlayer.image ? (
                            <img 
                              src={currentPlayer.image} 
                              className="w-full h-full object-cover" 
                              alt="random"
                            />
                         ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted/20">
                              <User size={100} className="text-white/10" />
                            </div>
                         )}
                       </div>
                       
                       {/* Circular HUD Ring */}
                       <svg className="absolute -inset-4 w-64 h-64 -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                         <circle
                           cx="50" cy="50" r="48"
                           fill="none"
                           stroke="rgba(var(--primary-rgb), 0.3)"
                           strokeWidth="0.5"
                           strokeDasharray="4,4"
                         />
                       </svg>
                     </div>
                   </div>

                   <div className="text-center space-y-3 relative z-10">
                     <div className="flex items-center justify-center gap-2 mb-1">
                       <span className="h-px w-8 bg-primary/30" />
                       <p className="text-primary font-black tracking-[0.4em] text-[10px] uppercase">
                         {isDecelerating ? "SIGNAL LOCKED" : "DECRYPTING IDENTITY"}
                       </p>
                       <span className="h-px w-8 bg-primary/30" />
                     </div>
                     <h3 className="text-5xl font-display font-black text-white uppercase tracking-tighter drop-shadow-2xl">
                       {currentPlayer.name}
                     </h3>
                     <div className="flex items-center justify-center gap-3">
                       < Shield className="w-3 h-3 text-primary/60" />
                       <p className="text-white/60 font-black uppercase tracking-[0.2em] text-xs">
                         {currentPlayer.role}
                       </p>
                       <Target className="w-3 h-3 text-primary/60" />
                     </div>
                   </div>
                 </motion.div>
               ) : (
                 <div className="flex flex-col items-center gap-6">
                    <div className="relative w-20 h-20">
                      <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                      <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                    <p className="text-primary/60 font-black uppercase tracking-[0.2em] text-xs animate-pulse">Accessing Secure Vault</p>
                 </div>
               )}
             </AnimatePresence>

             {/* Scanning Line with Chromatic Aberration Effect */}
             <motion.div 
               animate={{ y: [-250, 250] }}
               transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
               className="absolute inset-x-0 h-[4px] z-20 pointer-events-none"
             >
               <div className="absolute inset-x-0 h-[1px] bg-red-500/30 -top-[1px]" />
               <div className="absolute inset-x-0 h-[2px] bg-primary/60 shadow-[0_0_20px_rgba(var(--primary-rgb),0.8)]" />
               <div className="absolute inset-x-0 h-[1px] bg-blue-500/30 -bottom-[1px]" />
             </motion.div>
             
             {/* Digital Noise / Grid Overlay */}
             <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('/noise.svg')] bg-repeat" />
          </div>
          
          {/* Tech Corners */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/40 -translate-x-2 -translate-y-2 rounded-tl-lg" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/40 translate-x-2 -translate-y-2 rounded-tr-lg" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/40 -translate-x-2 translate-y-2 rounded-bl-lg" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/40 translate-x-2 translate-y-2 rounded-br-lg" />
        </div>

        {/* Dynamic Status Bar */}
        <div className="mt-12 flex items-center gap-12 opacity-40">
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-black text-white/50 mb-1">STABILITY</span>
            <div className="flex gap-0.5">
              <div className="w-3 h-1 bg-primary" />
              <div className="w-3 h-1 bg-primary" />
              <div className="w-3 h-1 bg-primary/20" />
            </div>
          </div>
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="px-6 py-1 border border-primary/30 rounded-full"
          >
            <span className="text-[10px] font-black text-primary tracking-widest uppercase">Encryption Active</span>
          </motion.div>
          <div className="flex flex-col items-center">
            <span className="text-[8px] font-black text-white/50 mb-1">BANDWIDTH</span>
            <div className="flex gap-0.5">
              <div className="w-3 h-1 bg-primary" />
              <div className="w-3 h-1 bg-primary/20" />
              <div className="w-3 h-1 bg-primary/20" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Text */}
      <div className="absolute bottom-12 left-0 right-0 text-center">
         <p className="text-white/10 font-black uppercase tracking-[1em] text-[8px]">CRICKET AUCTION LEAGUE SEASON 26 AUCTION SYSTEM // CORE.OS_4.0.2</p>
      </div>
    </div>
  );
}
