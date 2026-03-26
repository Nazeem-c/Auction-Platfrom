import { motion } from "framer-motion";
import { Download, X, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { toast } from "sonner";
import { Team, Player } from "@/types/auction";
import { exportToPdf, exportSquadPoster } from "@/lib/pdfExport";
import { Loader2 } from "lucide-react";

interface Props {
  team: Team;
  players: Player[];
  onClose: () => void;
  autoExport?: boolean;
}

export function SquadPreview({ team, players, onClose, autoExport = false }: Props) {
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (autoExport) {
      handleExport().then(onClose);
    }
  }, [autoExport]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Use the stable programmatic export to ensure zero clipping and perfect alignment
      // This is the "Alternative" that bypasses html2canvas layout issues
      await exportSquadPoster(team, players);
      toast.success("Squad poster exported (Stable Version)!");
    } catch (err) {
      console.error("Export failed:", err);
      toast.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const SquadContent = ({ isStatic = false }: { isStatic?: boolean }) => {
    const iconP = players.find(p => p.name === team.iconPlayerName);
    return (
       <div 
         className={`relative flex flex-col bg-white overflow-hidden ${isStatic ? 'w-[1122px] h-[793px] p-12' : 'w-full p-10'}`}
         style={isStatic ? { minHeight: '793px', maxHeight: '793px' } : {}}
       >
         {/* Background Aesthetics */}
         <div className="absolute inset-0 pointer-events-none">
            {/* Tech Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #fbbf24 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
         </div>

         <div className="relative z-10 flex flex-col h-full">
            {/* Design top bar */}
            <div className="flex items-start justify-between shrink-0 mb-12">
               <div className="flex items-center gap-10">
                  <div className="rounded-full overflow-hidden border flex items-center justify-center shadow-lg w-24 h-24 bg-white border-slate-100">
                     <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain scale-150" />
                  </div>
                  <div>
                     <h1 className="font-display font-black tracking-tighter leading-none mb-2 uppercase text-6xl text-slate-900">
                        SQUAD <span className="text-yellow-600">LIST</span>
                     </h1>
                     <p className="font-black uppercase tracking-[0.4em] text-xl text-slate-400">
                       {team.name} <span className="mx-2 opacity-30">|</span> MSL 2026
                     </p>
                  </div>
               </div>
               <div className="text-right">
                  <div className="bg-yellow-500 text-black px-4 py-1 rounded-bl-xl font-black uppercase text-xs tracking-widest shadow-sm">
                    Official Squad Entry
                  </div>
               </div>
            </div>

            {/* Player Grid - Left aligned as requested */}
            <div className={`${isStatic ? '' : 'flex-1 overflow-y-auto pr-2 custom-scrollbar'}`}>
              <div className="flex flex-wrap gap-x-8 gap-y-10 justify-start px-4">
                {/* Icon Player */}
                {players.filter(p => p.isIcon).map(p => (
                  <div key={p.id} className="flex flex-col items-center w-28 h-auto">
                     <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl bg-slate-50 border-4 border-yellow-500 group">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10" />
                        <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                        <div className="absolute bottom-4 left-0 right-0 z-20 text-center">
                           <span className="font-black px-4 py-1.5 bg-yellow-500 text-black rounded-lg text-[10px] uppercase tracking-widest leading-none shadow-lg border border-white/30 italic">ICON PLAYER</span>
                        </div>
                        {/* Golden Sweep Effect */}
                        <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
                           <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/10 via-transparent to-transparent opacity-50" />
                        </div>
                     </div>
                      <div className="mt-5 text-center flex flex-col items-center">
                         <div className="h-10 flex items-center justify-center">
                            <p className="font-black uppercase text-[15px] text-slate-900 leading-tight text-center">
                               {p.name}
                            </p>
                         </div>
                         {/* Player Details for icon - High visibility for PDF Capture */}
                         {(p.jerseySize || p.phone) && (
                           <div className="mt-2 flex flex-col items-center gap-1.5 min-h-[44px]">
                             {p.jerseySize && (
                               <div className="bg-slate-900 text-white px-3 py-1 rounded-md text-[11px] font-black uppercase leading-none shadow-md">
                                 SIZE: {p.jerseySize}
                               </div>
                             )}
                             {p.phone && (
                               <div className="text-slate-700 text-[10px] font-black uppercase leading-none bg-slate-50 px-1.5 py-0.5 rounded shadow-sm border border-slate-100">
                                 PH: {p.phone}
                               </div>
                             )}
                           </div>
                         )}
                      </div>
                  </div>
                ))}

               {/* Other Players */}
               {players.filter(p => !p.isIcon).map((p) => (
                 <div key={p.id} className="flex flex-col items-center w-24">
                    <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-md bg-slate-50 border border-slate-100 group transition-all duration-300">
                       <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                       <div className="absolute bottom-2 left-0 right-0 z-20 text-center px-1">
                          <span className="font-black px-2 py-0.5 rounded text-[7px] uppercase tracking-tighter bg-yellow-500 text-black leading-none block truncate">{p.role}</span>
                       </div>
                    </div>
                     <div className="mt-4 text-center flex flex-col items-center">
                        <div className="flex items-center justify-center mt-1">
                           <p className="font-black uppercase text-[11px] text-slate-900 leading-tight text-center">
                              {p.name}
                           </p>
                        </div>
                        <p className="font-black uppercase tracking-widest mt-1 text-[10px] text-yellow-600">₹{p.soldPrice}L</p>
                        {/* Jersey and Phone - High visibility for PDF Capture */}
                        {(p.jerseySize || p.phone) && (
                          <div className="mt-2 flex flex-col items-center gap-1 min-h-[36px]">
                             {p.jerseySize && (
                               <div className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase leading-none shadow-sm">
                                 SIZE: {p.jerseySize}
                               </div>
                             )}
                             {p.phone && (
                               <div className="text-slate-700 text-[9px] font-black uppercase leading-none bg-slate-50 px-1 rounded border border-slate-100">
                                 PH: {p.phone}
                               </div>
                             )}
                          </div>
                        )}
                     </div>
                 </div>
               ))}
              </div>
            </div>

            {/* Footer Branding & Watermarks */}
            <div className="mt-auto pt-10 flex justify-between items-end border-t border-slate-100">
               <div className="flex items-center gap-4 opacity-50">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-200 p-2">
                     <img src="/Logo-light.svg" className="w-full h-full object-contain" alt="MSL" />
                  </div>
                  <div>
                     <p className="font-black uppercase tracking-[0.4em] text-[10px] text-slate-400">MAHI SUPER LEAGUE OFFICIAL</p>
                     <p className="font-bold text-[8px] text-slate-300 uppercase tracking-widest mt-0.5">Official Squad Certification 2026</p>
                  </div>
               </div>

                {/* WhatsApp Inquiry Button - Only in footer for Export or when specified */}
                <div className="flex-1 flex justify-center pb-6 px-4">
                   <a 
                     href="https://wa.me/918086575836?text=Hi%20Nazeem,%20I%20have%20an%20enquiry%20regarding%20MSL%202026" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-[#25D366] text-white px-8 py-3.5 rounded-2xl flex items-center gap-2 shadow-xl hover:brightness-110 transition-all no-underline"
                  >
                    <span className="font-black uppercase text-[13px] tracking-widest">CONNECT WITH ADMIN ON WHATSAPP</span>
                  </a>
               </div>
               
               <div className="text-right opacity-30">
                  <p className="font-black uppercase tracking-widest mb-1 text-[10px] text-slate-400 leading-none">Authenticated Registry</p>
                  <p className="font-mono font-bold text-[9px] text-slate-300">{new Date().toLocaleDateString('en-GB')}</p>
               </div>
            </div>
            
            {/* Background Big Watermark */}
            <div className="absolute bottom-6 right-6 opacity-[0.03] pointer-events-none select-none">
               <span className="text-9xl font-black text-slate-900 uppercase tracking-tighter leading-none">MSL</span>
            </div>
         </div>
      </div>
    );
  };

  if (autoExport) {
    return (
      <div className="fixed -left-[5000px] top-0">
        <div id="squad-poster-export" className="w-[1122px] h-[793px] bg-white flex flex-col">
          <SquadContent isStatic={true} />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4">
      {/* Floating Controls Outside the White Container */}
      <div className="w-full max-w-6xl flex justify-between items-center mb-4 px-2">
         <div className="flex items-center gap-3">
            <div className="bg-yellow-500 text-black px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest shadow-lg">
               Squad Preview
            </div>
         </div>
         <div className="flex items-center gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="h-10 px-6 gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white border-none rounded-full shadow-xl font-bold transition-all hover:scale-105"
            >
              {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={18} />}
              {isExporting ? "GENERATING..." : "EXPORT PDF"}
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md"
            >
              <X size={20} />
            </Button>
         </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-6xl max-h-[85vh] bg-white rounded-3xl overflow-hidden shadow-2xl relative flex flex-col font-display border border-slate-200"
      >
        {/* Visible Content Area */}
        <div className="h-full flex flex-col overflow-y-auto">
           <SquadContent />
        </div>

        {/* Hidden Container for Export */}
        <div className="fixed -left-[5000px] top-0">
          <div id="squad-poster-export" className="w-[1122px] h-[793px] bg-white flex flex-col">
             <SquadContent isStatic={true} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
