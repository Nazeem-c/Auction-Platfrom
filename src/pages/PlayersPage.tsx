import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, ArrowLeft, Upload, FileSpreadsheet, LayoutGrid, List, RotateCcw, Edit2 } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import PlayerSlide from "@/components/PlayerSlide";

type FormData = {
  playerId: string;
  name: string;
  age: string;
  role: string;
  location: string;
  previousTeam: string;
  image: string;
  phone: string;
};

const emptyForm: FormData = {
  playerId: "",
  name: "",
  age: "",
  role: "Forward",
  location: "",
  previousTeam: "",
  image: "",
  phone: "",
};

const POSITIONS = ["Forward", "Keeper", "Defender"];

// Random mock stats seeded per position for variety
function mockStats(role: string) {
  if (role === "Keeper") {
    return { pace: 55, shooting: 30, passing: 65, dribbling: 50, defending: 88, physical: 80 };
  }
  if (role === "Defender") {
    return { pace: 72, shooting: 45, passing: 68, dribbling: 60, defending: 84, physical: 82 };
  }
  // Forward / default
  return { pace: 85, shooting: 82, passing: 74, dribbling: 80, defending: 40, physical: 70 };
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

function PlayerForm({ 
  onSubmit, 
  initialData 
}: { 
  onSubmit: (data: FormData) => void;
  initialData?: FormData | null;
}) {
  const [form, setForm] = useState<FormData>(initialData || emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const imageRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const url = await fileToDataUrl(file);
    setForm((f) => ({ ...f, image: url }));
  };

  const validate = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) e.name = "Player name is required";
    if (!form.age.trim() || isNaN(Number(form.age)) || Number(form.age) <= 0) e.age = "Valid age is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) onSubmit(form);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-t-xl overflow-hidden">
        <div className="h-2 gradient-gold" />
        <div className="bg-card border border-border border-t-0 p-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-display font-bold">
              {initialData ? "Edit Player" : "Player Registration"}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {initialData ? "Update player details" : "Add a new player to the auction pool"}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border border-t-0 p-6 space-y-6">
        {/* Player ID */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">
            Player ID <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="e.g. MSL001"
            value={form.playerId}
            onChange={(e) => setForm({ ...form, playerId: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
          {errors.playerId && <p className="text-destructive text-xs mt-1">{errors.playerId}</p>}
        </div>

        {/* Name */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">
            Player Name <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="e.g. Lionel Messi"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">
            Phone Number
          </label>
          <Input
            placeholder="e.g. +91 98765 43210"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
        </div>

        {/* Age */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">
            Age <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="e.g. 24"
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
          {errors.age && <p className="text-destructive text-xs mt-1">{errors.age}</p>}
        </div>

        {/* Playing Position */}
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">
            Playing Position <span className="text-destructive">*</span>
          </label>
          <div className="flex gap-3">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setForm({ ...form, role: pos })}
                className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                  form.role === pos
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-muted-foreground"
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Location</label>
          <Input
            placeholder="e.g. Mumbai"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
        </div>

        {/* Last Season Team */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Last Season Team Name</label>
          <Input
            placeholder="e.g. FC United"
            value={form.previousTeam}
            onChange={(e) => setForm({ ...form, previousTeam: e.target.value })}
            className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
          />
        </div>

        {/* Player Photo */}
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Player Photo</label>
          <input
            ref={imageRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          {form.image ? (
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-border">
                <img src={form.image} alt="Player" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image: "" })}
                  className="absolute top-1 right-1 bg-destructive/80 rounded-full p-1"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <span className="text-sm text-muted-foreground">Photo uploaded ✓</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => imageRef.current?.click()}
              className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center text-muted-foreground hover:border-primary/50 transition-colors"
            >
              <Upload size={24} className="mx-auto mb-2" />
              <span className="text-sm">Click to upload player photo</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-end">
        <Button onClick={handleSubmit} className="gap-2">
          <Check size={16} /> {initialData ? "Save Changes" : "Register Player"}
        </Button>
      </div>
    </div>
  );
}

function SubmissionPreview({ data, onDone, onAnother }: { data: FormData; onDone: () => void; onAnother: () => void }) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-t-xl overflow-hidden">
        <div className="h-2 bg-[hsl(var(--success))]" />
        <div className="bg-card border border-border border-t-0 p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] flex items-center justify-center mx-auto mb-3">
            <Check size={28} />
          </div>
          <h1 className="text-2xl font-display font-bold">Success!</h1>
          <p className="text-muted-foreground text-sm mt-1">Player details have been saved successfully.</p>
        </div>
      </div>
      <div className="bg-card border border-border border-t-0 p-6 space-y-4">
        {data.image && (
          <div className="flex justify-center mb-2">
            <img src={data.image} alt={data.name} className="w-24 h-24 rounded-full object-cover border-2 border-primary" />
          </div>
        )}
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Summary</h3>
        <div className="space-y-3">
          {[
            { label: "Name", value: data.name },
            { label: "Phone", value: data.phone || "N/A" },
            { label: "Player ID", value: data.playerId || "N/A" },
            { label: "Age", value: data.age ? `${data.age} yrs` : "N/A" },
            { label: "Position", value: data.role },
            { label: "Location", value: data.location || "N/A" },
            { label: "Last Season Team", value: data.previousTeam || "N/A" },
          ].map((item) => (
            <div key={item.label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <span className="text-sm font-medium text-foreground">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex gap-3 justify-end">
        <Button variant="outline" onClick={onAnother}>Add Another</Button>
        <Button onClick={onDone}>View All Players</Button>
      </div>
    </div>
  );
}

function CsvImport({ onDone }: { onDone: () => void }) {
  const { addPlayer } = useAuctionStore();
  const [parsed, setParsed] = useState<FormData[]>([]);
  const [imported, setImported] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) return;
      const headers = lines[0].toLowerCase().split(",").map((h) => h.trim());
      const pidIdx = headers.findIndex((h) => h.includes("id") || h.includes("pid") || h.includes("playerid"));
      const nameIdx = headers.findIndex((h) => h.includes("name"));
      const ageIdx = headers.findIndex((h) => h.includes("age"));
      const posIdx = headers.findIndex((h) => h.includes("position") || h.includes("role"));
      const phoneIdx = headers.findIndex((h) => h.includes("phone") || h.includes("contact") || h.includes("mobile"));
      const locIdx = headers.findIndex((h) => h.includes("location") || h.includes("city"));
      const prevIdx = headers.findIndex((h) => h.includes("previous") || h.includes("team"));

      const rows: FormData[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (!cols[nameIdx]) continue;
        rows.push({
          playerId: cols[pidIdx] || `MSL${String(100+i)}`,
          name: cols[nameIdx] || "",
          age: cols[ageIdx] || "",
          role: cols[posIdx] || "Forward",
          phone: cols[phoneIdx] || "",
          location: cols[locIdx] || "",
          previousTeam: cols[prevIdx] || "",
          image: "",
        });
      }
      setParsed(rows);
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    parsed.forEach((p) => {
      addPlayer({
        playerId: p.playerId,
        name: p.name,
        number: "",
        age: Number(p.age) || 0,
        basePrice: 100,
        category: "Silver",
        role: p.role,
        country: "",
        location: p.location,
        phone: p.phone,
        previousTeam: p.previousTeam,
        image: `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
        paymentScreenshot: "",
        stats: mockStats(p.role),
      });
    });
    setImported(true);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-t-xl overflow-hidden">
        <div className="h-2 gradient-gold" />
        <div className="bg-card border border-border border-t-0 p-6">
          <h1 className="text-2xl font-display font-bold">Bulk CSV Import</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Upload a CSV with columns: Name, Age, Position, Location, Previous Team
          </p>
        </div>
      </div>

      {imported ? (
        <div className="bg-card border border-border border-t-0 rounded-b-xl p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] flex items-center justify-center mx-auto mb-3">
            <Check size={28} />
          </div>
          <h2 className="text-xl font-display font-bold mb-1">{parsed.length} players imported!</h2>
          <p className="text-muted-foreground text-sm mb-4">All players have been added to the pool</p>
          <Button onClick={onDone}>View All Players</Button>
        </div>
      ) : parsed.length > 0 ? (
        <>
          <div className="bg-card border border-border border-t-0 p-6 max-h-80 overflow-y-auto">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Preview ({parsed.length} players)
            </h3>
            <div className="space-y-2">
              {parsed.map((p, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <div className="flex-1">
                    <span className="text-sm font-medium text-foreground">{p.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {p.role} · {p.phone || "No Phone"} · {p.age ? `${p.age} yrs` : "—"} · {p.location || "N/A"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.previousTeam || "—"}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-between">
            <Button variant="ghost" onClick={() => setParsed([])}>Cancel</Button>
            <Button onClick={confirmImport} className="gap-2">
              <Check size={16} /> Import {parsed.length} Players
            </Button>
          </div>
        </>
      ) : (
        <div className="bg-card border border-border border-t-0 rounded-b-xl p-6">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full border-2 border-dashed border-border rounded-xl p-12 text-center text-muted-foreground hover:border-primary/50 transition-colors"
          >
            <FileSpreadsheet size={32} className="mx-auto mb-3" />
            <span className="text-sm font-medium block">Click to upload CSV file</span>
            <span className="text-xs block mt-1">Columns: Name, Age, Position, Location, Previous Team</span>
          </button>
        </div>
      )}
    </div>
  );
}

function PlayerTable({ players, onRemove, onSelect }: { players: any[], onRemove: (id: string) => void, onSelect: (player: any) => void }) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[100px] text-[10px] font-black uppercase tracking-widest">ID</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest">Name</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest">Role</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest">Age</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest">Location</TableHead>
            <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
            <TableHead className="text-right text-[10px] font-black uppercase tracking-widest">Price</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((p) => (
            <TableRow key={p.id} className="cursor-pointer hover:bg-primary/5 transition-colors group" onClick={() => onSelect(p)}>
              <TableCell className="font-mono text-[11px] text-foreground font-black bg-muted/30 px-2 py-1 rounded border border-border/50 text-center">
                {p.playerId || "— — —"}
              </TableCell>
              <TableCell className="font-display font-bold text-sm tracking-tight">{p.name}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{p.role}</TableCell>
              <TableCell className="text-xs">{p.age || "—"}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{p.location || "—"}</TableCell>
              <TableCell>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                  p.status === "sold" ? "bg-success/10 text-success border-success/20" : p.status === "active" ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground border-border"
                }`}>
                  {p.status ? p.status.toUpperCase() : "UNSOLD"}
                </span>
              </TableCell>
              <TableCell className="text-right font-display font-bold text-primary">
                {p.soldPrice ? `₹${p.soldPrice}L` : `₹${p.basePrice}L`}
              </TableCell>
              <TableCell className="text-right">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground/30 hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                  onClick={(e) => { e.stopPropagation(); onRemove(p.id); }}
                >
                  <Trash2 size={14} />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function PlayersPage() {
  const { players, teams, addPlayer, updatePlayer, removePlayer, restoreDefaults } = useAuctionStore();
  const [view, setView] = useState<"list" | "form" | "preview" | "csv">("list");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  
  // State for tracking the player currently being edited
  const [editingPlayer, setEditingPlayer] = useState<any | null>(null);
  const [lastSubmission, setLastSubmission] = useState<FormData | null>(null);

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);
  const winningTeam = selectedPlayer?.soldTo ? teams.find(t => t.id === selectedPlayer.soldTo) : undefined;

  const handleSubmit = (data: FormData) => {
    if (editingPlayer) {
      updatePlayer(editingPlayer.id, {
        playerId: data.playerId,
        name: data.name,
        age: Number(data.age) || 0,
        role: data.role,
        location: data.location,
        phone: data.phone,
        previousTeam: data.previousTeam,
        image: data.image || editingPlayer.image,
      });
    } else {
      addPlayer({
        playerId: data.playerId,
        name: data.name,
        number: "",
        age: Number(data.age) || 0,
        basePrice: 100,
        category: "Silver",
        role: data.role,
        country: "",
        location: data.location,
        phone: data.phone,
        previousTeam: data.previousTeam,
        image: data.image || `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
        paymentScreenshot: "",
        stats: mockStats(data.role),
      });
    }
    setLastSubmission(data);
    setView("preview");
  };

  if (view === "form") {
    return (
      <div className="min-h-screen bg-background p-8">
        <Button variant="ghost" className="mb-6 gap-2" onClick={() => {
          setView("list");
          setEditingPlayer(null);
        }}>
          <ArrowLeft size={16} /> Back to Players
        </Button>
        <PlayerForm initialData={editingPlayer} onSubmit={handleSubmit} />
      </div>
    );
  }

  if (view === "csv") {
    return (
      <div className="min-h-screen bg-background p-8">
        <Button variant="ghost" className="mb-6 gap-2" onClick={() => setView("list")}>
          <ArrowLeft size={16} /> Back to Players
        </Button>
        <CsvImport onDone={() => setView("list")} />
      </div>
    );
  }

  if (view === "preview" && lastSubmission) {
    return (
      <div className="min-h-screen bg-background p-8">
        <SubmissionPreview
          data={lastSubmission}
          onDone={() => setView("list")}
          onAnother={() => setView("form")}
        />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Players</h1>
          <p className="text-muted-foreground mt-1">{players.length} players in the pool</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-muted rounded-lg p-1 mr-2">
            <Button
              variant={viewMode === "card" ? "secondary" : "ghost"}
              size="sm"
              className="px-2.5 h-8"
              onClick={() => setViewMode("card")}
            >
              <LayoutGrid size={16} />
            </Button>
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="sm"
              className="px-2.5 h-8"
              onClick={() => setViewMode("table")}
            >
              <List size={16} />
            </Button>
          </div>
          <Button variant="outline" className="gap-2" onClick={() => { if(confirm("This will clear all sales and reset to mock players. Continue?")) restoreDefaults(); }}>
            <RotateCcw size={16} /> Reset
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => setView("csv")}>
            <FileSpreadsheet size={16} /> CSV Import
          </Button>
          <Button className="gap-2" onClick={() => setView("form")}>
            <Plus size={16} /> Add Player
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "table" ? (
          <motion.div
            key="table-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <PlayerTable 
              players={players} 
              onRemove={removePlayer} 
              onSelect={(p) => setSelectedPlayerId(p.id)} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="grid-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {players.map((p, i) => (
              <motion.div
                key={p.id}
                layoutId={p.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className="bg-card border border-border rounded-xl overflow-hidden group relative cursor-pointer"
                onClick={() => setSelectedPlayerId(p.id)}
              >
                <div className="h-48 overflow-hidden relative">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded ${
                      p.status === "sold"
                        ? "bg-[hsl(var(--success))]/20 text-[hsl(var(--success))]"
                        : p.status === "active"
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.status ? p.status.toUpperCase() : "UNSOLD"}
                  </span>
                </div>
                <button
                  onClick={() => removePlayer(p.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive/80 p-1.5 rounded-lg"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display font-semibold text-lg leading-tight">{p.name}</h3>
                  <span className="text-[10px] font-black bg-primary text-black px-1.5 py-0.5 rounded border border-white/20 shadow-sm leading-none min-w-[50px] text-center">
                    {p.playerId || "— — —"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.role}
                  {p.age ? ` · ${p.age} yrs` : ""}
                  {p.location ? ` · ${p.location}` : ""}
                  {p.previousTeam ? ` · ex-${p.previousTeam}` : ""}
                </p>
                {p.soldPrice && (
                  <p className="text-xs text-[hsl(var(--success))] mt-2 font-medium">Sold for ₹{p.soldPrice}L</p>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={!!selectedPlayerId} onOpenChange={(open) => !open && setSelectedPlayerId(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-background border-border">
          {selectedPlayer && (
            <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
              {/* Left sidebar: Image & Status */}
              <div className="w-full md:w-1/3 bg-muted/20 p-8 flex flex-col items-center border-r border-border">
                <div className="relative w-full aspect-square mb-6 rounded-2xl overflow-hidden border border-border shadow-sm">
                  <img src={selectedPlayer.image || "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=400&h=500&fit=crop"} alt={selectedPlayer.name} className="w-full h-full object-cover object-top bg-muted/50" />
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                     <span className={`text-[10px] font-black px-2 py-1 rounded shadow-sm uppercase tracking-wider ${
                        selectedPlayer.status === "sold" ? "bg-success/20 text-success border border-success/30 backdrop-blur-md" : 
                        selectedPlayer.status === "active" ? "bg-primary/20 text-primary border border-primary/30 backdrop-blur-md" : 
                        "bg-background/80 text-foreground border border-border backdrop-blur-md"
                      }`}>
                        {selectedPlayer.status}
                      </span>
                     {selectedPlayer.playerId && (
                        <span className="text-[10px] font-black px-2 py-1 rounded shadow-sm bg-background/80 text-foreground border border-border uppercase backdrop-blur-md">
                          {selectedPlayer.playerId}
                        </span>
                     )}
                  </div>
                </div>
                
                <h2 className="text-2xl font-display font-bold text-center w-full truncate leading-tight">{selectedPlayer.name}</h2>
                <p className="text-sm text-muted-foreground uppercase tracking-widest mt-1 mb-8 text-center">{selectedPlayer.role}</p>

                {/* Auction specific quick numbers */}
                <div className="w-full grid grid-cols-2 gap-3 mt-auto">
                    <div className="bg-background rounded-xl p-3 border border-border text-center shadow-sm">
                       <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider mb-1">Base Price</p>
                       <p className="text-lg font-bold text-foreground">₹{selectedPlayer.basePrice}L</p>
                    </div>
                    {selectedPlayer.soldPrice && (
                       <div className="bg-success/10 rounded-xl p-3 border border-success/20 text-center shadow-sm">
                         <p className="text-[10px] text-success uppercase font-black tracking-wider mb-1">Sold Price</p>
                         <p className="text-lg font-bold text-success">₹{selectedPlayer.soldPrice}L</p>
                       </div>
                    )}
                </div>
              </div>
              
              {/* Right content: Data */}
              <div className="w-full md:w-2/3 p-8 overflow-y-auto custom-scrollbar relative">
                  
                  {/* Edit Button */}
                  <div className="absolute top-8 right-8 z-10">
                     <Button 
                       variant="outline" 
                       size="sm" 
                       className="gap-2"
                       onClick={() => {
                         // Close modal, open form, and set initial edit data
                         setEditingPlayer(selectedPlayer);
                         setView("form");
                         setSelectedPlayerId(null);
                       }}
                     >
                       <Edit2 size={14} /> Edit Details
                     </Button>
                  </div>

                  {/* Personal Details */}
                  <div className="mb-8 mt-4 md:mt-0">
                     <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest border-b border-border pb-2 mb-5">Personal Details</h3>
                     <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Contact Number</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.phone || "Not Provided"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Age</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.age || "—"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Country</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.country || "—"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Location</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.location || "—"}</p>
                        </div>
                     </div>
                  </div>

                  {/* Sport Details */}
                  <div className="mb-8">
                     <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest border-b border-border pb-2 mb-5">Sport Details</h3>
                     <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Category</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.category || "—"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Jersey Number</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.number || "—"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Previous Team</p>
                          <p className="font-medium text-foreground text-sm">{selectedPlayer.previousTeam || "—"}</p>
                        </div>
                        {selectedPlayer.videoLink && (
                          <div>
                            <p className="text-[10px] font-black text-muted-foreground/70 mb-1 uppercase tracking-widest">Promo Video</p>
                            <a href={selectedPlayer.videoLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium text-sm flex items-center gap-1">
                               View Video
                            </a>
                          </div>
                        )}
                     </div>
                  </div>

                  {/* Player Stats */}
                  {selectedPlayer.stats && typeof selectedPlayer.stats === 'object' && Object.keys(selectedPlayer.stats).length > 0 && (
                     <div className="mb-8">
                        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest border-b border-border pb-2 mb-5">Player Stats</h3>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                           {Object.entries(selectedPlayer.stats).map(([key, val]) => (
                             <div key={key} className="bg-muted/30 py-3 px-2 rounded-xl text-center border border-border shadow-sm">
                               <p className="text-[9px] text-muted-foreground/80 uppercase font-black tracking-widest mb-1 pointer-events-none">{key.substring(0, 3)}</p>
                               <p className="text-lg font-bold text-foreground leading-none">{val}</p>
                             </div>
                           ))}
                        </div>
                     </div>
                  )}

                  {/* Auction Details (if sold) */}
                  {selectedPlayer.status === "sold" && winningTeam && (
                    <div>
                       <h3 className="text-xs font-black text-success uppercase tracking-widest border-b border-success/20 pb-2 mb-5">Auction Result</h3>
                       <div className="bg-success/5 border border-success/20 rounded-2xl p-5 flex items-center gap-5 shadow-sm">
                          <div className="w-14 h-14 rounded-full bg-background flex items-center justify-center text-3xl shadow-inner border border-border shrink-0">
                             {winningTeam.logo}
                          </div>
                          <div>
                            <p className="text-[10px] text-success/80 font-black uppercase tracking-widest mb-1">Purchased By</p>
                            <p className="font-display font-bold text-xl text-foreground leading-none">{winningTeam.name}</p>
                          </div>
                          <div className="ml-auto text-right">
                             <p className="text-[10px] text-success/80 font-black uppercase tracking-widest mb-1">Amount</p>
                             <p className="font-display font-black text-2xl text-success leading-none">₹{selectedPlayer.soldPrice}L</p>
                          </div>
                       </div>
                    </div>
                  )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
