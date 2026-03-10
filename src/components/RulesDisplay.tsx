import { motion } from "framer-motion";

export default function RulesDisplay() {
  return (
    <div className="space-y-4 pt-4 text-left font-sans">
      <div className="grid gap-4">
        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="font-bold text-lg mb-1">1. Squad Requirement | ടീം അംഗങ്ങൾ</h4>
          <p className="text-muted-foreground text-sm">ഓരോ ടീമിലും കുറഞ്ഞത് 10 കളിക്കാർ ഉണ്ടായിരിക്കണം.</p>
          <p className="text-[11px] text-muted-foreground/60 italic mt-1">Each team must have a minimum of 10 players.</p>
        </div>
        
        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="font-bold text-lg mb-1">2. Budget | ലേല തുക</h4>
          <p className="text-muted-foreground text-sm">ഓരോ ടീമിനും ലേലത്തിനായി ആകെ 5000 പോയിന്റ്സ് ലഭ്യമാണ്. കളിക്കാരന്റെ ഏറ്റവും കുറഞ്ഞ വില (Base Price) 100 ആണ്.</p>
          <p className="text-[11px] text-muted-foreground/60 italic mt-1">Total purse is 5000 points. Player base price is 100 points.</p>
        </div>
        
        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="font-bold text-lg mb-1">3. Bidding Increments | ലേല വിളികൾ</h4>
          <p className="text-muted-foreground text-sm">ലേലം വിളികൾ 100 പോയിന്റ്സ് വീതം വർദ്ധിക്കും.</p>
          <p className="text-[11px] text-muted-foreground/60 italic mt-1">Bidding increases in increments of 100 points.</p>
        </div>
        
        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <h4 className="font-bold text-lg mb-1">4. Unsold Players | വിറ്റുപോകാത്ത കളിക്കാർ</h4>
          <p className="text-muted-foreground text-sm">വിറ്റുപോകാത്ത കളിക്കാർ രണ്ടാം ഘട്ടത്തിൽ വീണ്ടും ലേലത്തിൽ വരും.</p>
          <p className="text-[11px] text-muted-foreground/60 italic mt-1">Unsold players will be re-auctioned in the second round.</p>
        </div>
      </div>
    </div>
  );
}
