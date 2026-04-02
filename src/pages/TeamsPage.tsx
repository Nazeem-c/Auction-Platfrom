import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Plus, Edit2, User, Trophy, Eye, X, Download, Search, UserPlus, AlertCircle, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import TeamForm, { TeamFormData } from "@/components/TeamForm";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Team, Player } from "@/types/auction";
import { SafeImage } from "@/components/SafeImage";
import { SquadPreview } from "@/components/SquadPreview";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function TeamsPage() {
  const { teams, players, updateTeam, removeTeam, manualAssignPlayer, updateSalePrice } = useAuctionStore();
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [previewingTeam, setPreviewingTeam] = useState<Team | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Manual Assignment State
  const [manualAssignTeam, setManualAssignTeam] = useState<Team | null>(null);
  const [isManualAssignOpen, setIsManualAssignOpen] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [playerSearchQuery, setPlayerSearchQuery] = useState("");

  // Edit Player Price State
  const [editingPlayerPrice, setEditingPlayerPrice] = useState<{playerId: string; playerName: string; currentPrice: number} | null>(null);
  const [newPrice, setNewPrice] = useState("");

  const filteredTeams = teams.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.managerName && t.managerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (t.teamId && t.teamId.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleEditSubmit = (data: TeamFormData) => {
    if (editingTeam) {
      updateTeam(editingTeam.id, {
        name: data.name,
        logo: data.logo,
        managerName: data.managerName,
        iconPlayerName: data.iconPlayerName,
        iconPlayerPhoto: data.iconPlayerPhoto,
        color: data.color,
        purse: parseInt(data.purse),
        championships: parseInt(data.championships || "0"),
        videoLink: data.videoLink,
      });
      toast.success(`${data.name} updated successfully!`);
      setIsEditDialogOpen(false);
      setEditingTeam(null);
    }
  };

  const handleDeleteTeam = () => {
    if (editingTeam) {
      removeTeam(editingTeam.id);
      toast.success("Team deleted successfully");
      setIsEditDialogOpen(false);
      setEditingTeam(null);
    }
  };

  const handleManualAssign = () => {
    if (manualAssignTeam && selectedPlayerId && bidAmount) {
      const amount = parseInt(bidAmount);
      const settings = useAuctionStore.getState().settings;
      const player = players.find(p => p.id === selectedPlayerId);
      if (!player) return;
      
      // Strict Validation before store call
      if (manualAssignTeam.players.length >= settings.maxPlayersPerTeam) {
        toast.error(`Team is already full!`);
        return;
      }

      if (amount < player.basePrice) {
        toast.error(`Bid must be at least ₹${player.basePrice}L`);
        return;
      }

      const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - (manualAssignTeam.players.length + 1));
      const budgetReserved = slotsNeeded * settings.defaultBasePrice;
      const maxPossible = manualAssignTeam.remainingPurse - budgetReserved;

      if (amount > maxPossible) {
        toast.error(`Insufficient budget! Max allowed: ₹${maxPossible}L`);
        return;
      }

      if (amount % settings.bidIncrement !== 0 && amount !== player.basePrice && amount !== settings.defaultBasePrice) {
        toast.error(`Bid must be a multiple of ₹${settings.bidIncrement}L`);
        return;
      }

      manualAssignPlayer(manualAssignTeam.id, selectedPlayerId, amount);
      toast.success("Player assigned manually!");
      setIsManualAssignOpen(false);
      setSelectedPlayerId("");
      setBidAmount("");
    }
  };

  const handleUpdatePrice = () => {
    if (editingPlayerPrice && newPrice) {
      const amount = parseInt(newPrice);
      const oldAmount = editingPlayerPrice.currentPrice;
      const priceDiff = amount - oldAmount;
      const player = players.find(p => p.id === editingPlayerPrice.playerId);
      const team = teams.find(t => t.id === player?.soldTo);
      const settings = useAuctionStore.getState().settings;

      if (amount < (player?.basePrice || 0)) {
        toast.error(`Price cannot be lower than base price: ₹${player?.basePrice}L`);
        return;
      }

      if (team && priceDiff > 0) {
        const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - team.players.length);
        const budgetReserved = slotsNeeded * settings.defaultBasePrice;
        const available = team.remainingPurse - budgetReserved;
        
        if (priceDiff > available) {
          toast.error(`Insufficient budget! Team ${team.name} only has ₹${available}L available.`);
          return;
        }
      }

      updateSalePrice(editingPlayerPrice.playerId, amount);
      toast.success("Price updated successfully!");
      setEditingPlayerPrice(null);
      setNewPrice("");
    }
  };

  const unsoldPlayers = players.filter(p => 
    p.status !== "sold" && 
    (p.name.toLowerCase().includes(playerSearchQuery.toLowerCase()) || 
     p.playerId.toLowerCase().includes(playerSearchQuery.toLowerCase()))
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Teams</h1>
          <p className="text-muted-foreground mt-1">
            {searchQuery ? `${filteredTeams.length} matches found` : `${teams.length} teams registered`}
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <Input
              placeholder="Search teams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-64 bg-muted/40 border-border/50 focus:bg-muted/60 focus:border-primary/50 transition-all rounded-xl"
            />
          </div>
          <Link to="/register-team">
            <Button className="gap-2 gradient-gold text-black font-bold h-10 px-6 rounded-xl">
              <Plus size={16} /> Register Team
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredTeams.map((t, i) => {
          const teamPlayers = players.filter((p) => p.soldTo === t.id);

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-xl overflow-hidden group relative"
            >
              <div className="h-2" style={{ backgroundColor: `hsl(${t.color})` }} />
              
              <div className="p-6">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center bg-muted/50 border border-border overflow-hidden shrink-0">
                    <SafeImage src={t.logo} alt={t.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-black bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/20 leading-none">
                        {t.teamId || "T--"}
                      </span>
                      <h2 className="font-display font-bold text-xl truncate">{t.name}</h2>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                       <span className="flex items-center gap-1"><User size={12} className="text-primary" /> {t.managerName || "No Manager"}</span>
                       <span className="flex items-center gap-1"><Trophy size={12} className="text-primary" /> {teamPlayers.length} Players</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex flex-col items-end">
                      <p className="text-2xl font-display font-bold text-primary leading-none">₹{t.remainingPurse}L</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1">Remaining of ₹{t.purse}L</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-8 gap-2 border-primary/30 text-primary hover:bg-primary/5 shadow-sm"
                        onClick={() => setPreviewingTeam(t)}
                      >
                        <Eye size={14} /> Preview Squad
                      </Button>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-2 border-green-500/30 text-green-500 hover:bg-green-500/5 shadow-sm"
                          onClick={() => {
                            setManualAssignTeam(t);
                            setIsManualAssignOpen(true);
                          }}
                        >
                          <UserPlus size={14} /> Manual Draft
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            setEditingTeam(t);
                            setIsEditDialogOpen(true);
                          }}
                        >
                          <Edit2 size={14} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Icon Player Section */}
                {(t.iconPlayerName || t.iconPlayerPhoto) && (
                  <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-2.5 mb-4 border border-border/50">
                    <div className="w-10 h-10 rounded-full bg-muted overflow-hidden shrink-0 border border-border">
                      {t.iconPlayerPhoto ? (
                        <SafeImage src={t.iconPlayerPhoto} alt={t.iconPlayerName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground"><User size={16} /></div>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest leading-none mb-0.5">Icon Player</p>
                      <p className="text-sm font-bold truncate">{t.iconPlayerName || "Unnamed Star"}</p>
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  {teamPlayers.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2">Squad</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {teamPlayers.map((p) => (
                          <div key={p.id} className="text-[11px] bg-muted/50 border border-border/50 px-2 py-1.5 rounded-md flex flex-col gap-0.5 font-medium leading-tight group/player">
                            <span className="text-[9px] font-black text-primary/60 uppercase">{p.playerId}</span>
                            <span className="truncate">{p.name}</span>
                            <div className="flex items-center justify-between gap-1 mt-0.5">
                                <span className="text-primary font-bold">₹{p.soldPrice}L</span>
                                <button 
                                    className="opacity-0 group-hover/player:opacity-100 transition-opacity hover:text-primary"
                                    onClick={() => {
                                        setEditingPlayerPrice({
                                            playerId: p.id,
                                            playerName: p.name,
                                            currentPrice: p.soldPrice || 0
                                        });
                                        setNewPrice((p.soldPrice || 0).toString());
                                    }}
                                >
                                    <Edit2 size={10} />
                                </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="border border-dashed border-border rounded-lg p-4 text-center">
                      <p className="text-xs text-muted-foreground">No players acquired yet</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Manual Assignment Dialog */}
      <Dialog open={isManualAssignOpen} onOpenChange={setIsManualAssignOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="text-primary" size={20} />
              Manual Player Draft
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 pt-4">
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
              <AlertCircle size={16} />
              <AlertTitle className="font-bold">Warning</AlertTitle>
              <AlertDescription className="text-xs">
                This will manually assign a player to <strong>{manualAssignTeam?.name}</strong>. Use this only if the standard auction process is not applicable. This action bypasses normal bidding rules.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Player</label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                  <Input 
                    placeholder="Search by name or ID..." 
                    className="pl-9 h-10 bg-muted/30 border-border/30 rounded-lg text-sm"
                    value={playerSearchQuery}
                    onChange={(e) => setPlayerSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={selectedPlayerId} onValueChange={setSelectedPlayerId}>
                  <SelectTrigger className="w-full bg-muted/50 border-border/50 h-12 rounded-xl">
                    <SelectValue placeholder={playerSearchQuery ? "Select from results..." : "Choose a player..."} />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {unsoldPlayers.length > 0 ? (
                        unsoldPlayers.map(p => (
                            <SelectItem key={p.id} value={p.id}>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-primary/60">{p.playerId}</span>
                                    <span>{p.name}</span>
                                    <span className="text-[10px] text-muted-foreground ml-2">({p.role})</span>
                                </div>
                            </SelectItem>
                        ))
                    ) : (
                        <div className="p-4 text-center text-xs text-muted-foreground font-medium">No players match your search</div>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Bid Amount (₹L)</label>
                    {selectedPlayerId && (() => {
                        const p = players.find(pl => pl.id === selectedPlayerId);
                        return p ? <span className="text-[10px] font-bold text-primary">Base: ₹{p.basePrice}L</span> : null;
                    })()}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold">₹</span>
                  <Input 
                    type="number"
                    placeholder="Enter final amount..."
                    className="pl-8 h-12 bg-muted/50 border-border/50 rounded-xl font-bold"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-[10px] uppercase">Lakhs</span>
                </div>
                
                {/* Validation Feedback */}
                {manualAssignTeam && bidAmount && (
                    <div className="space-y-1.5 mt-2">
                        {parseInt(bidAmount) % (useAuctionStore.getState().settings.bidIncrement) !== 0 && 
                         selectedPlayerId && parseInt(bidAmount) !== players.find(p => p.id === selectedPlayerId)?.basePrice && (
                            <p className="text-[10px] text-orange-500 font-bold flex items-center gap-1">
                                <AlertCircle size={10} /> Not a multiple of ₹{useAuctionStore.getState().settings.bidIncrement}L increment
                            </p>
                        )}
                        
                        {(() => {
                            const amount = parseInt(bidAmount);
                            const settings = useAuctionStore.getState().settings;
                            const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - (manualAssignTeam.players.length + 1));
                            const budgetReserved = slotsNeeded * settings.defaultBasePrice;
                            const maxPossible = manualAssignTeam.remainingPurse - budgetReserved;
                            
                            if (amount > maxPossible) {
                                return (
                                    <p className="text-[10px] text-destructive font-bold flex items-center gap-1">
                                        <AlertCircle size={10} /> Exceeds budget! Max allowed: ₹{maxPossible}L
                                    </p>
                                );
                            }
                            return null;
                        })()}
                        
                        {manualAssignTeam.players.length >= useAuctionStore.getState().settings.maxPlayersPerTeam && (
                            <p className="text-[10px] text-destructive font-bold flex items-center gap-1">
                                <AlertCircle size={10} /> Team is already full!
                            </p>
                        )}
                    </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6 flex gap-3">
            <Button variant="ghost" onClick={() => setIsManualAssignOpen(false)} className="rounded-xl px-6">Cancel</Button>
            <Button 
              className="gradient-gold text-black font-bold px-8 rounded-xl shadow-lg shadow-primary/10 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed"
              onClick={handleManualAssign}
              disabled={(() => {
                if (!selectedPlayerId || !bidAmount) return true;
                if (!manualAssignTeam) return true;
                
                const amount = parseInt(bidAmount);
                const settings = useAuctionStore.getState().settings;
                const player = players.find(p => p.id === selectedPlayerId);
                if (!player) return true;
                
                // Max Players Check
                if (manualAssignTeam.players.length >= settings.maxPlayersPerTeam) return true;
                
                // Min Price Check
                if (amount < player.basePrice) return true;

                // Budget Check
                const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - (manualAssignTeam.players.length + 1));
                const budgetReserved = slotsNeeded * settings.defaultBasePrice;
                const maxPossible = manualAssignTeam.remainingPurse - budgetReserved;
                if (amount > maxPossible) return true;

                // Increment Check (optional but helps UI be strict)
                if (amount % settings.bidIncrement !== 0 && amount !== player.basePrice && amount !== settings.defaultBasePrice) return true;
                
                return false;
              })()}
            >
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Player Price Dialog */}
      <Dialog open={!!editingPlayerPrice} onOpenChange={(open) => !open && setEditingPlayerPrice(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Player Price</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="bg-muted/30 p-4 rounded-xl border border-border/50">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Player</p>
                <p className="font-bold text-lg">{editingPlayerPrice?.playerName}</p>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">New Bid Amount (₹L)</label>
                <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold">₹</span>
                    <Input 
                        type="number"
                        className="pl-8 h-12 bg-muted/50 border-border/50 rounded-xl font-bold"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        autoFocus
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-[10px] uppercase">Lakhs</span>
                </div>
                
                {/* Price Update Validation */}
                {editingPlayerPrice && newPrice && (() => {
                    const amount = parseInt(newPrice);
                    const oldAmount = editingPlayerPrice.currentPrice;
                    const priceDiff = amount - oldAmount;
                    const player = players.find(p => p.id === editingPlayerPrice.playerId);
                    const team = teams.find(t => t.id === player?.soldTo);
                    const settings = useAuctionStore.getState().settings;
                    
                    const feedback = [];
                    
                    if (amount % settings.bidIncrement !== 0 && amount !== player?.basePrice && amount !== settings.defaultBasePrice) {
                        feedback.push(
                            <p key="inc" className="text-[10px] text-orange-500 font-bold flex items-center gap-1">
                                <AlertCircle size={10} /> Not a multiple of ₹{settings.bidIncrement}L increment
                            </p>
                        );
                    }
                    
                    if (team && priceDiff > 0) {
                        const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - team.players.length);
                        const budgetReserved = slotsNeeded * settings.defaultBasePrice;
                        const available = team.remainingPurse - budgetReserved;
                        if (priceDiff > available) {
                            feedback.push(
                                <p key="budget" className="text-[10px] text-destructive font-bold flex items-center gap-1">
                                    <AlertCircle size={10} /> Exceeds team budget! Max: ₹{oldAmount + available}L
                                </p>
                            );
                        }
                    }
                    
                    return <div className="space-y-1 mt-2">{feedback}</div>;
                })()}
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="ghost" onClick={() => setEditingPlayerPrice(null)} className="rounded-xl flex-1">Cancel</Button>
            <Button 
              className="gradient-gold text-black font-bold rounded-xl flex-1 shadow-lg disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed"
              onClick={handleUpdatePrice}
              disabled={!newPrice || (() => {
                const amount = parseInt(newPrice);
                const oldAmount = editingPlayerPrice?.currentPrice || 0;
                const priceDiff = amount - oldAmount;
                const player = players.find(p => p.id === editingPlayerPrice?.playerId);
                const team = teams.find(t => t.id === player?.soldTo);
                const settings = useAuctionStore.getState().settings;
                
                if (player && amount < player.basePrice) return true;
                
                if (team && priceDiff > 0) {
                    const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - team.players.length);
                    const budgetReserved = slotsNeeded * settings.defaultBasePrice;
                    const available = team.remainingPurse - budgetReserved;
                    if (priceDiff > available) return true;
                }
                return false;
              })()}
            >
              Update Price
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Team Details</DialogTitle>
          </DialogHeader>
          {editingTeam && (
            <div className="mt-4">
              <TeamForm 
                initialData={{
                  name: editingTeam.name,
                  logo: editingTeam.logo,
                  managerName: editingTeam.managerName || "",
                  iconPlayerName: editingTeam.iconPlayerName || "",
                  iconPlayerPhoto: editingTeam.iconPlayerPhoto || "",
                  color: editingTeam.color,
                  purse: editingTeam.purse.toString(),
                  championships: (editingTeam.championships || 0).toString(),
                  videoLink: editingTeam.videoLink || "",
                }}
                onSubmit={handleEditSubmit}
                onDelete={handleDeleteTeam}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {previewingTeam && (
      <SquadPreview 
          team={previewingTeam} 
          players={[
            // Include the team's icon player even though soldTo is null (bypasses auction)
            ...players.filter(p => previewingTeam.iconPlayerName && p.name === previewingTeam.iconPlayerName && p.isIcon),
            // All other auctioned players
            ...players.filter(p => p.soldTo === previewingTeam.id),
          ]}
          onClose={() => setPreviewingTeam(null)}
        />
      )}
    </div>
  );
}
