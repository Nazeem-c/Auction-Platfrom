import { useState } from "react";
import { usePresentationStore, SlideType } from "@/store/presentationStore";
import { useAuctionStore } from "@/store/auctionStore";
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
} from "lucide-react";

export default function PresenterControlPage() {
  const { pushSlide, clearSlide, currentSlide } = usePresentationStore();
  const { teams, players, auction } = useAuctionStore();

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  // Countdown
  const [countdownMinutes, setCountdownMinutes] = useState("5");

  // Custom image
  const [imageUrl, setImageUrl] = useState("");
  const [imageTitle, setImageTitle] = useState("");

  const isActive = (type: SlideType) => currentSlide.type === type;

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">
            <span className="text-primary">PRESENTER</span> CONTROL
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Push content to the presentation screen
          </p>
        </div>
        <div className="flex items-center gap-3">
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
          variant="outline"
          className="h-20 flex-col gap-2"
          onClick={clearSlide}
        >
          <Monitor size={20} />
          <span className="text-xs">Back to Idle</span>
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
                <Button
                  key={team.id}
                  variant={
                    isActive("roster") && currentSlide.teamId === team.id
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  className="w-full justify-start gap-2"
                  onClick={() =>
                    pushSlide({
                      type: "roster",
                      teamId: team.id,
                      title: team.name,
                    })
                  }
                >
                  <span>{team.logo}</span>
                  <span>{team.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {teamPlayers.length} players
                  </span>
                </Button>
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
      </div>
    </div>
  );
}
