import { useAuctionStore } from "@/store/auctionStore";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, ArrowLeft, Upload, FileSpreadsheet, LayoutGrid, List, RotateCcw, Edit2, Loader2, Eye, ChevronLeft, ChevronRight, X, Phone, Search, Download } from "lucide-react";
import { uploadImage } from "@/lib/upload";
import { SafeImage } from "@/components/SafeImage";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { exportPointsTable, exportToPdf } from "@/lib/pdfExport";
import PlayerSlide from "@/components/PlayerSlide";
import PlayerPreviewSlide from "@/components/presentation/PlayerPreviewSlide";
import { toast } from "sonner";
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

type FormData = {
  playerId: string;
  name: string;
  age: string;
  role: string;
  location: string;
  previousTeam: string;
  image: string;
  phone: string;
  jerseySize: string;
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
  jerseySize: "",
};

const POSITIONS = ["Forward", "Keeper", "Defender"];

// Random mock stats seeded per position for variety
function defaultStats() {
  return { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 };
}


function PlayerForm({ 
  onSubmit, 
  initialData,
  onDelete,
}: { 
  onSubmit: (data: FormData) => void;
  initialData?: FormData | null;
  onDelete?: () => void;
}) {
  const [form, setForm] = useState<FormData>(initialData || emptyForm);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const imageRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadImage(file, { embed: true });
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  const validate = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) e.name = "Player name is required";
    const ageStr = form.age?.toString() || "";
    if (!ageStr.trim() || isNaN(Number(ageStr)) || Number(ageStr) <= 0) e.age = "Valid age is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const [showConfirm, setShowConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSubmit = () => {
    if (validate()) {
      if (initialData) {
        // Show confirmation for edits
        setShowConfirm(true);
      } else {
        onSubmit(form);
      }
    }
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

        {/* Jersey Size */}
        <div>
          <label className="text-sm font-medium text-foreground mb-1.5 block">Jersey Size</label>
          <Input
            placeholder="e.g. XL"
            value={form.jerseySize}
            onChange={(e) => setForm({ ...form, jerseySize: e.target.value })}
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
                <SafeImage src={form.image} alt="Player" className="w-full h-full object-cover" />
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

      <div className="bg-card border border-border border-t-0 rounded-b-xl p-4 flex justify-between items-center">
        {/* Delete button — only in edit mode */}
        {initialData && onDelete ? (
          <Button
            variant="outline"
            onClick={() => setShowDeleteConfirm(true)}
            className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <Trash2 size={15} /> Delete Player
          </Button>
        ) : <div />}
        <Button onClick={handleSubmit} className="gap-2">
          <Check size={16} /> {initialData ? "Save Changes" : "Register Player"}
        </Button>
      </div>

      {/* Edit confirmation dialog */}

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
              <Check size={28} />
            </div>
            <AlertDialogTitle className="text-xl font-display">Confirm Update?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to save changes to <span className="font-bold text-foreground">{form.name}</span>. This will update the player's details in the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { setShowConfirm(false); onSubmit(form); }}
              className="bg-primary text-black font-bold hover:bg-primary/90"
            >
              Yes, Save Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <div className="w-14 h-14 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-2">
              <Trash2 size={26} />
            </div>
            <AlertDialogTitle className="text-xl font-display">Delete Player?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to permanently delete <span className="font-bold text-foreground">{form.name}</span>. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { setShowDeleteConfirm(false); onDelete?.(); }}
              className="bg-destructive text-destructive-foreground font-bold hover:bg-destructive/90"
            >
              Yes, Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
            <SafeImage src={data.image} alt={data.name} className="w-24 h-24 rounded-full object-cover border-2 border-primary" />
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
            { label: "Jersey Size", value: data.jerseySize || "N/A" },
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

