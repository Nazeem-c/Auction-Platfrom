import { useState, useRef, useMemo } from "react";
import { SafeImage } from "./SafeImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Upload, Check, Loader2, Search } from "lucide-react";
import { uploadImage } from "@/lib/upload";
import { useAuctionStore } from "@/store/auctionStore";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export type TeamFormData = {
  name: string;
  logo: string;
  managerName: string;
  iconPlayerName: string;
  iconPlayerPhoto: string;
  color: string;
  purse: string;
  championships: string;
  videoLink: string;
};

const emptyForm: TeamFormData = {
  name: "",
  logo: "",
  managerName: "",
  iconPlayerName: "",
  iconPlayerPhoto: "",
  color: "210 90% 55%",
  purse: "5000",
  championships: "0",
  videoLink: "",
};


const COLORS = [
  { label: "Red", value: "0 85% 55%" },
  { label: "Blue", value: "210 90% 55%" },
  { label: "Green", value: "142 76% 40%" },
  { label: "Gold", value: "45 100% 55%" },
  { label: "Purple", value: "280 80% 55%" },
  { label: "Orange", value: "25 95% 55%" },
  { label: "Cyan", value: "190 90% 50%" },
  { label: "Pink", value: "330 80% 55%" },
];

interface TeamFormProps {
  onSubmit: (data: TeamFormData) => void;
  initialData?: TeamFormData | null;
  onDelete?: () => void;
}

