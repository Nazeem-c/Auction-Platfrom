import { motion } from "framer-motion";
import { Download, X, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { toast } from "sonner";
import { Team, Player } from "@/types/auction";
import { exportToPdf } from "@/lib/pdfExport";
import { Loader2 } from "lucide-react";

interface Props {
  team: Team;
  players: Player[];
  onClose: () => void;
}

export function SquadPreview({ team, players, onClose }: Props) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToPdf(['squad-poster-export'], `SQUAD-${team.name.toUpperCase()}.pdf`, {
        orientation: 'landscape',
        format: 'a4'
      });
      toast.success("Squad poster exported!");
    } catch (err) {
      console.error(err);
      toast.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const SquadContent = ({ isStatic = false }: { isStatic?: boolean }) => {
    return (
      <div className="relative flex flex-col w-full bg-white p-10 overflow-hidden">
         {/* Background Aesthetics */}
         <div className="absolute inset-0 pointer-events-none">
            {/* Tech Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #fbbf24 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
         </div>

         <div className="relative z-10 flex flex-col h-full">
            {/* Design top bar */}
            <div className="flex items-start justify-between shrink-0 mb-12">
               <div className="flex items-center gap-10">
                  <div className="rounded-3xl overflow-hidden border flex items-center justify-center shadow-lg w-24 h-24 bg-white border-slate-100 p-2">
                     <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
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

            {/* Player Grid */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="grid gap-x-8 gap-y-12 grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
               {/* Icon Player */}
               {(team.iconPlayerName || team.iconPlayerPhoto) && (
                 <div className="flex flex-col items-center">
                    <div className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden shadow-xl bg-slate-50 border-2 border-yellow-500/30 group">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                      <SafeImage src={team.iconPlayerPhoto || ""} alt={team.iconPlayerName} className="w-full h-full object-cover object-top" />
                      <div className="absolute bottom-4 left-0 right-0 z-20 text-center">
                         <span className="font-black px-3 py-1 bg-yellow-500 text-black rounded text-[10px] uppercase tracking-widest">ICON</span>
                      </div>
                   </div>
                   <div className="mt-4 text-center">
                      <p className="font-black leading-tight uppercase text-sm text-slate-900">{team.iconPlayerName}</p>
                   </div>
                 </div>
               )}

               {/* Other Players */}
               {players.map((p) => (
                 <div key={p.id} className="flex flex-col items-center">
                    <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-md bg-slate-50 border border-slate-100 group transition-all duration-300">
                       <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                       <div className="absolute bottom-3 left-0 right-0 z-20 text-center">
                          <span className="font-black px-2 py-0.5 rounded text-[8px] uppercase tracking-tighter bg-yellow-500 text-black">{p.role}</span>
                       </div>
                    </div>
                    <div className="mt-3 text-center">
                       <p className="font-black leading-tight uppercase text-xs text-slate-800">{p.name}</p>
                       <p className="font-black uppercase tracking-widest mt-1 text-[10px] text-yellow-600">₹{p.soldPrice}L</p>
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

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-6xl max-h-[95vh] bg-white rounded-3xl overflow-hidden shadow-2xl relative flex flex-col font-display border border-slate-200"
      >
        {/* Header Controls */}
        <div className="absolute top-4 right-4 z-50 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="h-9 gap-2 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              {isExporting ? "Exporting..." : "Export PDF"}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X size={20} />
            </Button>
        </div>

        {/* Visible Content Area */}
        <div className="pt-4 h-full flex flex-col overflow-y-auto">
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
