import { useState, useEffect } from "react";
import { usePresentationStore, SlideType } from "@/store/presentationStore";
import { useAuctionStore } from "@/store/auctionStore";
import { useTournamentStore } from "@/store/tournamentStore";
import { SafeImage } from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Monitor,
  Megaphone,
  Users,
  Trophy,
  Timer,
  ImageIcon,
  Presentation,
  X,
  MonitorPlay,
  Video,
  ScrollText,
  FileDown,
  Eye,
  Layout,
} from "lucide-react";
import { SquadPreview } from "@/components/SquadPreview";
import { Team } from "@/types/auction";

export default function PresenterControlPage() {
  const { pushSlide, clearSlide, currentSlide } = usePresentationStore();
  const { teams, players, auction, toggleRules } = useAuctionStore();
  const { pools, fetchTournamentData } = useTournamentStore();

  useEffect(() => {
    fetchTournamentData();
  }, [fetchTournamentData]);

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  // Countdown
  const [countdownMinutes, setCountdownMinutes] = useState("5");

  // Custom image
  const [imageUrl, setImageUrl] = useState("");
  const [imageTitle, setImageTitle] = useState("");

  const [previewingTeam, setPreviewingTeam] = useState<Team | null>(null);

  const isActive = (type: SlideType) => currentSlide.type === type;

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-black leading-none tracking-tighter">
              PRESENTER <span className="text-primary">CONTROL</span>
            </h1>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest mt-1 opacity-60">
              {(useAuctionStore.getState().settings?.tournamentName || "Mahi Super League 2026").toUpperCase()} · Official Console
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.open('/present', '_blank')}
            className="gap-2"
          >
            <MonitorPlay size={16} />
            Open Presentation
          </Button>
          <div className="flex items-center gap-2 text-sm">
            <div
              className={`w-2 h-2 rounded-full ${
                currentSlide.type !== "idle" ? "bg-green-500 animate-pulse" : "bg-muted-foreground"
              }`}
            />
            <span className="text-muted-foreground capitalize">
              {currentSlide.type === "idle" ? "Idle" : `Showing: ${currentSlide.type}`}
            </span>
          </div>
          {currentSlide.type !== "idle" && (
            <Button variant="destructive" size="sm" onClick={clearSlide}>
              <X size={14} className="mr-1" /> Clear Screen
            </Button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Button
          variant={isActive("auction") ? "default" : "outline"}
          className="h-20 flex-col gap-2"
          onClick={() => pushSlide({ type: "auction" })}
          disabled={auction.status === "idle"}
        >
          <Presentation size={20} />
          <span className="text-xs">Live Auction</span>
        </Button>

        <Button
          variant={isActive("pool-generation") ? "default" : "outline"}
          className="h-20 flex-col gap-2"
          onClick={() => {
            const pA = pools?.poolA || [];
            const pB = pools?.poolB || [];
            pushSlide({
              type: "pool-generation",
              poolData: {
                unassigned: teams.filter(t => !pA.includes(t.id) && !pB.includes(t.id)).map(t => t.id),
                poolA: pA,
                poolB: pB,
                isSpinning: false,
                spinningTeamId: null,
                targetPool: null,
              }
            });
          }}
        >
          <Layout size={20} />
          <span className="text-xs">Pool Reveal</span>
        </Button>

        <Button
          variant={
            isActive("fullscreen-image") && currentSlide.imageUrl === "/trophy-reveal.jpg"
              ? "default"
              : "outline"
          }
          className="h-20 flex-col gap-2 relative overflow-hidden group border-amber-500/30"
          onClick={() =>
            pushSlide({ type: "fullscreen-image", imageUrl: "/trophy-reveal.jpg" })
          }
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 to-transparent group-hover:from-amber-500/20 transition-colors" />
          <Trophy size={20} className="text-amber-500 relative z-10" />
          <span className="text-xs text-amber-500 font-bold relative z-10">Trophy Reveal</span>
        </Button>

        <Button
          variant={isActive("leaderboard") ? "default" : "outline"}
          className="h-20 flex-col gap-2"
          onClick={() =>
            pushSlide({ type: "leaderboard", title: "LEADERBOARD" })
          }
        >
          <Trophy size={20} />
          <span className="text-xs">Leaderboard</span>
        </Button>

        <Button
          variant={auction.showRules ? "default" : "outline"}
          className={`h-20 flex-col gap-2 ${auction.showRules ? 'glow-gold' : ''}`}
          onClick={() => toggleRules()}
        >
          <ScrollText size={20} />
          <span className="text-xs">{auction.showRules ? 'Hide Rules' : 'Push Rules'}</span>
        </Button>

        <Button
          variant={isActive("idle") ? "default" : "outline"}
          className="h-20 flex-col gap-2"
          onClick={() => pushSlide({ type: "idle" })}
        >
          <Monitor size={20} />
          <span className="text-xs">Welcome Screen / Idle</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Announcement */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Megaphone size={16} className="text-primary" /> Announcement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Title"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
            />
            <Textarea
              placeholder="Message body (optional)"
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              rows={3}
            />
            <Button
              size="sm"
              className="w-full"
              disabled={!annTitle.trim()}
              onClick={() => {
                pushSlide({
                  type: "announcement",
                  title: annTitle,
                  body: annBody,
                });
              }}
            >
              Push Announcement
            </Button>
          </CardContent>
        </Card>

        {/* Team Roster */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users size={16} className="text-primary" /> Team Roster
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {teams.map((team) => {
              const teamPlayers = players.filter(
                (p) => p.soldTo === team.id
              );
              return (
                <div key={team.id} className="flex gap-2">
                  <Button
                    variant={
                      isActive("roster") && currentSlide.teamId === team.id
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    className="flex-1 justify-start gap-2"
                    onClick={() =>
                      pushSlide({
                        type: "roster",
                        teamId: team.id,
                        title: team.name,
                      })
                    }
                  >
                    <div className="w-6 h-6 rounded bg-muted overflow-hidden flex items-center justify-center shrink-0">
                      <SafeImage src={team.logo} alt={team.name} className="w-full h-full object-contain" />
                    </div>
                    <span className="truncate">{team.name}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 border-primary/30 text-primary hover:bg-primary/5"
                    title="Preview & Export PDF"
                    onClick={() => setPreviewingTeam(team)}
                  >
                    <FileDown size={14} />
                  </Button>
                  <Button
                    variant={
                      isActive("squad-presentation") && currentSlide.teamId === team.id
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    className={`gap-2 ${isActive("squad-presentation") && currentSlide.teamId === team.id ? '' : 'border-primary/30 text-primary hover:bg-primary/5'}`}
                    onClick={() =>
                      pushSlide({
                        type: "squad-presentation",
                        teamId: team.id,
                        title: team.name,
                      })
                    }
                  >
                    <span className="text-[10px] font-bold uppercase">Squad</span>
                  </Button>
                  <Button
                    variant={
                      isActive("team-presentation") && currentSlide.teamId === team.id
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    className={`gap-2 ${isActive("team-presentation") && currentSlide.teamId === team.id ? '' : 'border-primary/30 text-amber-500 hover:bg-amber-500/5 border-amber-500/30'}`}
                    onClick={() =>
                      pushSlide({
                        type: "team-presentation",
                        teamId: team.id,
                        title: team.name,
                      })
                    }
                  >
                    <span className="text-[10px] font-bold uppercase">Team</span>
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Countdown */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Timer size={16} className="text-primary" /> Countdown Timer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              {["1", "3", "5", "10"].map((m) => (
                <Button
                  key={m}
                  variant={countdownMinutes === m ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCountdownMinutes(m)}
                >
                  {m}m
                </Button>
              ))}
            </div>
            <Button
              size="sm"
              className="w-full"
              onClick={() =>
                pushSlide({
                  type: "countdown",
                  title: "Starting Soon",
                  countdownTo:
                    Date.now() + parseInt(countdownMinutes) * 60 * 1000,
                })
              }
            >
              Start Countdown
            </Button>
          </CardContent>
        </Card>

        {/* Custom Image */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ImageIcon size={16} className="text-primary" /> Custom Image
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Title (optional)"
              value={imageTitle}
              onChange={(e) => setImageTitle(e.target.value)}
            />
            <Input
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <Button
              size="sm"
              className="w-full"
              disabled={!imageUrl.trim()}
              onClick={() =>
                pushSlide({
                  type: "custom-image",
                  title: imageTitle,
                  imageUrl,
                })
              }
            >
              Show Image
            </Button>
          </CardContent>
        </Card>

        {/* Video Control */}
        <Card className="border-border md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Video size={16} className="text-primary" /> Video Control & Icon Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Direct Video URL (mp4)"
                value={imageUrl} // Reusing imageUrl state or creating separate one
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <Button
                size="sm"
                disabled={!imageUrl.trim()}
                onClick={() =>
                  pushSlide({
                    type: "video",
                    videoUrl: imageUrl,
                  })
                }
              >
                Push Video
              </Button>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Icon Players (Videos Available)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {players
                  .filter((p) => p.category === "Icon" && p.videoLink)
                  .map((p) => (
                    <Button
                      key={p.id}
                      variant="outline"
                      size="sm"
                      className="justify-start gap-2 h-auto py-2 px-3"
                      onClick={() =>
                        pushSlide({
                          type: "video",
                          videoUrl: p.videoLink,
                          title: p.name,
                        })
                      }
                    >
                      {p.image && (
                        <div 
                          className="w-12 h-12 rounded-lg bg-muted overflow-hidden border border-white/10 shrink-0 cursor-pointer relative group/img"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (currentSlide.type === "fullscreen-image" && currentSlide.imageUrl === p.image) {
                              pushSlide({ type: "video", videoUrl: p.videoLink, title: p.name });
                            } else {
                              pushSlide({
                                type: "fullscreen-image",
                                imageUrl: p.image,
                              });
                            }
                          }}
                        >
                          <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform group-hover/img:scale-110" />
                          {currentSlide.type === "fullscreen-image" && currentSlide.imageUrl === p.image && (
                            <div className="absolute inset-0 bg-primary/40 flex items-center justify-center backdrop-blur-[2px]">
                              <Eye size={16} className="text-white" />
                            </div>
                          )}
                        </div>
                      )}
                      <div className="flex flex-col items-start overflow-hidden">
                        <div className="flex items-center gap-1.5 w-full">
                          <span className="text-[10px] font-bold truncate">{p.name}</span>
                          <span className="text-[7px] font-black bg-primary/20 text-primary px-1 rounded border border-primary/30 shrink-0">{p.playerId}</span>
                        </div>
                        <span className="text-[8px] text-muted-foreground uppercase tracking-tighter">Play Promo</span>
                      </div>
                    </Button>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {previewingTeam && (
        <SquadPreview 
          team={previewingTeam} 
          players={[
            // Include the team's icon player even though soldTo is null (bypasses auction)
            ...players.filter(p => previewingTeam.iconPlayerName && p.name === previewingTeam.iconPlayerName && p.isIcon),
            // All other auctioned players
            ...players.filter(p => p.soldTo === previewingTeam.id),
          ]}
          onClose={() => setPreviewingTeam(null)}
        />
      )}
    </div>
  );
}
