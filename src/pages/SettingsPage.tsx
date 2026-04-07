import { useState, useEffect } from "react";
import { useAuctionStore } from "@/store/auctionStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Settings as SettingsIcon, Footprints, Database, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { GlobalSettings } from "@/types/auction";
import { read, utils } from "xlsx";
import { toast } from "sonner";
import { useRef } from "react";
import AuctionFlow from "@/components/AuctionFlow";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { settings, updateSettings } = useAuctionStore();
  const [formData, setFormData] = useState<GlobalSettings | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    if (formData) {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : type === 'number' ? (parseInt(value, 10) || 0) : value
      });
    }
  };

  const handleSave = () => {
    if (formData) {
      updateSettings(formData);
      setShowConfirm(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const data = await file.arrayBuffer();
      const workbook = read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = utils.sheet_to_json(worksheet);

      const mappedPlayers = jsonData.map((row: any, index) => {
        return {
          id: `p${Date.now()}${index}`,
          playerId: row.playerId || row.ID || `MSL26_${Date.now()}${index}`,
          name: row.name || row.Name || "Unknown Player",
          number: String(row.number || row.Number || row.No || ""),
          basePrice: Number(row.basePrice || row.BasePrice || row.Price || formData.defaultBasePrice),
          category: row.category || row.Category || "A",
          status: "unsold" as const,
          soldPrice: null,
          soldTo: null,
          role: row.role || row.Role || "All Rounder",
          country: row.country || row.Country || "India",
          location: row.location || row.Location || "",
          phone: String(row.phone || row.Phone || ""),
          image: row.image || row.Image || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&q=80",
          stats: {
             matches: Number(row.matches || row.Matches || 0),
             runs: Number(row.runs || row.Runs || 0),
             wickets: Number(row.wickets || row.Wickets || 0),
          },
          previousTeam: row.previousTeam || row.PreviousTeam || "",
          jerseySize: row.jerseySize || row.JerseySize || "",
          videoLink: row.videoLink || row.VideoLink || "",
          isIcon: String(row.isIcon || row.IsIcon || "false").toLowerCase() === "true"
        };
      });

      // Synchronize backend with new players directly
      await useAuctionStore.getState().syncPlayers(mappedPlayers);
      
    } catch (error) {
      console.error(error);
      toast.error("Failed to parse the Excel file. Please ensure it is a valid format.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!formData) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pt-24 pb-12 px-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-display font-bold text-primary flex items-center gap-3">
          <SettingsIcon className="w-10 h-10" />
          Global Settings
        </h1>
        <Button onClick={() => setShowConfirm(true)} className="gap-2 glow-gold font-bold">
          <Save size={18} />
          Save Changes
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="space-y-3 md:col-span-2">
            <Label htmlFor="tournamentName" className="text-lg">Tournament Name</Label>
            <p className="text-sm text-muted-foreground">The full global name to be displayed across the presentation and PDF exports.</p>
            <Input
              id="tournamentName"
              name="tournamentName"
              type="text"
              value={formData.tournamentName || "Mahi Super League"}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3 md:col-span-1">
            <Label htmlFor="tournamentAbbreviation" className="text-lg">Abbreviation / Short Name</Label>
            <p className="text-sm text-muted-foreground">The abbreviated identifier (e.g. MSL) for watermarks and compact spaces.</p>
            <Input
              id="tournamentAbbreviation"
              name="tournamentAbbreviation"
              type="text"
              value={formData.tournamentAbbreviation || "MSL"}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3 md:col-span-1">
            <Label htmlFor="season" className="text-lg">Season</Label>
            <p className="text-sm text-muted-foreground">The season or year format (e.g. "Season 2026").</p>
            <Input
              id="season"
              name="season"
              type="text"
              value={formData.season || "Season 2026"}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3 border-r border-white/5 pr-4">
            <Label htmlFor="tournamentLogo" className="text-lg">Tournament Logo (Path/URL)</Label>
            <p className="text-sm text-muted-foreground">Path to the logo file (e.g. <code>/Logo-light.svg</code> or a web URL).</p>
            <Input
              id="tournamentLogo"
              name="tournamentLogo"
              type="text"
              value={formData.tournamentLogo || "/Logo-light.svg"}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="organizingCommittee" className="text-lg">Organizing Committee</Label>
            <p className="text-sm text-muted-foreground">The name of the committee/organization managing this event.</p>
            <Input
              id="organizingCommittee"
              name="organizingCommittee"
              type="text"
              value={formData.organizingCommittee || "ENZEE CREATIONS"}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>
          
          <div className="space-y-3 p-4 bg-white/5 border border-white/10 rounded-lg">
            <Label htmlFor="randomizeAuctionQueue" className="text-lg flex items-center gap-3 cursor-pointer">
              <input
                id="randomizeAuctionQueue"
                name="randomizeAuctionQueue"
                type="checkbox"
                checked={formData.randomizeAuctionQueue || false}
                onChange={handleChange}
                className="w-5 h-5 accent-primary"
              />
              Randomize Auction Engine
            </Label>
            <p className="text-sm text-muted-foreground ml-8">When enabled, the auction engine will randomly shuffle players. When disabled, players are fetched sequentially.</p>
          </div>
          
          <div className="space-y-3">
            <Label htmlFor="defaultBasePrice" className="text-lg">Default Base Price (₹)</Label>
            <p className="text-sm text-muted-foreground">The starting bid for all players. This applies globally at auction start.</p>
            <Input
              id="defaultBasePrice"
              name="defaultBasePrice"
              type="number"
              value={formData.defaultBasePrice}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="bidIncrement" className="text-lg">Bid Increment (Jump)</Label>
            <p className="text-sm text-muted-foreground">The standard increment added to the current bid. Custom bids must be multiples of this value.</p>
            <Input
              id="bidIncrement"
              name="bidIncrement"
              type="number"
              value={formData.bidIncrement}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="maxPlayersPerTeam" className="text-lg">Max Players per Team</Label>
            <p className="text-sm text-muted-foreground">The maximum number of players allowed on a single roster.</p>
            <Input
              id="maxPlayersPerTeam"
              name="maxPlayersPerTeam"
              type="number"
              value={formData.maxPlayersPerTeam}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="defaultTeamPurse" className="text-lg">Default Team Purse (₹)</Label>
            <p className="text-sm text-muted-foreground">The starting budget given to new teams upon creation.</p>
            <Input
              id="defaultTeamPurse"
              name="defaultTeamPurse"
              type="number"
              value={formData.defaultTeamPurse}
              onChange={handleChange}
              className="text-lg font-bold"
            />
          </div>

        </div>
      </div>

      <div className="space-y-6 pt-8">
        <div className="flex items-center gap-3">
          <Database className="w-8 h-8 text-primary" />
          <div>
            <h2 className="text-2xl font-display font-black uppercase tracking-tight">Bulk Data Management</h2>
            <p className="text-sm text-muted-foreground">Upload an Excel or CSV file to overwrite the entire auction roster.</p>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex flex-col md:flex-row items-center gap-8 justify-between">
          <div className="space-y-2 max-w-lg">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              Player Excel Roster Import
            </h3>
            <p className="text-sm text-muted-foreground">
              Columns expected implicitly: <span className="font-mono text-xs text-white/70 bg-white/5 py-0.5 px-1.5 rounded">Name</span>, <span className="font-mono text-xs text-white/70 bg-white/5 py-0.5 px-1.5 rounded">Role</span>, <span className="font-mono text-xs text-white/70 bg-white/5 py-0.5 px-1.5 rounded">Category</span>, <span className="font-mono text-xs text-white/70 bg-white/5 py-0.5 px-1.5 rounded">BasePrice</span>
            </p>
            <p className="text-xs text-yellow-500/80 bg-yellow-500/10 py-1.5 px-3 rounded-md mt-2 inline-block border border-yellow-500/20">
              ⚠️ Warning: Uploading a file will erase existing players and overwrite the database.
            </p>
          </div>
          
          <div className="w-full md:w-auto flex-shrink-0">
             <input type="file" accept=".xlsx, .xls, .csv" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
             <Button 
               size="lg" 
               className="w-full md:w-auto h-16 font-bold text-lg gap-3"
               variant="outline"
               onClick={() => fileInputRef.current?.click()}
               disabled={isUploading}
             >
               {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
               {isUploading ? "Parsing Spreadsheet..." : "Select Excel File"}
             </Button>
          </div>
        </div>
      </div>

      <div className="space-y-6 pt-8">
        <div className="flex items-center gap-3">
          <Footprints className="w-8 h-8 text-primary" />
          <div>
            <h2 className="text-2xl font-display font-black uppercase tracking-tight">Feature Sequence Guide</h2>
            <p className="text-sm text-muted-foreground">The chronological flow of the auction presentation event.</p>
          </div>
        </div>
        <AuctionFlow />
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
              <Save size={32} />
            </div>
            <AlertDialogTitle className="text-2xl font-display">
              Save Settings?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will update the global auction configuration — including base price, bid increment, max players per team, and team purse. These changes take effect for all future players in the auction.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSave}
              className="bg-primary text-black font-bold hover:bg-primary/90"
            >
              Yes, Save Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
