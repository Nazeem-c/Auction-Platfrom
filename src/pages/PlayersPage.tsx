import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, ArrowLeft, User, MapPin, Shield, Upload, FileSpreadsheet, Image } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormData = {
  name: string;
  number: string;
  role: string;
  location: string;
  previousTeam: string;
  image: string;
  paymentScreenshot: string;
};

const emptyForm: FormData = { name: "", number: "", role: "Forward", location: "", previousTeam: "", image: "", paymentScreenshot: "" };

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

function PlayerForm({ onSubmit }: { onSubmit: (data: FormData) => void }) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [step, setStep] = useState(0);
  const imageRef = useRef<HTMLInputElement>(null);
  const paymentRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File | undefined, field: "image" | "paymentScreenshot") => {
    if (!file) return;
    const url = await fileToDataUrl(file);
    setForm((f) => ({ ...f, [field]: url }));
  };

  const steps = [
    {
      title: "Player Identity",
      description: "Name, jersey number & location",
      icon: <User size={20} />,
      fields: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Full Name <span className="text-destructive">*</span></label>
            <Input placeholder="e.g. Lionel Messi" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Jersey Number <span className="text-destructive">*</span></label>
              <Input placeholder="e.g. 10" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Location</label>
              <Input placeholder="e.g. Mumbai" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Previous Team</label>
            <Input placeholder="e.g. FC Barcelona" value={form.previousTeam} onChange={(e) => setForm({ ...form, previousTeam: e.target.value })} className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base" />
          </div>
        </div>
      ),
    },
    {
      title: "Position",
      description: "Select the player's position",
      icon: <Shield size={20} />,
      fields: (
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Position <span className="text-destructive">*</span></label>
          <div className="grid grid-cols-2 gap-3">
            {["Forward", "Midfielder", "Defender", "Goalkeeper"].map((r) => (
              <button key={r} type="button" onClick={() => setForm({ ...form, role: r })} className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all ${form.role === r ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:border-muted-foreground"}`}>
                {r}
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Uploads",
      description: "Player photo & payment screenshot",
      icon: <Image size={20} />,
      fields: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Player Photo</label>
            <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0], "image")} />
            {form.image ? (
              <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-border">
                <img src={form.image} alt="Player" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setForm({ ...form, image: "" })} className="absolute top-1 right-1 bg-destructive/80 rounded-full p-1"><Trash2 size={12} /></button>
              </div>
            ) : (
              <button type="button" onClick={() => imageRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center text-muted-foreground hover:border-primary/50 transition-colors">
                <Upload size={24} className="mx-auto mb-2" />
                <span className="text-sm">Click to upload player photo</span>
              </button>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Payment Screenshot <span className="text-destructive">*</span></label>
            <input ref={paymentRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0], "paymentScreenshot")} />
            {form.paymentScreenshot ? (
              <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-border">
                <img src={form.paymentScreenshot} alt="Payment" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setForm({ ...form, paymentScreenshot: "" })} className="absolute top-1 right-1 bg-destructive/80 rounded-full p-1"><Trash2 size={12} /></button>
              </div>
            ) : (
              <button type="button" onClick={() => paymentRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center text-muted-foreground hover:border-primary/50 transition-colors">
                <Upload size={24} className="mx-auto mb-2" />
                <span className="text-sm">Click to upload payment proof</span>
              </button>
            )}
          </div>
        </div>
      ),
    },
  ];

  const canProceed = step === 0 ? form.name.trim() !== "" && form.number.trim() !== "" : step === 2 ? form.paymentScreenshot !== "" : true;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-t-xl overflow-hidden">
        <div className="h-2 gradient-gold" />
        <div className="bg-card border border-border border-t-0 p-6 rounded-b-none">
          <h1 className="text-2xl font-display font-bold">Player Registration</h1>
          <p className="text-muted-foreground text-sm mt-1">Add a new player to the auction pool</p>
        </div>
      </div>
      <div className="bg-card border-x border-border px-6 py-3">
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="bg-card border border-border border-t-0 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">{steps[step].icon}</div>
            <div>
              <h2 className="font-display font-semibold text-lg">{steps[step].title}</h2>
              <p className="text-xs text-muted-foreground">{steps[step].description}</p>
            </div>
          </div>
          {steps[step].fields}
        </motion.div>
      </AnimatePresence>
      <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-between">
        <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="gap-2"><ArrowLeft size={16} /> Back</Button>
        {step < steps.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed}>Next</Button>
        ) : (
          <Button onClick={() => onSubmit(form)} disabled={!canProceed} className="gap-2"><Check size={16} /> Submit</Button>
        )}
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
          <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] flex items-center justify-center mx-auto mb-3"><Check size={28} /></div>
          <h1 className="text-2xl font-display font-bold">Player Registered!</h1>
          <p className="text-muted-foreground text-sm mt-1">The player has been added to the auction pool</p>
        </div>
      </div>
      <div className="bg-card border border-border border-t-0 p-6 space-y-4">
        {data.image && (
          <div className="flex justify-center mb-2">
            <img src={data.image} alt={data.name} className="w-24 h-24 rounded-full object-cover border-2 border-primary" />
          </div>
        )}
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Submission Summary</h3>
        <div className="space-y-3">
          {[
            { label: "Name", value: data.name },
            { label: "Number", value: `#${data.number}` },
            { label: "Position", value: data.role },
            { label: "Location", value: data.location || "N/A" },
            { label: "Previous Team", value: data.previousTeam || "N/A" },
            { label: "Payment Proof", value: data.paymentScreenshot ? "✓ Uploaded" : "Not provided" },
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
      const nameIdx = headers.findIndex((h) => h.includes("name"));
      const numIdx = headers.findIndex((h) => h.includes("number") || h.includes("jersey"));
      const posIdx = headers.findIndex((h) => h.includes("position") || h.includes("role"));
      const locIdx = headers.findIndex((h) => h.includes("location") || h.includes("city"));
      const prevIdx = headers.findIndex((h) => h.includes("previous") || h.includes("team"));

      const rows: FormData[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (!cols[nameIdx]) continue;
        rows.push({
          name: cols[nameIdx] || "",
          number: cols[numIdx] || "",
          role: cols[posIdx] || "Forward",
          location: cols[locIdx] || "",
          previousTeam: cols[prevIdx] || "",
          image: "",
          paymentScreenshot: "",
        });
      }
      setParsed(rows);
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    parsed.forEach((p) => {
      addPlayer({
        name: p.name,
        number: p.number,
        age: 0,
        basePrice: 0,
        category: "Silver",
        role: p.role,
        country: "",
        location: p.location,
        previousTeam: p.previousTeam,
        image: `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
        paymentScreenshot: "",
        stats: { pace: 70, shooting: 70, passing: 70, dribbling: 70, defending: 70, physical: 70 },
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
          <p className="text-muted-foreground text-sm mt-1">Upload a CSV with columns: Name, Number, Position, Location, Previous Team</p>
        </div>
      </div>

      {imported ? (
        <div className="bg-card border border-border border-t-0 rounded-b-xl p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] flex items-center justify-center mx-auto mb-3"><Check size={28} /></div>
          <h2 className="text-xl font-display font-bold mb-1">{parsed.length} players imported!</h2>
          <p className="text-muted-foreground text-sm mb-4">All players have been added to the pool</p>
          <Button onClick={onDone}>View All Players</Button>
        </div>
      ) : parsed.length > 0 ? (
        <>
          <div className="bg-card border border-border border-t-0 p-6 max-h-80 overflow-y-auto">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">Preview ({parsed.length} players)</h3>
            <div className="space-y-2">
              {parsed.map((p, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <span className="text-primary font-display font-bold text-sm w-8">#{p.number || "—"}</span>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-foreground">{p.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{p.role} · {p.location || "N/A"}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.previousTeam || "—"}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-between">
            <Button variant="ghost" onClick={() => setParsed([])}>Cancel</Button>
            <Button onClick={confirmImport} className="gap-2"><Check size={16} /> Import {parsed.length} Players</Button>
          </div>
        </>
      ) : (
        <div className="bg-card border border-border border-t-0 rounded-b-xl p-6">
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-12 text-center text-muted-foreground hover:border-primary/50 transition-colors">
            <FileSpreadsheet size={32} className="mx-auto mb-3" />
            <span className="text-sm font-medium block">Click to upload CSV file</span>
            <span className="text-xs block mt-1">Expected columns: Name, Number, Position, Location, Previous Team</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function PlayersPage() {
  const { players, addPlayer, removePlayer } = useAuctionStore();
  const [view, setView] = useState<"list" | "form" | "preview" | "csv">("list");
  const [lastSubmission, setLastSubmission] = useState<FormData | null>(null);

  const handleSubmit = (data: FormData) => {
    addPlayer({
      name: data.name,
      number: data.number,
      age: 0,
      basePrice: 0,
      category: "Silver",
      role: data.role,
      country: "",
      location: data.location,
      previousTeam: data.previousTeam,
      image: data.image || `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
      paymentScreenshot: data.paymentScreenshot,
      stats: { pace: 70, shooting: 70, passing: 70, dribbling: 70, defending: 70, physical: 70 },
    });
    setLastSubmission(data);
    setView("preview");
  };

  if (view === "form") {
    return (
      <div className="min-h-screen bg-background p-8">
        <Button variant="ghost" className="mb-6 gap-2" onClick={() => setView("list")}><ArrowLeft size={16} /> Back to Players</Button>
        <PlayerForm onSubmit={handleSubmit} />
      </div>
    );
  }

  if (view === "csv") {
    return (
      <div className="min-h-screen bg-background p-8">
        <Button variant="ghost" className="mb-6 gap-2" onClick={() => setView("list")}><ArrowLeft size={16} /> Back to Players</Button>
        <CsvImport onDone={() => setView("list")} />
      </div>
    );
  }

  if (view === "preview" && lastSubmission) {
    return (
      <div className="min-h-screen bg-background p-8">
        <SubmissionPreview data={lastSubmission} onDone={() => setView("list")} onAnother={() => setView("form")} />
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
          <Button variant="outline" className="gap-2" onClick={() => setView("csv")}><FileSpreadsheet size={16} /> CSV Import</Button>
          <Button className="gap-2" onClick={() => setView("form")}><Plus size={16} /> Add Player</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {players.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className="bg-card border border-border rounded-xl overflow-hidden group relative">
            <div className="h-48 overflow-hidden">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-3 left-3">
                <span className={`text-xs font-bold px-2 py-1 rounded ${p.status === "sold" ? "bg-[hsl(var(--success))]/20 text-[hsl(var(--success))]" : p.status === "active" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {p.status.toUpperCase()}
                </span>
              </div>
              {p.number && (
                <div className="absolute top-3 right-12 bg-background/80 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-display font-bold text-foreground">#{p.number}</div>
              )}
              <button onClick={() => removePlayer(p.id)} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive/80 p-1.5 rounded-lg"><Trash2 size={14} /></button>
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-display font-semibold text-lg leading-tight">{p.name}</h3>
                {p.basePrice > 0 && <span className="text-primary font-display font-bold text-sm">₹{p.basePrice}L</span>}
              </div>
              <p className="text-xs text-muted-foreground">{p.role} · {p.location || p.country} {p.previousTeam ? `· ex-${p.previousTeam}` : ""}</p>
              {p.soldPrice && <p className="text-xs text-[hsl(var(--success))] mt-2 font-medium">Sold for ₹{p.soldPrice}L</p>}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