const convertDriveLink = (url: string) => {
  if (!url.includes("drive.google.com")) return url;
  try {
    const fileId = url.match(/[-\w]{25,}/);
    if (fileId) return `https://docs.google.com/uc?export=view&id=${fileId[0]}`;
  } catch (e) {
    console.warn("Failed to parse Google Drive link", url);
  }
  return url;
};

async function ingestRemoteImage(url: string): Promise<string> {
  if (!url || !url.startsWith("http")) return "";
  const directUrl = convertDriveLink(url);
  try {
    const response = await fetch(directUrl);
    if (!response.ok) throw new Error("Fetch failed");
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        try {
          const { saveLocalImage } = await import("@/lib/imageStorage");
          const localUrl = await saveLocalImage(dataUrl);
          resolve(localUrl);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.warn("Image ingestion failed for:", url, err);
    return directUrl; // Fallback to direct link
  }
}

function CsvImport({ onDone }: { onDone: () => void }) {
  const { addPlayer } = useAuctionStore();
  const [parsed, setParsed] = useState<FormData[]>([]);
  const [imported, setImported] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [ingestProgress, setIngestProgress] = useState(0);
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
      const jerseyIdx = headers.findIndex((h) => h.includes("jersey") || h.includes("size"));
      const prevIdx = headers.findIndex((h) => h.includes("previous") || h.includes("team"));
      const imgIdx = headers.findIndex((h) => h.includes("image") || h.includes("photo") || h.includes("link") || h.includes("url"));

      const rows: FormData[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (!cols[nameIdx]) continue;
        rows.push({
          playerId: cols[pidIdx] || `MSL26${String(i).padStart(3, '0')}`,
          name: cols[nameIdx] || "",
          age: cols[ageIdx] || "",
          role: cols[posIdx] || "Forward",
          phone: cols[phoneIdx] || "",
          location: cols[cols.length > locIdx ? locIdx : -1] || "",
          jerseySize: cols[cols.length > jerseyIdx ? jerseyIdx : -1] || "",
          previousTeam: cols[cols.length > prevIdx ? prevIdx : -1] || "",
          image: cols[imgIdx] || "",
        });
      }
      setParsed(rows);
    };
    reader.readAsText(file);
  };

  const confirmImport = async () => {
    setIngesting(true);
    for (let i = 0; i < parsed.length; i++) {
      const p = parsed[i];
      setIngestProgress(Math.round(((i + 1) / parsed.length) * 100));
      
      let localImage = p.image;
      if (p.image && p.image.startsWith("http")) {
        localImage = await ingestRemoteImage(p.image);
      }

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
        jerseySize: p.jerseySize,
        previousTeam: p.previousTeam,
        image: localImage || `https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop`,
        paymentScreenshot: "",
        stats: defaultStats(),
      });
    }
    setIngesting(false);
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
          <p className="text-muted-foreground text-sm mb-4">All players and their images are now offline-ready.</p>
          <Button onClick={onDone}>View All Players</Button>
        </div>
      ) : ingesting ? (
        <div className="bg-card border border-border border-t-0 rounded-b-xl p-6 text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-primary" size={40} />
          <h2 className="text-xl font-display font-bold mb-1">Ingesting Images...</h2>
          <p className="text-muted-foreground text-sm mb-4">Converting remote links for offline use ({ingestProgress}%)</p>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden max-w-xs mx-auto">
            <div 
              className="bg-primary h-full transition-all duration-300" 
              style={{ width: `${ingestProgress}%` }}
            />
          </div>
        </div>
      ) : parsed.length > 0 ? (
        <>
          <div className="bg-card border border-border border-y-0 p-4 max-h-[400px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Image Link</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsed.map((p, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-mono text-[10px]">{p.playerId}</TableCell>
                    <TableCell className="font-bold">{p.name}</TableCell>
                    <TableCell>{p.role}</TableCell>
                    <TableCell className="text-[10px] truncate max-w-[100px] text-muted-foreground">
                      {p.image || "No Link"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="bg-card border border-border border-t-0 rounded-b-xl p-6 flex flex-col gap-4">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-xs text-primary flex gap-3">
              <Upload size={16} className="shrink-0" />
              <p>
                <strong>Offline Sync:</strong> We will download and store all images from links locally. 
                This requires internet access for this one-time import.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setParsed([])}>Reset</Button>
              <Button className="flex-[2] glow-gold" onClick={confirmImport}>Confirm & Sync {parsed.length} Players</Button>
            </div>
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
            <span className="text-xs block mt-1">Columns: Name, Age, Position, Location, Phone, Jersey Size, Previous Team</span>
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
                {p.soldPrice ? `₹${p.soldPrice}` : `₹${p.basePrice}`}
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

function PlayerGallery({ players, onClose }: { players: any[]; onClose: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const next = () => setCurrentIndex((prev) => (prev + 1) % players.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + players.length) % players.length);

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const ids = players.map(p => `pdf-player-${p.id}`);
      const fileName = `MSL-PLAYER-PROFILES-${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportToPdf(ids, fileName, { orientation: "landscape" });
      toast.success("All profiles exported successfully!");
    } catch (err) {
      console.error("PDF export failed", err);
      toast.error("Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSingleExportPdf = async () => {
    setIsExporting(true);
    try {
      const currentPlayer = players[currentIndex];
      const id = `pdf-player-${currentPlayer.id}`;
      const fileName = `MSL-PLAYER-${currentPlayer.name.replace(/\s+/g, '_').toUpperCase()}.pdf`;
      await exportToPdf([id], fileName, { orientation: "landscape" });
      toast.success("Player profile exported!");
    } catch (err) {
      console.error("PDF export failed", err);
      toast.error("Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (players.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
      <div className="absolute top-6 left-8 z-[110] flex items-center gap-4">
        <div className="bg-primary/20 text-primary px-3 py-1 rounded-full border border-primary/30 backdrop-blur-md">
          <span className="text-xs font-black uppercase tracking-widest">Player Previewer</span>
        </div>
        <span className="text-white/40 text-sm font-mono">
          {currentIndex + 1} / {players.length}
        </span>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={isExporting}
          onClick={handleSingleExportPdf}
          className="ml-4 h-8 gap-2 bg-white/5 border-white/10 hover:bg-white/10 text-white"
        >
          {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          {isExporting ? "Exporting..." : "Export This PDF"}
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={isExporting}
          onClick={handleExportPdf}
          className="ml-2 h-8 gap-2 bg-primary/10 border-primary/20 hover:bg-primary/20 text-primary"
        >
          {isExporting ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
          {isExporting ? "Generating PDF..." : "Export All PDF"}
        </Button>
      </div>

      <button
        onClick={onClose}
        className="absolute top-6 right-8 z-[110] w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-colors group"
      >
        <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Navigation controls */}
      <button
        onClick={prev}
        className="absolute left-8 z-[110] w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-2xl backdrop-blur-sm"
      >
        <ChevronLeft size={32} />
      </button>

      <button
        onClick={next}
        className="absolute right-8 z-[110] w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-2xl backdrop-blur-sm"
      >
        <ChevronRight size={32} />
      </button>

      <div className="w-full h-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={players[currentIndex].id}
            initial={{ opacity: 0, scale: 0.9, rotateY: 45 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 1.1, rotateY: -45 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="w-full h-full"
          >
            <PlayerPreviewSlide 
              player={players[currentIndex]} 
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer shortcut help */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[110] flex gap-6 text-[10px] font-black uppercase tracking-[0.3em] text-white/30 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="border border-white/20 px-1.5 py-0.5 rounded">←</span>
          <span>Previous</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-white/20 px-1.5 py-0.5 rounded">→</span>
          <span>Next</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-white/20 px-1.5 py-0.5 rounded">ESC</span>
          <span>Close</span>
        </div>
      </div>


      {/* Hidden container for PDF generation */}
      <div className="fixed -left-[5000px] top-0">
        {players.map(p => (
           <div key={p.id} id={`pdf-player-${p.id}`} className="w-[1920px] h-[1080px] bg-[#050505] overflow-hidden">
              <PlayerPreviewSlide player={p} isStatic={true} />
           </div>
        ))}
      </div>
    </div>
  );
}

export default function PlayersPage() {
  const { players, teams, addPlayer, updatePlayer, removePlayer } = useAuctionStore();
  const [view, setView] = useState<"list" | "form" | "preview" | "csv" | "gallery">("list");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  // State for tracking the player currently being edited
  const [editingPlayer, setEditingPlayer] = useState<any | null>(null);
  const [lastSubmission, setLastSubmission] = useState<FormData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.playerId && p.playerId.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
        jerseySize: data.jerseySize,
        previousTeam: data.previousTeam,
        image: data.image || editingPlayer.image,
      });
      toast.success(`${data.name}'s details updated successfully!`);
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
        stats: defaultStats(),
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
        <PlayerForm
          initialData={editingPlayer}
          onSubmit={handleSubmit}
          onDelete={editingPlayer ? () => {
            removePlayer(editingPlayer.id);
            setEditingPlayer(null);
            setView("list");
          } : undefined}
        />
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

  if (view === "gallery") {
    return <PlayerGallery players={filteredPlayers} onClose={() => setView("list")} />;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Players</h1>
          <p className="text-muted-foreground mt-1">
            {searchQuery ? `${filteredPlayers.length} matches found` : `${players.length} players in the pool`}
          </p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="relative group mr-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <Input
              placeholder="Search players..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-64 bg-muted/40 border-border/50 focus:bg-muted/60 focus:border-primary/50 transition-all rounded-xl"
            />
          </div>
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
          <Button variant="outline" className="gap-2 border-primary/30 text-primary hover:bg-primary/5 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]" onClick={() => setView("gallery")}>
            <Eye size={16} /> Preview Gallery
          </Button>
          <Button className="gap-2" onClick={() => {
            setEditingPlayer(null);
            setView("form");
          }}>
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
              players={filteredPlayers}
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
            {filteredPlayers.map((p, i) => (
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
                <SafeImage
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
                  <p className="text-xs text-[hsl(var(--success))] mt-2 font-medium">Sold for ₹{p.soldPrice}</p>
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
                       <p className="text-lg font-bold text-foreground">₹{selectedPlayer.basePrice}</p>
                    </div>
                    {selectedPlayer.soldPrice && (
                       <div className="bg-success/10 rounded-xl p-3 border border-success/20 text-center shadow-sm">
                         <p className="text-[10px] text-success uppercase font-black tracking-wider mb-1">Sold Price</p>
                         <p className="text-lg font-bold text-success">₹{selectedPlayer.soldPrice}</p>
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
                         // Map Player to FormData
                          setEditingPlayer({
                            id: selectedPlayer.id,
                            playerId: selectedPlayer.playerId,
                            name: selectedPlayer.name,
                            age: (selectedPlayer.age || "").toString(),
                            role: selectedPlayer.role,
                            location: selectedPlayer.location,
                            previousTeam: selectedPlayer.previousTeam,
                            image: selectedPlayer.image,
                            phone: selectedPlayer.phone || "",
                          });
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
                             <SafeImage src={winningTeam.logo} alt={winningTeam.name} className="w-full h-full object-contain" />
                          </div>
                          <div>
                            <p className="text-[10px] text-success/80 font-black uppercase tracking-widest mb-1">Purchased By</p>
                            <p className="font-display font-bold text-xl text-foreground leading-none">{winningTeam.name}</p>
                          </div>
                          <div className="ml-auto text-right">
                             <p className="text-[10px] text-success/80 font-black uppercase tracking-widest mb-1">Amount</p>
                             <p className="font-display font-black text-2xl text-success leading-none">₹{selectedPlayer.soldPrice}</p>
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