export default function TeamForm({ onSubmit, initialData, onDelete }: TeamFormProps) {
  const { players } = useAuctionStore();
  const [form, setForm] = useState<TeamFormData>(initialData || emptyForm);
  const [isUploading, setIsUploading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof TeamFormData, string>>>({});
  const logoRef = useRef<HTMLInputElement>(null);
  const iconPhotoRef = useRef<HTMLInputElement>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const iconPlayers = useMemo(() => 
    players.filter(p => p.isIcon),
    [players]
  );

  const handleFileChange = async (file: File | undefined, field: "logo" | "iconPlayerPhoto" | "videoLink") => {
    if (!file) return;
    
    setIsUploading(prev => ({ ...prev, [field]: true }));
    try {
      const url = await uploadImage(file, { embed: true });
      setForm((f) => ({ ...f, [field]: url }));
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(prev => ({ ...prev, [field]: false }));
    }
  };

  const validate = () => {
    const e: Partial<Record<keyof TeamFormData, string>> = {};
    if (!form.name.trim()) e.name = "Team name is required";
    if (!form.logo.trim()) e.logo = "Team logo image is required";
    if (!form.managerName.trim()) e.managerName = "Manager name is required";
    if (!form.purse.trim() || isNaN(Number(form.purse)) || Number(form.purse) < 0) e.purse = "Valid purse is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      if (initialData) {
        setShowConfirm(true);
      } else {
        onSubmit(form);
      }
    }
  };

  const update = (key: keyof TeamFormData, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* Team Name */}
        <div className="space-y-1.5">
          <Label>Team Name *</Label>
          <Input 
            value={form.name} 
            onChange={(e) => update("name", e.target.value)} 
            placeholder="Thunder FC" 
            required 
            maxLength={100} 
          />
          {errors.name && <p className="text-destructive text-xs">{errors.name}</p>}
        </div>

        {/* Logo Upload */}
        <div className="space-y-1.5">
          <Label>Team Logo *</Label>
          
          <div className="mt-2">
            <input
              ref={logoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0], "logo")}
            />
            {form.logo && (form.logo.startsWith("data:") || form.logo.startsWith("local-img://")) ? (
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-border">
                  <SafeImage src={form.logo} alt="Logo" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => update("logo", "")}
                    className="absolute top-1 right-1 bg-destructive/80 rounded-full p-1"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">Custom logo uploaded ✓</span>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => logoRef.current?.click()}
                className="gap-2"
                disabled={isUploading.logo}
              >
                {isUploading.logo ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} 
                {isUploading.logo ? "Uploading..." : "Upload Team Logo"}
              </Button>
            )}
            {errors.logo && <p className="text-destructive text-xs mt-1">{errors.logo}</p>}
          </div>
        </div>

        {/* Team Presentation Video */}
        <div className="space-y-1.5">
          <Label>Team Presentation Video Path</Label>
          <Input 
            value={form.videoLink || ""} 
            onChange={(e) => update("videoLink", e.target.value)} 
            placeholder="e.g. /videos/team-intro.mp4" 
          />
          <p className="text-xs text-muted-foreground mt-1">Place the video in the <code className="bg-muted px-1 rounded">public/</code> folder and type its path here for the smoothest playback.</p>
        </div>

        {/* Team Color */}
        <div className="space-y-1.5">
          <Label>Team Color</Label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button 
                key={c.value} 
                type="button" 
                onClick={() => update("color", c.value)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === c.value ? "scale-125 border-foreground" : "border-transparent"}`}
                style={{ backgroundColor: `hsl(${c.value})` }}
                title={c.label}
              />
            ))}
          </div>
        </div>

        {/* Manager Details */}
        <div className="space-y-1.5">
          <Label>Manager Name *</Label>
          <Input 
            value={form.managerName} 
            onChange={(e) => update("managerName", e.target.value)} 
            placeholder="John Smith" 
            required 
            maxLength={100} 
          />
          {errors.managerName && <p className="text-destructive text-xs">{errors.managerName}</p>}
        </div>

        {/* Icon Player Selection */}
        <div className="space-y-1.5">
          <Label>Select Icon Player</Label>
          <Select 
            value={players.find(p => p.name === form.iconPlayerName && p.image === form.iconPlayerPhoto)?.id || "none"} 
            onValueChange={(val) => {
              if (val === "none") {
                setForm(f => ({ ...f, iconPlayerName: "", iconPlayerPhoto: "" }));
              } else {
                const p = players.find(p => p.id === val);
                if (p) {
                  setForm(f => ({ ...f, iconPlayerName: p.name, iconPlayerPhoto: p.image }));
                }
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Search or select icon player..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Icon Player</SelectItem>
              {iconPlayers.map(p => (
                <SelectItem key={p.id} value={p.id}>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-border">
                      <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <span>{p.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {form.iconPlayerPhoto && (
            <div className="mt-3 flex items-center gap-4 bg-muted/30 p-3 rounded-xl border border-border">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary shadow-sm">
                <SafeImage src={form.iconPlayerPhoto} alt={form.iconPlayerName} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">{form.iconPlayerName}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Selected Icon</p>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="ml-auto text-muted-foreground hover:text-destructive h-8 w-8"
                onClick={() => setForm(f => ({ ...f, iconPlayerName: "", iconPlayerPhoto: "" }))}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          )}
        </div>

        {/* Purse */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Purse (₹L) *</Label>
            <Input 
              type="number" 
              value={form.purse} 
              onChange={(e) => update("purse", e.target.value)} 
              placeholder="5000" 
              min={0} 
              required
            />
            {errors.purse && <p className="text-destructive text-xs">{errors.purse}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Championships</Label>
            <Input 
              type="number" 
              value={form.championships} 
              onChange={(e) => update("championships", e.target.value)} 
              placeholder="0" 
              min={0} 
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-border">
        {initialData && onDelete ? (
          <Button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <Trash2 size={15} /> Delete Team
          </Button>
        ) : <div />}
        <Button type="submit" className="gap-2 gradient-gold text-black font-bold">
          <Check size={16} /> {initialData ? "Save Changes" : "Register Team"}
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
              You are about to save changes to <span className="font-bold text-foreground">{form.name}</span>.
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
            <AlertDialogTitle className="text-xl font-display">Delete Team?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to permanently delete <span className="font-bold text-foreground">{form.name}</span>.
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
    </form>
  );
}
