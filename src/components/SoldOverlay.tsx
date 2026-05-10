import { motion } from "framer-motion";
import { Team } from "@/types/auction";
import { useEffect } from "react";
import confetti from "canvas-confetti";
import { SafeImage } from "./SafeImage";

interface Props {
  playerName: string;
  amount: number;
  team: Team;
}

export default function SoldOverlay({ playerName, amount, team }: Props) {
  useEffect(() => {
    // Fire confetti from both sides
    const fire = (x: number) =>
      confetti({
        particleCount: 80,
        angle: x < 0.5 ? 60 : 120,
        spread: 55,
        origin: { x, y: 0.65 },
        colors: ["#f5a623", "#f7c948", "#fff", "#e8912d"],
      });
    fire(0.15);
    fire(0.85);
    const t = setTimeout(() => { fire(0.3); fire(0.7); }, 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="text-center"
      >
        <motion.p
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-2xl font-bold uppercase tracking-[0.3em] text-primary mb-6"
        >
          Sold!
        </motion.p>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", damping: 12 }}
          className="w-32 h-32 mx-auto mb-4 bg-white/10 rounded-3xl p-4 flex items-center justify-center shadow-2xl border border-white/10"
        >
          <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
        </motion.div>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="text-5xl font-display font-bold mb-2"
        >
          {playerName}
        </motion.h2>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="text-xl text-muted-foreground mb-6"
        >
          → {team.name}
        </motion.p>

        <motion.p
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.55, type: "spring", damping: 10 }}
          className="text-7xl font-display font-bold text-primary glow-gold-intense"
        >
          ₹{amount}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
