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
      desc: `ഓരോ ടീമിലും ഐക്കൺ പ്ലെയർ ഉൾപ്പെടെ ${settings.maxPlayersPerTeam} കളിക്കാർ ഉണ്ടായിരിക്കണം.`,
      eng: `Each team must have ${settings.maxPlayersPerTeam} players including Icon Player.`,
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
    },
    {
      icon: <ShieldCheck className="text-cyan-400" size={32} />,
      title: "വിക്കറ്റ് കീപ്പർ നിർബന്ധം | Mandatory WK",
      desc: "ഓരോ ടീമിലും ഒരു വിക്കറ്റ് കീപ്പർ നിർബന്ധമായും ഉണ്ടായിരിക്കണം.",
      eng: "Each team must have at least one Wicket Keeper in the squad.",
      color: "from-cyan-500/20 to-blue-500/10"
    }
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-5 pt-2"
    >
      {rules.map((rule, idx) => (
        <motion.div
          key={idx}
          variants={item}
          className="relative group flex items-start gap-4 py-2 border-b border-white/5 last:border-0"
        >
          <div className={`shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${rule.color} flex items-center justify-center border border-white/10 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            {rule.icon}
          </div>
          
          <div className="flex flex-col min-w-0">
            <h4 className="font-black text-base text-white mb-0.5 tracking-tight uppercase leading-none">
              {rule.title}
            </h4>
            <p className="text-yellow-400 text-sm font-bold leading-snug mb-0.5">
              {rule.desc}
            </p>
            <p className="text-[10px] text-white/40 font-black uppercase tracking-widest leading-none">
              {rule.eng}
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
