import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle, Upload } from "lucide-react";

const POSITIONS = ["Forward", "Defender", "Keeper"];

const RegisterPlayerPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    role: "Forward",
    location: "",
    previous_team: "",
    jersey_size: "",
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const uploadFile = async (file: File, folder: string) => {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("registrations").upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from("registrations").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.role) {
      toast.error("Please fill in Name, Phone and Position");
      return;
    }
    setLoading(true);
    try {
      let image_url: string | null = null;
      if (imageFile) image_url = await uploadFile(imageFile, "players");

      const { error } = await supabase.from("player_registrations").insert({
        name: form.name.trim(),
        phone: form.phone.trim(),
        age: form.age ? parseInt(form.age) : null,
        role: form.role,
        location: form.location.trim() || null,
        previous_team: form.previous_team.trim() || null,
        jersey_size: form.jersey_size.trim() || null,
        image_url,
      });

      if (error) throw error;
      setSubmitted(true);
      toast.success("Registration submitted!");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({ name: "", phone: "", age: "", role: "Forward", location: "", previous_team: "", jersey_size: "" });
    setImageFile(null);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass rounded-xl p-10 text-center max-w-md">
          <CheckCircle className="h-16 w-16 text-gold mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gold mb-2">Registration Complete!</h1>
          <p className="text-muted-foreground">Your registration has been submitted. The admin will review and approve it. Your MSL ID will be assigned upon approval.</p>
          <Button onClick={resetForm} className="mt-6 gradient-gold text-primary-foreground">
            Register Another Player
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 mb-4 rounded-2xl bg-primary/10 p-4 border border-primary/20 flex items-center justify-center shadow-lg">
             <img src="/Logo-dark.svg" alt="MSL Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-display font-black text-white tracking-tighter uppercase mb-1">
            PLAYER <span className="text-primary">REGISTRATION</span>
          </h1>
          <p className="text-[10px] font-black text-primary/60 uppercase tracking-[0.3em]">Mahi Super League 2026</p>
        </div>

        <div className="glass rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div className="space-y-1.5">
              <Label>Player Name <span className="text-destructive">*</span></Label>
              <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Full name" required maxLength={100} />
            </div>

            {/* Age & Phone in grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input type="number" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="e.g. 24" min={10} max={60} />
              </div>
              <div className="space-y-1.5">
                <Label>Contact Number <span className="text-destructive">*</span></Label>
                <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" required maxLength={20} />
              </div>
            </div>

            {/* Playing Position */}
            <div className="space-y-2">
              <Label>Playing Position <span className="text-destructive">*</span></Label>
              <div className="flex gap-2 flex-wrap">
                {POSITIONS.map((pos) => (
                  <button key={pos} type="button" onClick={() => update("role", pos)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      form.role === pos ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"
                    }`}>
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <Label>Location</Label>
              <Input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Mumbai, Maharashtra" maxLength={100} />
            </div>

            {/* Last Season Team */}
            <div className="space-y-1.5">
              <Label>Last Season Team Name</Label>
              <Input value={form.previous_team} onChange={(e) => update("previous_team", e.target.value)} placeholder="e.g. FC United" maxLength={100} />
            </div>

            {/* Jersey Size */}
            <div className="space-y-1.5">
              <Label>Jersey Size</Label>
              <Input value={form.jersey_size} onChange={(e) => update("jersey_size", e.target.value)} placeholder="e.g. XL" maxLength={10} />
            </div>

            {/* Player Photo */}
            <div className="space-y-1.5">
              <Label>Player Photo</Label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border cursor-pointer hover:border-primary/50 transition-colors">
                <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-muted-foreground truncate">{imageFile?.name || "Click to upload photo"}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </label>
            </div>

            <Button type="submit" className="w-full gradient-gold text-primary-foreground font-semibold mt-2" disabled={loading}>
              {loading ? "Submitting..." : "Submit Registration"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPlayerPage;
