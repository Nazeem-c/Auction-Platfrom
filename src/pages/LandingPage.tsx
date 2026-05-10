import { motion } from "framer-motion";
import { 
  Zap, 
  Presentation, 
  Download, 
  Shield, 
  BarChart3, 
  Globe, 
  ChevronRight, 
  Play,
  CheckCircle2,
  Users,
  Trophy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function LandingPage() {
  const containerVariants: any = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants: any = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 p-1.5 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-display font-black tracking-tighter uppercase text-slate-900">
              Auction<span className="text-slate-400">Platform</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#showcase" className="text-sm font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">Showcase</a>
            <a href="#features" className="text-sm font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">Features</a>
            <a href="#about" className="text-sm font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">About</a>
          </div>
        </div>
      </nav>

      <section className="relative pt-40 pb-24 px-6 overflow-hidden">
        {/* Map Background Pattern */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="absolute top-[20%] left-[10%] w-[80%] h-[60%] z-0 pointer-events-none opacity-20">
          <svg viewBox="0 0 800 400" className="w-full h-full text-slate-200">
            <path d="M150 200 Q 250 100 400 200 T 650 200" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="5,5" />
            <circle cx="150" cy="200" r="4" fill="currentColor" />
            <circle cx="400" cy="200" r="4" fill="currentColor" />
            <circle cx="650" cy="200" r="4" fill="currentColor" />
          </svg>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto text-center relative z-10"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 mb-8">
            <Trophy size={14} className="text-slate-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Tournament Excellence</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-4xl md:text-7xl font-display font-black tracking-tighter leading-[1.1] text-slate-900 mb-8 uppercase">
            PROFESSIONAL AUCTION <br/>
            FOR LOCAL LEAGUES
          </motion.h1>

          <motion.p variants={itemVariants} className="max-w-2xl mx-auto text-lg md:text-xl text-slate-500 font-medium leading-relaxed mb-12">
            The most reliable auction management system for local football and sports tournaments in Kerala.
            Streamline your player selection and fixtures with professional-grade precision.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center justify-center gap-6">
            <a 
              href="https://www.instagram.com/reels/DXOyvD2gJyV/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="h-14 px-10 rounded-full border border-slate-900 bg-slate-900 text-white flex items-center justify-center font-black text-base uppercase tracking-tight hover:bg-slate-800 transition-all gap-3 shadow-xl shadow-slate-100"
            >
              <Play size={18} fill="currentColor" />
              Watch Demo
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Statistics Row ── */}
      <section className="py-20 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <div className="space-y-1">
            <p className="text-3xl font-display font-black text-slate-900">500+</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Players</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-display font-black text-slate-900">24+</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Local Teams</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-display font-black text-slate-900">12+</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Seasons Hosted</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-display font-black text-slate-900">100%</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fair Play Sync</p>
          </div>
        </div>
      </section>

      <section id="showcase" className="py-32 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h3 className="text-slate-400 font-black uppercase tracking-[0.4em] text-xs">System Showcase</h3>
            <h2 className="text-4xl md:text-6xl font-display font-black leading-tight uppercase tracking-tighter text-slate-900">
              BUILT FOR COMMAND <br/>
              <span className="text-slate-400">& CONTROL</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ShowcaseCard 
              image="/showcase/auction.png"
              title="Auction Console"
              label="Real-time Bidding"
            />
            <ShowcaseCard 
              image="/showcase/dashboard.png"
              title="Strategic Dashboard"
              label="Budget Monitoring"
            />
            <ShowcaseCard 
              image="/showcase/tournament.png"
              title="Pooling Engine"
              label="Squad Balancing"
            />
          </div>
        </div>
      </section>

      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-left mb-24 grid md:grid-cols-2 gap-12 items-end">
            <div>
              <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-xs mb-4">Core Auction Experience</p>
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tighter text-slate-900 uppercase">
                PROFESSIONAL MANAGEMENT SUITE
              </h2>
            </div>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              Every tool you need to orchestrate a high-stakes local tournament with absolute precision and transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureCard 
              icon={<Users className="text-slate-900" />}
              title="Smarter Drafts"
              desc="Optimized player pool management designed for Kerala's regional league formats."
            />
            <FeatureCard 
              icon={<Zap className="text-slate-900" />}
              title="Live Bidding"
              desc="Real-time synchronization for auction presenters and stadium displays."
            />
            <FeatureCard 
              icon={<Trophy className="text-slate-900" />}
              title="Match Fixtures"
              desc="Automated tournament bracket and fixture generation with pool balancing logic."
            />
            <FeatureCard 
              icon={<Presentation className="text-slate-900" />}
              title="Pro Presentation"
              desc="Cinematic visual systems designed for broadcasting and stadium-scale screens."
            />
            <FeatureCard 
              icon={<Download className="text-slate-900" />}
              title="Squad Reports"
              desc="Generate professional PDF rosters and team summaries instantly."
            />
            <FeatureCard 
              icon={<Shield className="text-slate-900" />}
              title="Fair Play Logic"
              desc="Built-in validation to ensure budget compliance and squad balance rules."
            />
          </div>
        </div>
      </section>


      <section id="about" className="py-32 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-20">
          <div className="flex-1 space-y-8 text-left">
            <h3 className="text-slate-400 font-black uppercase tracking-[0.4em] text-xs">About the Platform</h3>
            <h2 className="text-4xl md:text-6xl font-display font-black leading-tight uppercase tracking-tighter text-slate-900">
              BUILT FOR THE <br/>
              KERALA SPIRIT
            </h2>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              We understand the local football ecosystem. Our platform is tailored specifically to handle the unique requirements of regional tournaments—from player drafts to automated fixture generation.
            </p>
            <ul className="grid gap-4">
              <li className="flex items-center gap-3 font-bold text-slate-700">
                <CheckCircle2 size={18} className="text-slate-900" />
                Regional League Logic
              </li>
              <li className="flex items-center gap-3 font-bold text-slate-700">
                <CheckCircle2 size={18} className="text-slate-900" />
                Real-time Bid Tracking
              </li>
              <li className="flex items-center gap-3 font-bold text-slate-700">
                <CheckCircle2 size={18} className="text-slate-900" />
                Community Driven Architecture
              </li>
            </ul>
          </div>
          <div className="flex-1">
            <div className="relative aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl group cursor-pointer border-8 border-white bg-slate-200">
              <img 
                src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=1200" 
                alt="Football Auction" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/10 group-hover:bg-slate-900/20 transition-all">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                  <Play size={24} fill="currentColor" className="text-slate-900 ml-1" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      <footer className="py-20 px-6 border-t border-slate-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xl font-display font-black tracking-tighter uppercase text-slate-900">
                Auction<span className="text-slate-400">Platform</span>
              </span>
            </div>
            <p className="text-slate-400 max-w-xs leading-relaxed text-sm">
              Professional orchestration for local tournament auctions and league management.
            </p>
          </div>
          
        </div>

        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">
            © 2026 ENZEE SOLUTIONS // LOCAL TOURNAMENT PRO
          </p>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <span className="text-[10px] font-black uppercase tracking-widest">Specialized in Kerala Local Leagues</span>
              <span className="hidden md:block text-slate-200">|</span>
              <a 
                href="https://portfolio-nazeem.vercel.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
              >
                Created and designed by <span className="text-slate-900">Nazeem</span>
              </a>
            </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="group p-10 rounded-[3rem] bg-white border border-slate-100 hover:border-slate-300 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500">
      <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-10 group-hover:scale-110 transition-transform shadow-sm">
        {icon}
      </div>
      <h3 className="text-2xl font-display font-black uppercase tracking-tight text-slate-900 mb-4">{title}</h3>
      <p className="text-slate-500 font-medium leading-relaxed">{desc}</p>
    </div>
  );
}

function ShowcaseCard({ image, title, label }: { image: string, title: string, label: string }) {
  return (
    <div className="group space-y-6">
      <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border-8 border-white shadow-xl shadow-slate-200/50 group-hover:-translate-y-2 transition-all duration-500">
        <img src={image} alt={title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100" />
        <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-all duration-500" />
      </div>
      <div className="px-4">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">{label}</p>
        <h4 className="text-xl font-display font-black uppercase tracking-tighter text-slate-900">{title}</h4>
      </div>
    </div>
  );
}

function MarketingItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-4 group">
      <div className="p-1 rounded-full bg-slate-100 text-slate-400 group-hover:scale-110 transition-transform">
        <CheckCircle2 size={18} />
      </div>
      <span className="text-lg font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{text}</span>
    </li>
  );
}

function StatCard({ value, label }: { value: string, label: string }) {
  return (
    <div className="p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:translate-y-[-5px] transition-transform">
      <h4 className="text-4xl font-display font-black text-slate-900 mb-1 uppercase tracking-tighter">{value}</h4>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
    </div>
  );
}
