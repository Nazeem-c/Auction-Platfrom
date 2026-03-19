import { motion } from "framer-motion";
import { Timer, Monitor, Users, BookOpen, Gavel, FileSpreadsheet, Presentation, Layers, CalendarClock, Table, HeartHandshake, ChevronRight } from "lucide-react";

const flowSteps = [
  { id: "timer", icon: <Timer size={20} />, label: "Timer", desc: "Countdown before start" },
  { id: "welcome", icon: <Monitor size={20} />, label: "Welcome", desc: "Intro screen & Title" },
  { id: "teams", icon: <Users size={20} />, label: "Teams", desc: "Team logo reveal" },
  { id: "rules", icon: <BookOpen size={20} />, label: "Rules", desc: "Bidding guidelines" },
  { id: "auction", icon: <Gavel size={20} />, label: "Auction", desc: "Live bidding process", intense: true },
  { id: "balance", icon: <FileSpreadsheet size={20} />, label: "Balance Sheet", desc: "Live budget tracking", sub: true },
  { id: "squad", icon: <Presentation size={20} />, label: "Squads", desc: "Sold player gallery" },
  { id: "pooling", icon: <Layers size={20} />, label: "Pooling", desc: "Round 2 grouping" },
  { id: "fixture-rev", icon: <CalendarClock size={20} />, label: "Fixture Reveal", desc: "Match reveal animation" },
  { id: "fixtures", icon: <Table size={20} />, label: "Whole Fixture", desc: "Complete draw table" },
  { id: "thankyou", icon: <HeartHandshake size={20} />, label: "Thank You", desc: "Closing credits" },
];

export default function AuctionFlow() {
  return (
    <div className="bg-card/50 border border-white/10 rounded-2xl p-8 shadow-inner overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4">
         <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em] border border-white/5 px-2 py-1 rounded">Workflow Blueprint v1.0</span>
      </div>

      <div className="relative flex flex-wrap gap-y-12 gap-x-4 items-start justify-center pt-8">
        {flowSteps.map((step, idx) => (
          <div key={step.id} className="flex items-center group">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`relative flex flex-col items-center gap-3 w-32 ${step.sub ? 'mt-8' : ''}`}
            >
              {/* Wireframe Box */}
              <div className={`
                w-16 h-16 rounded-xl flex items-center justify-center border-2 transition-all duration-300
                ${step.intense 
                  ? 'bg-primary/20 border-primary shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                  : 'bg-white/5 border-white/10 group-hover:border-white/30'}
                relative z-10
              `}>
                <div className={`${step.intense ? 'text-primary' : 'text-white/60 group-hover:text-white'}`}>
                  {step.icon}
                </div>
                
                {/* Connector for sub-steps (Balance Sheet) */}
                {step.sub && (
                  <div className="absolute -top-8 left-1/2 w-[2px] h-8 bg-white/10" />
                )}
              </div>

              <div className="text-center">
                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${step.intense ? 'text-primary' : 'text-white/80'}`}>
                  {step.label}
                </p>
                <p className="text-[9px] text-white/30 leading-tight px-2">
                  {step.desc}
                </p>
              </div>

              {/* Step Number */}
              <div className="absolute -top-4 -right-2 text-[8px] font-black text-white/10 bg-white/5 px-1 rounded border border-white/5">
                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
              </div>
            </motion.div>

            {/* Connecting Arrow */}
            {idx < flowSteps.length - 1 && !step.sub && (
              <div className="hidden lg:flex items-center text-white/10 -mx-2 mb-16">
                <ChevronRight size={16} />
              </div>
            )}
          </div>
        ))}

        {/* Diagonal wireframe lines background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_100%)]" />
           <div className="w-[200%] h-[200%] -translate-x-1/2 -translate-y-1/2 rotate-12" 
                style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff, #fff 1px, transparent 1px, transparent 40px)' }} />
        </div>
      </div>
    </div>
  );
}
