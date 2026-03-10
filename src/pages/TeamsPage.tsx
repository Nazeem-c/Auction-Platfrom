import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function TeamsPage() {
  const { teams, players, addTeam } = useAuctionStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", logo: "⚡", purse: "", color: "200 80% 50%" });

  const handleAdd = () => {
    if (!form.name || !form.purse) return;
    addTeam({ name: form.name, logo: form.logo, purse: Number(form.purse), color: form.color });
    setForm({ name: "", logo: "⚡", purse: "", color: "200 80% 50%" });
    setOpen(false);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Teams</h1>
          <p className="text-muted-foreground mt-1">{teams.length} teams registered</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Add Team</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add New Team</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Team Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Logo Emoji" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
                <Input placeholder="Purse (Lakhs)" type="number" value={form.purse} onChange={(e) => setForm({ ...form, purse: e.target.value })} />
              </div>
              <Button onClick={handleAdd} className="w-full">Add Team</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map((t, i) => {
          const teamPlayers = players.filter((p) => p.soldTo === t.id);
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl">{t.logo}</div>
                <div className="flex-1">
                  <h2 className="font-display font-bold text-xl">{t.name}</h2>
                  <p className="text-sm text-muted-foreground">{teamPlayers.length} players acquired</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-display font-bold text-primary">₹{t.remainingPurse}L</p>
                  <p className="text-xs text-muted-foreground">of ₹{t.purse}L</p>
                </div>
              </div>
              {teamPlayers.length > 0 && (
                <div className="border-t border-border pt-4 mt-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Squad</p>
                  <div className="flex flex-wrap gap-2">
                    {teamPlayers.map((p) => (
                      <span key={p.id} className="text-[11px] bg-muted border border-border px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium">
                        <span className="text-[9px] font-black text-primary/60">{p.playerId}</span>
                        {p.name} <span className="text-primary font-bold ml-1">₹{p.soldPrice}L</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
