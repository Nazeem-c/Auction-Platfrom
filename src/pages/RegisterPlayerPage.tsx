import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle, Upload, User } from "lucide-react";

const ROLES = ["Forward", "Midfielder", "Defender", "Goalkeeper"];
const CATEGORIES = ["Diamond", "Platinum", "Gold", "Silver"];

const RegisterPlayerPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    role: "Forward",
    country: "",
    location: "",
    previous_team: "",
    category: "Gold",
    base_price: "100",
    video_link: "",
    playerId: "",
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
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);
    try {
      let image_url: string | null = null;
      let payment_screenshot_url: string | null = null;

      if (imageFile) image_url = await uploadFile(imageFile, "players");
      if (paymentFile) payment_screenshot_url = await uploadFile(paymentFile, "payments");

      const { error } = await supabase.from("player_registrations").insert({
        name: form.name.trim(),
        phone: form.phone.trim(),
        age: form.age ? parseInt(form.age) : null,
        role: form.role,
        country: form.country.trim() || null,
        location: form.location.trim() || null,
        previous_team: form.previous_team.trim() || null,
        category: form.category,
        base_price: parseInt(form.base_price) || 100,
        video_link: form.video_link.trim() || null,
        image_url,
        payment_screenshot_url,
        // @ts-ignore - Adding this if the column exists but types aren't updated
        player_id: form.playerId.trim() || null,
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

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass rounded-xl p-10 text-center max-w-md">
          <CheckCircle className="h-16 w-16 text-gold mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gold mb-2">Registration Complete!</h1>
          <p className="text-muted-foreground">Your registration has been submitted. The admin will review and approve it.</p>
          <Button onClick={() => { setSubmitted(false); setForm({ name: "", phone: "", age: "", role: "Forward", country: "", location: "", previous_team: "", category: "Gold", base_price: "100", video_link: "", playerId: "" }); setImageFile(null); setPaymentFile(null); }} className="mt-6 gradient-gold text-primary-foreground">
            Register Another Player
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gold mb-1">Player Registration</h1>
          <p className="text-muted-foreground text-sm">Fill out the form to register for the auction</p>
        </div>

        <div className="glass rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Player ID (Optional)</Label>
                <Input value={form.playerId} onChange={(e) => update("playerId", e.target.value)} placeholder="MSL001" maxLength={20} />
              </div>

              <div className="space-y-1.5">
                <Label>Full Name *</Label>
                <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="John Doe" required maxLength={100} />
              </div>

              <div className="space-y-1.5">
                <Label>Phone Number *</Label>
                <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" required maxLength={20} />
              </div>

              <div className="space-y-1.5">
                <Label>Age</Label>
                <Input type="number" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="25" min={10} max={60} />
              </div>

              <div className="space-y-1.5">
                <Label>Position *</Label>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((r) => (
                    <button key={r} type="button" onClick={() => update("role", r)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${form.role === r ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button key={c} type="button" onClick={() => update("category", c)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${form.category === c ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Country</Label>
                <Input value={form.country} onChange={(e) => update("country", e.target.value)} placeholder="India" maxLength={50} />
              </div>

              <div className="space-y-1.5">
                <Label>Location</Label>
                <Input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Mumbai" maxLength={100} />
              </div>

              <div className="space-y-1.5">
                <Label>Previous Team</Label>
                <Input value={form.previous_team} onChange={(e) => update("previous_team", e.target.value)} placeholder="FC United" maxLength={100} />
              </div>

              <div className="space-y-1.5">
                <Label>Base Price (₹L)</Label>
                <Input type="number" value={form.base_price} onChange={(e) => update("base_price", e.target.value)} placeholder="100" min={10} />
              </div>

              <div className="space-y-1.5">
                <Label>Video Link</Label>
                <Input value={form.video_link} onChange={(e) => update("video_link", e.target.value)} placeholder="https://youtube.com/..." maxLength={500} />
              </div>

              <div className="space-y-1.5">
                <Label>Player Photo</Label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground truncate">{imageFile?.name || "Choose file"}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                </label>
              </div>

              <div className="space-y-1.5">
                <Label>Payment Screenshot</Label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground truncate">{paymentFile?.name || "Choose file"}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setPaymentFile(e.target.files?.[0] || null)} />
                </label>
              </div>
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
