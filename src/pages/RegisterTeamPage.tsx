import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";

const LOGOS = ["⚡", "🔥", "🦁", "🦅", "⚽", "🏆", "💎", "🐉", "🎯", "🛡️", "🌟", "🦈"];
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

const RegisterTeamPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    logo: "⚡",
    icon_player: "",
    manager_name: "",
    manager_contact: "",
    color: "210 90% 55%",
    purse: "1000",
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.manager_name.trim() || !form.manager_contact.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("team_registrations").insert({
        name: form.name.trim(),
        logo: form.logo,
        icon_player: form.icon_player.trim() || null,
        manager_name: form.manager_name.trim(),
        manager_contact: form.manager_contact.trim(),
        color: form.color,
        purse: parseInt(form.purse) || 1000,
      });
      if (error) throw error;
      setSubmitted(true);
      toast.success("Team registered!");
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
          <h1 className="text-3xl font-bold text-gold mb-2">Team Registered!</h1>
          <p className="text-muted-foreground">Your team registration has been submitted for review.</p>
          <Button onClick={() => { setSubmitted(false); setForm({ name: "", logo: "⚡", icon_player: "", manager_name: "", manager_contact: "", color: "210 90% 55%", purse: "1000" }); }} className="mt-6 gradient-gold text-primary-foreground">
            Register Another Team
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gold mb-1">Team Registration</h1>
          <p className="text-muted-foreground text-sm">Register your team for the auction</p>
        </div>

        <div className="glass rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Team Name *</Label>
              <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Thunder FC" required maxLength={100} />
            </div>

            <div className="space-y-1.5">
              <Label>Team Logo</Label>
              <div className="flex flex-wrap gap-2">
                {LOGOS.map((l) => (
                  <button key={l} type="button" onClick={() => update("logo", l)}
                    className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center border transition-all ${form.logo === l ? "border-primary bg-primary/20 scale-110" : "border-border hover:border-primary/50"}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Team Color</Label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button key={c.value} type="button" onClick={() => update("color", c.value)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === c.value ? "scale-125 border-foreground" : "border-transparent"}`}
                    style={{ backgroundColor: `hsl(${c.value})` }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Manager Name *</Label>
                <Input value={form.manager_name} onChange={(e) => update("manager_name", e.target.value)} placeholder="John Smith" required maxLength={100} />
              </div>
              <div className="space-y-1.5">
                <Label>Manager Contact *</Label>
                <Input value={form.manager_contact} onChange={(e) => update("manager_contact", e.target.value)} placeholder="+91 98765 43210" required maxLength={20} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Icon Player (Optional)</Label>
              <Input value={form.icon_player} onChange={(e) => update("icon_player", e.target.value)} placeholder="Star player name" maxLength={100} />
            </div>

            <div className="space-y-1.5">
              <Label>Team Purse (₹L)</Label>
              <Input type="number" value={form.purse} onChange={(e) => update("purse", e.target.value)} placeholder="1000" min={100} />
            </div>

            <Button type="submit" className="w-full gradient-gold text-primary-foreground font-semibold" disabled={loading}>
              {loading ? "Submitting..." : "Register Team"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterTeamPage;
