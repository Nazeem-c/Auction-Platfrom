import { motion } from "framer-motion";
import { Team } from "@/types/auction";
import { SafeImage } from "../SafeImage";

interface Props {
  teams: Team[];
}

export default function WelcomeSlide({ teams }: Props) {
  // Duplicate teams for background mosaic if needed, or just use them sparingly as per reference
  const bgIcons = [...teams, ...teams].slice(0, 10);

  return (
      <div
        className="flex flex-col items-center justify-center h-screen bg-background cursor-pointer overflow-hidden relative"
      >
        {/* Floating mosaic background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...teams, ...teams, ...teams].map((team, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            const baseX = 10 + col * 22;
            const baseY = 8 + row * 35;
            return (
              <motion.div
                key={`mosaic-${team.id}-${i}`}
                className="absolute"
                style={{ left: `${baseX}%`, top: `${baseY}%` }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 0.08, 0.12, 0.08, 0],
                  scale: [0.8, 1, 1.05, 1, 0.8],
                  y: [0, -10, 0, 10, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  delay: i * 0.7,
                  ease: "easeInOut",
                }}
              >
                <div
                  className="w-28 h-28 rounded-3xl flex items-center justify-center p-4 blur-[0.5px] overflow-hidden"
                  style={{
                    background: `hsl(${team.color} / 0.15)`,
                    boxShadow: `0 0 60px hsl(${team.color} / 0.1)`,
                  }}
                >
                  <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Welcome greeting */}
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-6 z-10"
        >
          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.5em" }}
            animate={{ opacity: 1, letterSpacing: "0.3em" }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="text-sm text-primary font-display font-semibold tracking-[0.3em] uppercase mb-4"
          >
            Welcome to the
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="w-24 h-24 mb-2 mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(var(--primary),0.1)]"
          >
            <img src="/Logo-dark.svg" alt="MSL Logo" className="w-full h-full object-contain" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="text-8xl font-display font-black mb-3 tracking-tighter"
          >
            MAHI SUPER <span className="text-primary">LEAGUE</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="text-xl text-muted-foreground"
          >
            Season 2026 · Grand Tournament
          </motion.p>
        </motion.div>

        {/* Scrolling team strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="w-full overflow-hidden py-6 z-10"
        >
          <motion.div
            className="flex gap-12 items-center"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {[...teams, ...teams, ...teams, ...teams].map((team, i) => (
              <motion.div
                key={`strip-${team.id}-${i}`}
                className="flex flex-col items-center gap-3 shrink-0"
                whileHover={{ scale: 1.1 }}
              >
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center p-3 shadow-lg border border-border backdrop-blur-sm overflow-hidden"
                  style={{
                    background: `hsl(${team.color} / 0.12)`,
                    boxShadow: `0 4px 20px hsl(${team.color} / 0.15)`,
                  }}
                >
                  <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-display font-semibold text-foreground/80 whitespace-nowrap">
                  {team.name}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Pulsing wait text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.8 }}
          className="z-10 mt-8"
        >
          <motion.p
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="text-muted-foreground text-sm tracking-widest uppercase"
          >
            Waiting for auction to begin…
          </motion.p>
        </motion.div>

      
      </div>
    );
}

