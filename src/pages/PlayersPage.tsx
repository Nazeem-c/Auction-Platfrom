import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, ArrowLeft, User, MapPin, Shield, Trophy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormData = {
  name: string;
  age: string;
  basePrice: string;
  category: string;
  role: string;
  country: string;
};

const emptyForm: FormData = { name: "", age: "", basePrice: "", category: "Platinum", role: "Forward", country: "" };

function PlayerForm({ onSubmit }: { onSubmit: (data: FormData) => void }) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Player Identity",
      description: "Enter the player's basic information",
      icon: <User size={20} />,
      fields: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">
              Full Name <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. Lionel Messi"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Age</label>
              <Input
                placeholder="e.g. 25"
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                Country
              </label>
              <Input
                placeholder="e.g. Argentina"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-base"
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Player Role",
      description: "Select the player's position and category",
      icon: <Shield size={20} />,
      fields: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Position</label>
            <div className="grid grid-cols-2 gap-3">
              {["Forward", "Midfielder", "Defender", "Goalkeeper"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                    form.role === r
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-muted-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
            <div className="grid grid-cols-2 gap-3">
              {["Diamond", "Platinum", "Gold", "Silver"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, category: c })}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                    form.category === c
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-muted-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Base Price",
      description: "Set the player's starting auction price",
      icon: <Trophy size={20} />,
      fields: (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">
              Base Price (in Lakhs) <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. 50"
              type="number"
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              className="border-0 border-b-2 border-muted rounded-none bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary text-2xl font-display"
            />
            {form.basePrice && (
              <p className="text-sm text-muted-foreground mt-2">
                Starting bid: <span className="text-primary font-semibold">₹{form.basePrice}L</span>
              </p>
            )}
          </div>
        </div>
      ),
    },
  ];

  const canProceed = step === 0 ? form.name.trim() !== "" : step === 2 ? form.basePrice.trim() !== "" : true;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header bar */}
      <div className="rounded-t-xl overflow-hidden">
        <div className="h-2 gradient-gold" />
        <div className="bg-card border border-border border-t-0 p-6 rounded-b-none">
          <h1 className="text-2xl font-display font-bold">Player Registration</h1>
          <p className="text-muted-foreground text-sm mt-1">Add a new player to the auction pool</p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-card border-x border-border px-6 py-3">
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Form card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="bg-card border border-border border-t-0 p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              {steps[step].icon}
            </div>
            <div>
              <h2 className="font-display font-semibold text-lg">{steps[step].title}</h2>
              <p className="text-xs text-muted-foreground">{steps[step].description}</p>
            </div>
          </div>
          {steps[step].fields}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
          className="gap-2"
        >
          <ArrowLeft size={16} /> Back
        </Button>
        {step < steps.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed}>
            Next
          </Button>
        ) : (
          <Button onClick={() => onSubmit(form)} disabled={!canProceed} className="gap-2">
            <Check size={16} /> Submit
          </Button>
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
          <div className="w-14 h-14 rounded-full bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] flex items-center justify-center mx-auto mb-3">
            <Check size={28} />
          </div>
          <h1 className="text-2xl font-display font-bold">Player Registered!</h1>
          <p className="text-muted-foreground text-sm mt-1">The player has been added to the auction pool</p>
        </div>
      </div>

      <div className="bg-card border border-border border-t-0 p-6 space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Submission Summary</h3>
        <div className="space-y-3">
          {[
            { label: "Name", value: data.name },
            { label: "Age", value: data.age || "N/A" },
            { label: "Country", value: data.country || "Unknown" },
            { label: "Position", value: data.role },
            { label: "Category", value: data.category },
            { label: "Base Price", value: `₹${data.basePrice}L` },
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

export default function PlayersPage() {
  const { players, addPlayer, removePlayer } = useAuctionStore();
  const [view, setView] = useState<"list" | "form" | "preview">("list");
  const [lastSubmission, setLastSubmission] = useState<FormData | null>(null);

  const handleSubmit = (data: FormData) => {
    addPlayer({
      name: data.name,
      age: Number(data.age) || 20,
      basePrice: Number(data.basePrice),
      category: data.category,
      role: data.role,
      country: data.country || "Unknown",
      image: `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
      stats: { pace: 75, shooting: 75, passing: 75, dribbling: 75, defending: 75, physical: 75 },
    });
    setLastSubmission(data);
    setView("preview");
  };

  if (view === "form") {
    return (
      <div className="min-h-screen bg-background p-8">
        <Button variant="ghost" className="mb-6 gap-2" onClick={() => setView("list")}>
          <ArrowLeft size={16} /> Back to Players
        </Button>
        <PlayerForm onSubmit={handleSubmit} />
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
        <Button className="gap-2" onClick={() => setView("form")}>
          <Plus size={16} /> Add Player
        </Button>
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
                <span className={`text-xs font-bold px-2 py-1 rounded ${p.status === "sold" ? "bg-[hsl(var(--success))]/20 text-[hsl(var(--success))]" : p.status === "active" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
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
                <p className="text-xs text-[hsl(var(--success))] mt-2 font-medium">Sold for ₹{p.soldPrice}L</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
