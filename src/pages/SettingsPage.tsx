import { useState, useEffect } from "react";
import { useAuctionStore } from "@/store/auctionStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Settings as SettingsIcon, Footprints } from "lucide-react";
import { GlobalSettings } from "@/types/auction";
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

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (formData) {
      setFormData({
        ...formData,
        [name]: parseInt(value, 10) || 0
      });
    }
  };

  const handleSave = () => {
    if (formData) {
      updateSettings(formData);
      setShowConfirm(false);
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
