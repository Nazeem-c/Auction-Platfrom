import { motion } from "framer-motion";
import { Download, X, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/SafeImage";
import { exportToPdf } from "@/lib/pdfExport";
import { toast } from "sonner";
import { Team, Player } from "@/types/auction";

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
      const fileName = `${team.name.replace(/\s+/g, "-").toUpperCase()}-SQUAD-LIST.pdf`;
      await exportToPdf([`squad-list-export-${team.id}`], fileName, "landscape");
      toast.success("Squad list exported!");
    } catch (err) {
      toast.error("Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const SquadContent = ({ isExport = false }: { isExport?: boolean }) => (
    <div 
      id={isExport ? `squad-list-export-${team.id}` : undefined} 
      className={`bg-white p-10 flex flex-col ${isExport ? 'w-[1400px]' : 'w-full'}`}
    >
       {/* Design top bar */}
       <div className="flex items-start justify-between mb-8 shrink-0">
          <div className="flex items-center gap-6">
             <div className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-100 p-2 overflow-hidden flex items-center justify-center shadow-inner">
                <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
             </div>
             <div>
                <h1 className="text-5xl font-display font-black text-slate-900 tracking-tight leading-none mb-2 uppercase">Squad List</h1>
                <p className="text-xl font-medium text-slate-400 uppercase tracking-widest">{team.name} · MSL 2026</p>
             </div>
          </div>
          {isExport && (
            <div className="h-24">
              <img src="/Logo-light.svg" alt="MSL Logo" className="h-full object-contain" />
            </div>
          )}
       </div>

       {/* Player Grid */}
       <div className={isExport ? "pb-20" : "flex-1 overflow-y-auto pr-2 custom-scrollbar"}>
         <div className={`grid gap-y-12 gap-x-6 ${isExport ? "grid-cols-8" : "grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10"}`}>
          {/* Icon Player First */}
          {(team.iconPlayerName || team.iconPlayerPhoto) && (
            <div className="flex flex-col items-center group">
              <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 border-2 border-primary/30 shadow-md transition-transform group-hover:scale-105">
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
                 <SafeImage 
                    src={team.iconPlayerPhoto || `https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=400&h=500&fit=crop`} 
                    alt={team.iconPlayerName} 
                    className="w-full h-full object-cover object-top"
                 />
                 <div className="absolute bottom-2 left-2 right-2 z-20 text-center">
                    <span className="text-[10px] font-black bg-primary text-black px-1.5 py-0.5 rounded shadow-sm uppercase tracking-tighter">ICON</span>
                 </div>
              </div>
              <div className="mt-4 text-center px-1">
                 <p className="text-[13px] font-black text-slate-900 leading-tight uppercase tracking-tight line-clamp-2 min-h-[2.5em] flex items-center justify-center">{team.iconPlayerName}</p>
                 <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mt-1">Marquee</p>
              </div>
            </div>
          )}

          {/* Other Players */}
          {players.map((p) => (
            <div key={p.id} className="flex flex-col items-center group">
               <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shadow-sm transition-transform group-hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent z-10" />
                  <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover object-top" />
                  <div className="absolute bottom-2 left-2 right-2 z-20 text-center">
                     <span className="text-[9px] font-black bg-white/90 text-slate-900 px-1.5 py-0.5 rounded shadow-sm leading-none uppercase tracking-tighter">{p.role.substring(0, 3)}</span>
                  </div>
               </div>
               <div className="mt-4 text-center px-1">
                  <p className="text-[13px] font-black text-slate-900 leading-tight uppercase tracking-tight line-clamp-2 min-h-[2.5em] flex items-center justify-center">{p.name}</p>
                  <p className="text-[11px] text-primary font-black uppercase tracking-widest mt-1">₹{p.soldPrice}L</p>
               </div>
            </div>
          ))}
        </div>
      </div>

       {/* Footer Branding */}
       <div className="mt-6 pt-6 flex justify-between items-end border-t border-slate-100 shrink-0">
          <div>
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-1">MSL Official Squad Registry</p>
             <p className="text-lg font-display font-bold text-slate-900 opacity-20">AUCTION ACE 2026</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Generated On</p>
             <p className="text-xs font-mono text-slate-400">{new Date().toLocaleDateString('en-GB')}</p>
          </div>
       </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-6xl max-h-[95vh] bg-white rounded-3xl overflow-hidden shadow-2xl relative flex flex-col"
      >
        {/* Header Controls */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
           <Button 
            variant="outline" 
            size="sm" 
            onClick={handleExport}
            disabled={isExporting}
            className="gap-2 bg-white/80 border-slate-200 hover:bg-slate-50 text-slate-900 shadow-sm"
           >
             {isExporting ? <Plus className="animate-spin" size={14} /> : <Download size={14} />}
             PDF
           </Button>
           <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="rounded-full hover:bg-slate-100 text-slate-500"
           >
             <X size={20} />
           </Button>
        </div>

        {/* Visible Content Area */}
        <SquadContent isExport={false} />
      </motion.div>

      {/* Hidden container for PDF generation - Fixed 1400px width ensures landscape perfection */}
      <div className="fixed -left-[5000px] top-0">
         <SquadContent isExport={true} />
      </div>
    </div>
  );
}
