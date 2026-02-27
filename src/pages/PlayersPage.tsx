import { useAuctionStore } from "@/store/auctionStore";
import { motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function PlayersPage() {
  const { players, addPlayer, removePlayer } = useAuctionStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", basePrice: "", category: "Platinum", role: "Forward", country: "" });

  const handleAdd = () => {
    if (!form.name || !form.basePrice) return;
    addPlayer({
      name: form.name,
      age: Number(form.age) || 20,
      basePrice: Number(form.basePrice),
      category: form.category,
      role: form.role,
      country: form.country || "Unknown",
      image: `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
      stats: { pace: 75, shooting: 75, passing: 75, dribbling: 75, defending: 75, physical: 75 },
    });
    setForm({ name: "", age: "", basePrice: "", category: "Platinum", role: "Forward", country: "" });
    setOpen(false);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Players</h1>
          <p className="text-muted-foreground mt-1">{players.length} players in the pool</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={16} /> Add Player
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Player</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                <Input placeholder="Base Price (L)" type="number" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
              </div>
              <Input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className="bg-muted border border-border rounded-lg px-3 py-2 text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option>Forward</option>
                  <option>Midfielder</option>
                  <option>Defender</option>
                  <option>Goalkeeper</option>
                </select>
                <select className="bg-muted border border-border rounded-lg px-3 py-2 text-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option>Diamond</option>
                  <option>Platinum</option>
                  <option>Gold</option>
                  <option>Silver</option>
                </select>
              </div>
              <Button onClick={handleAdd} className="w-full">Add Player</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {players.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-xl overflow-hidden group relative"
          >
            <div className="h-48 overflow-hidden">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-3 left-3">
                <span className={`text-xs font-bold px-2 py-1 rounded ${p.status === "sold" ? "bg-success/20 text-success" : p.status === "active" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {p.status.toUpperCase()}
                </span>
              </div>
              <button onClick={() => removePlayer(p.id)} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive/80 p-1.5 rounded-lg">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-display font-semibold text-lg leading-tight">{p.name}</h3>
                <span className="text-primary font-display font-bold text-sm">₹{p.basePrice}L</span>
              </div>
              <p className="text-xs text-muted-foreground">{p.role} · {p.country} · {p.age}y</p>
              {p.soldPrice && (
                <p className="text-xs text-success mt-2 font-medium">Sold for ₹{p.soldPrice}L</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
