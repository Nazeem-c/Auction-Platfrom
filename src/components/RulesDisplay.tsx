import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Users, Banknote, TrendingUp, RefreshCcw, ShieldCheck, AlertCircle } from "lucide-react";

export default function RulesDisplay() {
  const settings = useAuctionStore(state => state.settings);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const item = {
    hidden: { opacity: 0, x: -30, scale: 0.95 },
    show: { opacity: 1, x: 0, scale: 1, transition: { type: "spring" as const, damping: 15, stiffness: 100 } }
  };

  const rules = [
    {
      icon: <Users className="text-blue-400" size={32} />,
      title: "ടീം അംഗങ്ങൾ | Squad Requirement",
      desc: `ഓരോ ടീമിലും കുറഞ്ഞത് ${settings.maxPlayersPerTeam} കളിക്കാർ ഉണ്ടായിരിക്കണം.`,
      eng: `Each team should ideally have ${settings.maxPlayersPerTeam} players.`,
      color: "from-blue-500/20 to-indigo-500/10"
    },
    {
      icon: <Banknote className="text-green-400" size={32} />,
      title: "ലേല തുക | Budget",
      desc: `ഓരോ ടീമിനും ലേലത്തിനായി ആകെ ${settings.defaultTeamPurse} പോയിന്റ്സ് ലഭ്യമാണ്. കളിക്കാരന്റെ ഏറ്റവും കുറഞ്ഞ വില (Base Price) ${settings.defaultBasePrice} ആണ്.`,
      eng: `Total purse is ${settings.defaultTeamPurse} points. Player base price starts at ${settings.defaultBasePrice} points.`,
      color: "from-green-500/20 to-emerald-500/10"
    },
    {
      icon: <TrendingUp className="text-yellow-400" size={32} />,
      title: "ലേല വിളികൾ | Bidding Increments",
      desc: `ലേലം വിളികൾ ${settings.bidIncrement} പോയിന്റ്സ് വീതം വർദ്ധിക്കും.`,
      eng: `Bidding increases in increments of ${settings.bidIncrement} points.`,
      color: "from-yellow-500/20 to-orange-500/10"
    },
    {
      icon: <RefreshCcw className="text-red-400" size={32} />,
      title: "വിറ്റുപോകാത്ത കളിക്കാർ | Unsold Players",
      desc: "വിറ്റുപോകാത്ത കളിക്കാർ രണ്ടാം ഘട്ടത്തിൽ വീണ്ടും ലേലത്തിൽ വരും.",
      eng: "Unsold players will be re-auctioned in the second round.",
      color: "from-red-500/20 to-rose-500/10"
    }
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4"
    >
      {rules.map((rule, idx) => (
        <motion.div
          key={idx}
          variants={item}
          className={`relative group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${rule.color} p-6 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:border-white/30 hover:shadow-primary/10`}
        >
          {/* Animated Glow Border */}
          <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
             <div className="absolute inset-[-100%] bg-gradient-to-tr from-primary/20 via-transparent to-primary/20 animate-spin-slow" />
          </div>

          <div className="relative z-10 flex gap-6">
            <div className="shrink-0 w-16 h-16 rounded-2xl bg-black/40 flex items-center justify-center border border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-300">
              {rule.icon}
            </div>
            <div className="flex flex-col justify-center">
              <h4 className="font-black text-xl text-white mb-2 tracking-wide uppercase leading-tight">
                {rule.title}
              </h4>
              <p className="text-yellow-400/90 text-sm font-bold mb-1 leading-relaxed">
                {rule.desc}
              </p>
              <p className="text-[11px] text-white/40 font-black uppercase tracking-widest italic font-sans">
                {rule.eng}
              </p>
            </div>
          </div>

          {/* Decorative Corner */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-3xl pointer-events-none" />
        </motion.div>
      ))}
    </motion.div>
  );
}
