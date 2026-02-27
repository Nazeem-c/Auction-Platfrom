import { Player, Team } from "@/types/auction";
import { motion } from "framer-motion";

interface Props {
  player: Player;
  currentBid: number;
  bidderTeam: Team | undefined;
  timer: number;
}

export default function PlayerSlide({ player, currentBid, bidderTeam, timer }: Props) {
  const statKeys = Object.keys(player.stats);

  return (
    <motion.div
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-5xl flex gap-8"
    >
      {/* Player Image */}
      <div className="relative w-[340px] h-[440px] shrink-0 rounded-2xl overflow-hidden glow-gold">
        <img src={player.image} alt={player.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">{player.category}</span>
          <h2 className="text-4xl font-display font-bold leading-tight mt-1">{player.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">{player.role} · {player.country} · {player.age} yrs</p>
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-center gap-6">
        {/* Bid Display */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Current Bid</p>
              <motion.p
                key={currentBid}
                initial={{ scale: 1.2, color: "hsl(45 100% 70%)" }}
                animate={{ scale: 1, color: "hsl(45 100% 55%)" }}
                className="text-6xl font-display font-bold text-primary"
              >
                ₹{currentBid}L
              </motion.p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Base Price</p>
              <p className="text-xl font-display font-semibold text-muted-foreground">₹{player.basePrice}L</p>
            </div>
          </div>
          {bidderTeam && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 bg-muted rounded-xl px-4 py-3"
            >
              <span className="text-2xl">{bidderTeam.logo}</span>
              <div>
                <p className="text-sm font-semibold">{bidderTeam.name}</p>
                <p className="text-xs text-muted-foreground">Highest Bidder</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Stats */}
        <div className="glass rounded-2xl p-6">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Player Stats</p>
          <div className="grid grid-cols-3 gap-3">
            {statKeys.map((key) => (
              <div key={key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="capitalize text-muted-foreground">{key}</span>
                  <span className="font-semibold">{player.stats[key]}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full gradient-gold rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${player.stats[key]}%` }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timer Warning */}
        {timer <= 5 && timer > 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <span className="text-destructive font-display text-3xl font-bold animate-pulse">
              ⏰ Going in {timer}...
            </span>
          </motion.div>
        )}
        {timer === 0 && (
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
            <span className="text-primary font-display text-3xl font-bold">
              {bidderTeam ? "🔨 SOLD!" : "❌ TIME UP"}
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
