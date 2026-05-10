import { motion } from "framer-motion";
import { BidEntry } from "@/types/auction";
import { useMemo } from "react";
import { SafeImage } from "./SafeImage";

interface Props {
  bid: BidEntry;
  teamLogo: string;
  teamColor: string;
}

export default function BidToast({ bid, teamLogo, teamColor }: Props) {
  // Generate random trajectories for the float animation
  const randomX = useMemo(() => (Math.random() - 0.5) * 600, []);
  const randomY = useMemo(() => -300 - Math.random() * 400, []);
  const randomRot = useMemo(() => (Math.random() - 0.5) * 30, []);

  return (
    <motion.div
      initial={{ y: 200, x: 0, opacity: 0, scale: 0.5, rotate: 0 }}
      animate={{ 
        y: [200, -50, randomY], 
        x: [0, randomX * 0.2, randomX],
        opacity: [0, 1, 0], 
        scale: [0.5, 1.1, 0.8],
        rotate: [0, randomRot * 0.3, randomRot]
      }}
      transition={{
        duration: 4,
        times: [0, 0.15, 1], // Pops in fast (first 15%), then floats away slowly while fading (remaining 85%)
        ease: ["easeOut", "easeInOut"]
      }}
      className="absolute bottom-10 left-1/2 -ml-[190px] pointer-events-none"
    >
      {/* Outer glow ring */}
      <div
        className="relative rounded-[2rem] p-[2px]"
        style={{
          background: `linear-gradient(135deg, hsl(${teamColor}), hsl(${teamColor} / 0.3), hsl(${teamColor}))`,
          boxShadow: `0 0 60px hsl(${teamColor} / 0.5), 0 0 120px hsl(${teamColor} / 0.2)`,
        }}
      >
        <div className="bg-[#050505]/95 backdrop-blur-xl rounded-[1.85rem] px-8 py-5 flex items-center gap-6 min-w-[380px]">
          {/* Team Logo */}
          <motion.div
            initial={{ rotate: -20, scale: 0.5 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
            className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 p-2 flex items-center justify-center shrink-0 overflow-hidden"
          >
            <SafeImage src={teamLogo} alt={bid.teamName} className="w-full h-full object-contain" />
          </motion.div>

          {/* Divider */}
          <div
            className="w-px h-12 rounded-full opacity-30"
            style={{ background: `hsl(${teamColor})` }}
          />

          {/* Info */}
          <div className="flex-1">
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 }}
              className="text-[11px] font-black uppercase tracking-[0.25em] mb-0.5 flex items-center gap-2"
              style={{ color: `hsl(${teamColor})` }}
            >
              Highest Bid <span className="text-white/20 text-[9px] font-bold">[{bid.playerDisplayId}]</span>
            </motion.p>
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.16 }}
              className="text-white font-black text-xl leading-tight"
            >
              {bid.teamName}
            </motion.p>
          </div>

          {/* Bid Amount */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 350, damping: 14, delay: 0.2 }}
            className="text-right"
          >
            <span
              className="text-4xl font-black leading-none"
              style={{ color: `hsl(${teamColor})` }}
            >
              ₹{bid.amount}
            </span>
            <span className="text-lg font-black text-white/50 ml-1">L</span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
