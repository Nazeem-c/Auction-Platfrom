import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { useAuctionStore } from "@/store/auctionStore";
import TeamForm, { TeamFormData } from "@/components/TeamForm";
import { Link } from "react-router-dom";

const RegisterTeamPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const { addTeam } = useAuctionStore();

  const handleSubmit = (data: TeamFormData) => {
    addTeam({
      name: data.name,
      logo: data.logo,
      managerName: data.managerName,
      iconPlayerName: data.iconPlayerName,
      iconPlayerPhoto: data.iconPlayerPhoto,
      color: data.color,
      purse: parseInt(data.purse),
      championships: parseInt(data.championships || "0"),
      videoLink: data.videoLink,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass rounded-xl p-10 text-center max-w-md">
          <CheckCircle className="h-16 w-16 text-gold mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gold mb-2">Team Registered!</h1>
          <p className="text-muted-foreground">Your team has been successfully registered for the auction.</p>
          <div className="flex gap-4 mt-6">
            <Button variant="outline" onClick={() => setSubmitted(false)} className="flex-1">
              Add Another
            </Button>
            <Link to="/teams" className="flex-1">
              <Button className="w-full gradient-gold text-primary-foreground">
                View Teams
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 pb-12">
      <div className="w-full max-w-lg">
        <div className="mb-6">
          <Link to="/teams" className="text-muted-foreground hover:text-gold flex items-center gap-2 transition-colors inline-flex mb-4">
            <ArrowLeft size={16} /> Back to Teams
          </Link>
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 mb-4 rounded-2xl bg-primary/10 p-4 border border-primary/20 flex items-center justify-center shadow-lg">
               <img src="/Logo-dark.svg" alt="MSL Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-3xl font-display font-black text-white tracking-tighter uppercase mb-1">
              TEAM <span className="text-primary">REGISTRATION</span>
            </h1>
            <p className="text-[10px] font-black text-primary/60 uppercase tracking-[0.3em]">{(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League 2026").toUpperCase()}</p>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <TeamForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
};

export default RegisterTeamPage;
