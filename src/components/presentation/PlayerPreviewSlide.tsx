import { Player } from "@/types/auction";
import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { SafeImage } from "../SafeImage";
import { Phone, MapPin, Calendar } from "lucide-react";

interface Props {
  player: Player;
  isStatic?: boolean;
}

export default function PlayerPreviewSlide({ player, isStatic = false }: Props) {
  const transition: any = isStatic ? { duration: 0 } : { duration: 0.8, ease: [0.16, 1, 0.3, 1] as any };
  const initialOpacity = isStatic ? 1 : 0;
  const initialScale = isStatic ? 1 : 0.9;
  const initialX = isStatic ? 0 : 20;
  const initialY = isStatic ? 0 : 30;

  // ── Static/Export Layout ─────────────────────────────────
  if (isStatic) {
    return (
      <div className="relative w-full h-full flex flex-row bg-[#050505] overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fbbf24 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* LEFT: Image — strictly 50% with padding and clipping */}
        <div className="relative w-1/2 h-full flex items-center justify-center p-10 overflow-hidden shrink-0">
          {/* Hard-clipping wrapper — image CANNOT bleed outside this */}
          {/* Hard clip using clip-path — html2canvas respects this unlike overflow-hidden+border-radius */}
          <div
            style={{
              width: '100%',
              height: '100%',
              clipPath: 'inset(0 round 24px)',
              WebkitClipPath: 'inset(0 round 24px)',
              backgroundColor: 'rgba(0,0,0,0.4)',
              position: 'relative',
            }}
          >
            <SafeImage
              src={player.image}
              className="w-full h-full object-cover object-top"
              alt={player.name}
            />
            {/* ID Badge */}
            <div style={{ position: 'absolute', top: 48, left: 48, zIndex: 20 }}>
              <div className="bg-yellow-500 text-black font-black px-5 py-2 rounded-2xl text-[11px] tracking-[0.25em] uppercase shadow-lg">
                {player.playerId || "MSL-00"}
              </div>
            </div>
            {/* Sold Price Badge */}
            {player.soldPrice && (
              <div style={{ position: 'absolute', bottom: 40, left: 40, right: 40, zIndex: 20 }}>
                <div className="bg-black border border-yellow-500/50 p-3 rounded-2xl flex justify-between items-center" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
                  <div>
                    <p className="text-[9px] font-black text-yellow-500/70 uppercase tracking-widest mb-1">Final Bid</p>
                    <p className="text-2xl font-black text-white leading-none">₹{player.soldPrice}L</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">Status</p>
                    <p className="text-sm font-black text-yellow-500 uppercase">SOLD</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Info — strictly 50%, clipped */}
        <div className="relative w-1/2 h-full flex flex-col justify-center px-16 py-12 space-y-8 overflow-hidden shrink-0">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-12 bg-yellow-500" />
              <span className="text-yellow-500 font-black text-sm uppercase tracking-[0.4em]">{player.role}</span>
            </div>
            <h1 className="font-black text-white leading-[0.9] tracking-tighter uppercase text-[68px] break-words">
              {player.name.split(' ')[0]} <br />
              <span className="text-yellow-500">{player.name.split(' ').slice(1).join(' ')}</span>
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-y-8 gap-x-10">
            <InfoItem icon={<MapPin size={18} />} label="Location" value={player.location || "N/A"} />
            <InfoItem icon={<Calendar size={18} />} label="Exp" value={(!player.previousTeam || player.previousTeam === "None") ? "New Entry" : player.previousTeam} />
            <InfoItem icon={<Phone size={18} />} label="Contact" value={player.phone || "N/A"} />
          </div>

          <div className="pt-8 border-t border-white/5">
            <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Official Player Profile</span>
            <p className="text-white/60 text-sm font-medium mt-1">"Representing with pride in {(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}"</p>
          </div>

          {/* Branding Watermark */}
          <div className="absolute bottom-10 right-10 opacity-10 pointer-events-none">
            <span className="text-9xl font-black text-white uppercase tracking-tighter leading-none select-none">{useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}</span>
          </div>
        </div>

        {/* Bottom branding */}
        <div className="absolute bottom-8 left-16 opacity-30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 p-2">
            <img src={useAuctionStore.getState().settings?.tournamentLogo || "/Logo-light.svg"} className="w-full h-full object-contain" alt="MSL" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black text-white uppercase tracking-tighter leading-none">{(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League").toUpperCase()}</span>
            <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mt-1">Official Player Certification 2026</span>
          </div>
        </div>
      </div>
    );
  }

  // ── Live UI Layout ────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: initialOpacity }}
      animate={{ opacity: 1 }}
      transition={undefined}
      className="relative w-full h-full flex flex-col items-center justify-center bg-[#050505] overflow-hidden p-8 lg:p-12"
    >
      {/* Background Aesthetics */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle, #fbbf24 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute inset-0 opacity-[0.04] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      <div className="relative z-10 w-full h-full flex flex-row items-center justify-center gap-24">
        {/* Left: Player Image */}
        <div className="relative w-[42%] h-[80%]">
          <motion.div
            initial={{ scale: initialScale, opacity: initialOpacity }}
            animate={{ scale: 1, opacity: 1 }}
            transition={transition}
            className="relative w-full h-full group"
          >
            <div className="absolute -inset-10 bg-yellow-500/20 blur-[60px] rounded-[4rem] opacity-30 group-hover:opacity-50 transition-opacity duration-700" />
            <motion.div
              layoutId={`player-image-${player.id}`}
              className="relative w-full h-full rounded-[4rem] overflow-hidden border-2 border-white/10 bg-black/40 shadow-2xl backdrop-blur-sm"
            >
              <SafeImage src={player.image} className="w-full h-full object-cover object-top" alt={player.name} />
              <div className="absolute top-10 left-10 z-20">
                <div className="bg-yellow-500 text-black font-black px-6 py-2.5 rounded-2xl text-[12px] tracking-[0.25em] uppercase shadow-lg">
                  {player.playerId || "MSL-00"}
                </div>
              </div>
              {player.soldPrice && (
                <div className="absolute bottom-8 left-8 right-8 z-20">
                  <div className="bg-black/80 backdrop-blur-xl border border-yellow-500/50 p-4 rounded-3xl flex justify-between items-center shadow-2xl">
                    <div>
                      <p className="text-[10px] font-black text-yellow-500/70 uppercase tracking-widest mb-1">Final Bid</p>
                      <p className="text-3xl font-black text-white leading-none">₹{player.soldPrice}L</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Status</p>
                      <p className="text-sm font-black text-yellow-500 uppercase">SOLD</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-yellow-500/10 to-transparent pointer-events-none" />
            </motion.div>
          </motion.div>
        </div>

        {/* Right: Info */}
        <div className="flex-1 flex flex-col justify-center space-y-16">
          <div className="space-y-4">
            <motion.div initial={{ opacity: initialOpacity, x: initialX }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="flex items-center gap-3">
              <span className="h-0.5 w-12 bg-yellow-500" />
              <span className="text-yellow-500 font-black text-sm uppercase tracking-[0.4em]">{player.role}</span>
            </motion.div>
            <motion.h1 initial={{ opacity: initialOpacity, y: initialY }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="font-black text-white leading-[0.9] tracking-tighter uppercase text-[100px]">
              {player.name.split(' ')[0]} <br />
              <span className="text-yellow-500">{player.name.split(' ').slice(1).join(' ')}</span>
            </motion.h1>
          </div>

          <motion.div initial={{ opacity: initialOpacity }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="grid grid-cols-2 gap-y-10 gap-x-16">
            <InfoItem icon={<MapPin size={18} />} label="Location" value={player.location || "N/A"} />
            <InfoItem icon={<Calendar size={18} />} label="Exp" value={(!player.previousTeam || player.previousTeam === "None") ? "New Entry" : player.previousTeam} />
            <InfoItem icon={<Phone size={18} />} label="Contact" value={player.phone || "N/A"} />
          </motion.div>

          <motion.div initial={{ opacity: initialOpacity, y: initialY }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="pt-10 border-t border-white/5">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] font-sans">Official Player Profile</span>
              <p className="text-white/60 text-sm font-medium">"Representing with pride in {(useAuctionStore.getState().settings?.tournamentName || "MSL 2026").toUpperCase()}"</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Branding Watermark */}
      <div className="absolute bottom-16 left-16 opacity-30 flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 p-3">
          <img src={useAuctionStore.getState().settings?.tournamentLogo || "/Logo-light.svg"} className="w-full h-full object-contain" alt="MSL" />
        </div>
        <div className="flex flex-col">
          <span className="text-3xl font-black text-white uppercase tracking-tighter leading-none">{(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League").toUpperCase()}</span>
          <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mt-2">Official Player Certification 2026</span>
        </div>
      </div>
      <div className="absolute bottom-16 right-16 opacity-10">
        <span className="text-9xl font-black text-white uppercase tracking-tighter leading-none select-none">{useAuctionStore.getState().settings?.tournamentAbbreviation || "MSL"}</span>
      </div>
    </motion.div>
  );
}

function InfoItem({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-yellow-500 shrink-0">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</span>
        <span className="text-lg font-bold text-white uppercase tracking-tight truncate max-w-[150px]">{value}</span>
      </div>
    </div>
  );
}
