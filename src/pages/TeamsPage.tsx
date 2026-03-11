import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Plus, Edit2, User, Trophy, Eye, X, Download, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import TeamForm, { TeamFormData } from "@/components/TeamForm";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Team } from "@/types/auction";
import { SafeImage } from "@/components/SafeImage";
import { SquadPreview } from "@/components/SquadPreview";

export default function TeamsPage() {
  const { teams, players, updateTeam, removeTeam } = useAuctionStore();
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [previewingTeam, setPreviewingTeam] = useState<Team | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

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
                          <div key={p.id} className="text-[11px] bg-muted/50 border border-border/50 px-2 py-1.5 rounded-md flex flex-col gap-0.5 font-medium leading-tight">
                            <span className="text-[9px] font-black text-primary/60 uppercase">{p.playerId}</span>
                            <span className="truncate">{p.name}</span>
                            <span className="text-primary font-bold">₹{p.soldPrice}L</span>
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
          players={players.filter(p => p.soldTo === previewingTeam.id)}
          onClose={() => setPreviewingTeam(null)}
        />
      )}
    </div>
  );
}
