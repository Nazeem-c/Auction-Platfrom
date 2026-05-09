import { useAuctionStore } from "@/store/auctionStore";
import { usePresentationStore } from "@/store/presentationStore";
import { motion, AnimatePresence } from "framer-motion";
import { SafeImage } from "@/components/SafeImage";
import { Play, SkipForward, SkipBack, Shuffle, Maximize, Gavel, XCircle, Undo2, MonitorPlay, Trash2, Loader2, FastForward, ArrowLeft, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useState, useCallback, useEffect } from "react";
import { playSoldSound, playUnsoldSound } from "@/lib/sounds";
import BidPanel from "@/components/BidPanel";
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
import RulesDisplay from "@/components/RulesDisplay";

export default function AuctionPage() {
  const navigate = useNavigate();
  const { 
    players, 
    teams, 
    auction, 
    saleHistory, 
    startAuction, 
    nextPlayer, 
    prevPlayer, 
    randomPlayer, 
    sellPlayer, 
    markUnsold, 
    undoLastSale, 
    resetAuction, 
    toggleRules,
    completeRound,
    setRound,
    skipAnimation
  } = useAuctionStore();
  const { currentSlide, pushSlide } = usePresentationStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSellDialog, setShowSellDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [showCompleteRoundDialog, setShowCompleteRoundDialog] = useState(false);

  const currentPlayer = players.find((p) => p.id === auction.currentPlayerId);
  const currentBidder = teams.find((t) => t.id === auction.currentBidderId);
  const idxAtEnd = auction.currentIndex === (auction.shuffledOrder || []).length - 1;

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Reset presentation slide to auction when player changes
  useEffect(() => {
    if (currentSlide.type === "fullscreen-image") {
       pushSlide({ type: "auction" });
    }
  }, [auction.currentPlayerId]);

  const confirmSell = () => {
    setShowSellDialog(false);
    playSoldSound();
    sellPlayer();
  };

  const handleUnsold = () => {
    playUnsoldSound();
    markUnsold();
  };

  const toggleFullscreenImage = () => {
    if (currentSlide.type === "fullscreen-image") {
      pushSlide({ type: "auction" });
    } else if (currentPlayer) {
      pushSlide({
        type: "fullscreen-image",
        imageUrl: currentPlayer.image,
      });
    }
  };

  if (auction.status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-32 h-32 mx-auto mb-8 bg-primary/5 rounded-[2rem] p-6 border border-primary/10 flex items-center justify-center shadow-[0_0_50px_rgba(var(--primary),0.05)]">
            <img src="/Logo-dark.svg" alt="CAL Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-6xl font-display font-black mb-4 tracking-tighter uppercase">
            CRICKET AUCTION <span className="text-primary">LEAGUE</span>
          </h1>
          <p className="text-muted-foreground mb-8 text-lg">
            {players.filter((p) => p.status === "unsold" && !p.isIcon).length} players ready · {teams.length} teams competing
          </p>
          <div className="flex items-center w-100 gap-4">
            <Button onClick={startAuction} size="lg" className="text-lg px-8 py-6 gap-3 glow-gold">
              <Play size={22} /> Start Auction
            </Button>
            <Button variant="outline" size="lg" onClick={() => window.open('/present', '_blank')} className="text-lg px-8 py-6 gap-3">
              <MonitorPlay size={22} /> Present
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (auction.status === "completed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-5xl font-display font-bold mb-4">AUCTION COMPLETE</h1>
          <p className="text-muted-foreground text-lg">{players.filter((p) => p.status === "sold").length} players sold</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen ${isFullscreen ? "gradient-dark" : ""}`}>
      {/* Controls Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/50">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="mr-2 gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> Back
          </Button>
          <div className="h-4 w-px bg-border mx-2" />
          <Button variant="outline" size="sm" onClick={prevPlayer}><SkipBack size={16} /></Button>
          <Button variant="outline" size="sm" onClick={nextPlayer} disabled={auction.isRandomizing}>
            {auction.isRandomizing ? <Loader2 className="animate-spin" size={16} /> : <SkipForward size={16} />}
          </Button>
          <Button variant="outline" size="sm" onClick={randomPlayer} disabled={auction.isRandomizing}>
            {auction.isRandomizing ? <Loader2 className="animate-spin" size={16} /> : <Shuffle size={16} />}
          </Button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-white/5 border border-white/10 rounded-lg p-1">
             {(auction.roundHistory || []).map((r, i) => (
                <button
                  key={r.round}
                  onClick={() => setRound(r.round)}
                  className={`px-3 py-1 rounded-md text-[10px] font-black transition-all ${
                    (auction.currentRound || 1) === r.round 
                      ? 'bg-primary text-background shadow-lg' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  R{r.round}
                </button>
             ))}
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
            {auction.auctionCount || 0} / {auction.shuffledOrder.length}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {Array.isArray(saleHistory) && saleHistory.length > 0 && (
            <Button variant="outline" size="sm" className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10" onClick={undoLastSale}>
              <Undo2 size={16} /> Undo Sale ({saleHistory.length})
            </Button>
          )}
          {currentPlayer?.status === "sold" || currentPlayer?.status === "unsold" ? (
            idxAtEnd ? (
              <Button size="sm" className="gap-2 bg-primary text-background hover:bg-primary/90 glow-gold font-black uppercase tracking-widest" onClick={() => setShowCompleteRoundDialog(true)}>
                <RotateCcw size={16} className="animate-spin-slow" /> Complete Round {auction.currentRound || 1}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  className="gap-2 bg-green-600 hover:bg-green-700 glow-gold" 
                  onClick={nextPlayer}
                  disabled={auction.isRandomizing}
                >
                  {auction.isRandomizing ? <Loader2 className="animate-spin" size={16} /> : <SkipForward size={16} />}
                  {auction.isRandomizing ? "Randomizing..." : "Next Player"}
                </Button>
                {auction.isRandomizing && (
                  <Button size="sm" variant="ghost" className="text-primary hover:text-primary/80 gap-1 px-2 animate-pulse" onClick={skipAnimation}>
                    <FastForward size={14} /> Skip
                  </Button>
                )}
              </div>
            )
          ) : (
            <>
              {currentPlayer && auction.currentBidderId && (
                <Button size="sm" className="gap-2 glow-gold" onClick={() => setShowSellDialog(true)}>
                  <Gavel size={16} /> Sell
                </Button>
              )}
              {currentPlayer && (
                <Button variant="outline" size="sm" className="gap-2" onClick={handleUnsold}>
                  <XCircle size={16} /> Unsold
                </Button>
              )}
            </>
          )}
          <Button
            variant={auction.showRules ? "default" : "outline"}
            size="sm"
            onClick={() => toggleRules()}
            className={`text-xs font-semibold px-3 ${auction.showRules ? 'glow-gold' : ''}`}
          >
            {auction.showRules ? 'Hide Rules' : 'Show Rules'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowResetDialog(true)}>
            <RotateCcw size={16} />
          </Button>
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            <Maximize size={16} />
          </Button>
        </div>
      </div>

      {/* Main Auction Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Admin Player Info — compact, functional */}
        <div className="flex-1 flex items-center justify-center p-6 min-h-0">
          <AnimatePresence mode="wait">
            {currentPlayer && (
              <motion.div
                key={currentPlayer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-4xl"
              >
                {/* Split Layout — Left: Player Info | Right: Bid Details */}
                <div className="grid grid-cols-2 gap-8 items-center">
                  {/* Left Column: Player Info */}
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="relative group">
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute -inset-6 bg-primary/20 rounded-full blur-[60px] group-hover:bg-primary/30 transition-all duration-700"
                      />
                      <div 
                        className="w-48 h-48 rounded-[2rem] overflow-hidden border-4 border-white/10 bg-muted shadow-2xl relative z-10 transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                        onClick={toggleFullscreenImage}
                      >
                        <SafeImage
                          src={currentPlayer.image}
                          alt={currentPlayer.name}
                          className="w-full h-full object-cover object-top"
                        />
                        {currentSlide.type === "fullscreen-image" && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center backdrop-blur-sm">
                            <span className="text-[10px] font-black text-primary-foreground uppercase tracking-widest bg-primary px-2 py-1 rounded">Showing Fullscreen</span>
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-2 -right-2 z-20">
                          <span className="flex items-center justify-center min-w-[3.5rem] h-12 px-3 bg-primary border-2 border-background rounded-xl text-lg font-black text-background shadow-xl uppercase">
                            {currentPlayer.role.toLowerCase().includes('bat') ? 'BAT' : 
                             currentPlayer.role.toLowerCase().includes('bowl') ? 'BWL' :
                             currentPlayer.role.toLowerCase().includes('keep') ? 'WK' : 'ALL'}
                          </span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-black bg-primary/20 text-primary px-2 py-0.5 rounded border border-primary/30 uppercase tracking-widest">{currentPlayer.playerId}</span>
                        <motion.h1 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="text-5xl font-display font-black tracking-tighter text-white uppercase leading-[0.9]"
                        >
                          {currentPlayer.name}
                        </motion.h1>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-1.5">
                          <span className="text-white/80 font-bold uppercase tracking-wider text-[10px]">
                            {currentPlayer.role}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-4 text-muted-foreground/40 font-black uppercase tracking-[0.2em] text-[10px]">
                        <span>{currentPlayer.previousTeam || 'Uncapped'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Bid Details */}
                  <div className="flex flex-col gap-4">
                    {/* Current Bid Card - Reduced size */}
                    <div className="bg-primary/5 border border-primary/20 rounded-3xl p-4 flex flex-col gap-2 relative overflow-hidden group shadow-xl">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[100px] rounded-full translate-x-10 -translate-y-10" />
                      
                      <div className="relative z-10">
                        <p className="text-[10px] text-primary/60 uppercase font-black tracking-[0.4em] mb-1">Highest Bid</p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-primary/80">₹</span>
                          <span className="text-7xl font-display font-black text-primary tracking-tighter leading-none">
                            {auction.currentBid}<span className="text-2xl font-black ml-1">L</span>
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 mt-2 pt-4 border-t border-primary/10 flex justify-between items-center">
                        <div>
                          <p className="text-[9px] text-muted-foreground/40 uppercase font-black tracking-widest leading-none mb-1">Base Price</p>
                          <p className="text-xl font-bold text-white/30">₹{currentPlayer.basePrice}</p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                          <span className="text-[8px] font-black text-primary uppercase">Live</span>
                        </div>
                      </div>
                    </div>

                    {/* Leading Team Card - Reduced size */}
                    <div className={`rounded-3xl border p-4 flex items-center gap-4 transition-all duration-700 ${currentBidder ? 'bg-white/[0.03] border-white/10 shadow-lg' : 'bg-muted/5 border-dashed border-white/5 opacity-30 shadow-none'}`}>
                       {currentBidder ? (
                         <>
                           <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center p-2 shadow-inner shrink-0 border border-white/5 overflow-hidden">
                              <SafeImage src={currentBidder.logo} alt={currentBidder.name} className="w-full h-full object-contain" />
                           </div>
                           <div className="min-w-0 flex-1">
                             <p className="text-[9px] text-primary/60 font-black uppercase tracking-[0.3em] mb-0.5">Leading Team</p>
                             <p className="text-2xl font-display font-black uppercase tracking-tight truncate text-white leading-none">
                               {currentBidder.name}
                             </p>
                           </div>
                         </>
                       ) : (
                         <div className="w-full flex items-center justify-center gap-3 py-2 text-muted-foreground">
                           <Gavel size={20} className="opacity-20 translate-y-[-1px]" />
                           <p className="text-xs uppercase font-black tracking-[0.4em] opacity-30">Awaiting Bid</p>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <BidPanel />
      </div>

      {/* Sell Confirmation Dialog */}
      <AlertDialog open={showSellDialog} onOpenChange={setShowSellDialog}>
        <AlertDialogContent className="max-w-2xl text-center p-0 overflow-hidden border-none bg-transparent shadow-none">
          <div className="relative bg-[#0a0a0b] border border-white/10 rounded-[2.5rem] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-40 bg-primary/20 blur-[100px] opacity-50" />
            
            <div className="p-10 relative z-10">
              <AlertDialogHeader className="flex flex-col items-center gap-6 text-center">
                <AlertDialogTitle className="text-4xl font-display font-black uppercase tracking-widest text-primary leading-none">
                  Player Sold
                </AlertDialogTitle>
                
                <AlertDialogDescription asChild>
                  <div className="grid grid-cols-2 gap-10 items-center w-full mt-4">
                    {/* Left: Player Summary */}
                    <div className="flex flex-col items-center gap-4 bg-white/5 border border-white/10 rounded-3xl p-6">
                      <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-white/10 shadow-xl">
                        <SafeImage
                          src={currentPlayer?.image}
                          alt={currentPlayer?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-display font-black uppercase text-white truncate w-full">
                          {currentPlayer?.name}
                        </p>
                        <div className="flex items-center justify-center gap-2 mt-1">
                          <span className="text-[10px] font-black bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/30">{currentPlayer?.playerId}</span>
                          <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">
                            {currentPlayer?.role}
                          </p>
                        </div>
                        <p className="text-[9px] text-muted-foreground/60 font-medium uppercase tracking-widest mt-1">
                          {currentPlayer?.previousTeam || 'Unsold'}
                        </p>
                      </div>
                    </div>

                    {/* Right: Sale Details */}
                    <div className="flex flex-col gap-4 text-center">
                      <div className="space-y-1">
                        <p className="text-xs font-black text-muted-foreground/60 uppercase tracking-widest">Winning Team</p>
                        {currentBidder && (
                          <div className="flex items-center justify-center gap-4 py-3">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 p-2 flex items-center justify-center shrink-0 overflow-hidden shadow-xl">
                              <SafeImage src={currentBidder.logo} alt={currentBidder.name} className="w-full h-full object-contain" />
                            </div>
                            <span className="text-3xl font-display font-black uppercase text-white">{currentBidder.name}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-primary/10 border border-primary/20 rounded-2xl py-6">
                        <p className="text-xs font-black text-primary/60 uppercase tracking-widest mb-1">Final Bid Price</p>
                        <p className="text-6xl font-display font-[1000] text-primary tracking-tighter drop-shadow-[0_0_20px_rgba(234,179,8,0.4)]">
                          ₹{auction.currentBid}
                        </p>
                      </div>
                    </div>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter className="mt-10 flex-row justify-center gap-4 sm:justify-center">
                <AlertDialogCancel className="bg-white/5 border-white/10 hover:bg-white/10 text-white px-8 rounded-xl">
                  Edit Sale
                </AlertDialogCancel>
                <AlertDialogAction onClick={confirmSell} className="glow-gold gap-2 bg-primary text-background font-black uppercase tracking-widest px-10 rounded-xl hover:bg-primary/90">
                  <Gavel size={18} /> Confirm Sale
                </AlertDialogAction>
              </AlertDialogFooter>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rules Modal - Optional for Admin, but tied to Presentation Toggle */}
      <AlertDialog open={auction.showRules} onOpenChange={(val) => toggleRules(val)}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-display font-bold text-primary flex items-center justify-between">
              ലേല നിയമങ്ങൾ | Auction Rules
            </AlertDialogTitle>
            <RulesDisplay />
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="glow-gold px-8 capitalize w-full sm:w-auto">
              ശരി, മനസ്സിലായി (Got it)
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-2">
              <RotateCcw size={32} />
            </div>
            <AlertDialogTitle className="text-2xl font-display">
              Restart Auction?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will clear all sales, reset team purses, and shuffle the players again. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                resetAuction();
                setShowResetDialog(false);
              }} 
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
            >
              Restart Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Complete Round Dialog */}
      <AlertDialog open={showCompleteRoundDialog} onOpenChange={setShowCompleteRoundDialog}>
        <AlertDialogContent className="max-w-md text-center">
          <AlertDialogHeader className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center p-5 border border-primary/20 shadow-xl">
               <RotateCcw size={40} className="animate-spin-slow" />
            </div>
            <div className="space-y-1">
              <AlertDialogTitle className="text-3xl font-display font-black uppercase tracking-tight">
                Complete Round {auction.currentRound || 1}?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground pb-4">
                Round {auction.currentRound || 1} is finished. You can now shuffle the remaining {players.filter(p => !p.isIcon && (p.status === "unsold" || (p.id === auction.currentPlayerId && p.status === "active"))).length} unsold players into Round {(auction.currentRound || 1) + 1}.
              </AlertDialogDescription>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-center gap-3 sm:justify-center">
            <AlertDialogCancel>Back to Round</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                completeRound();
                setShowCompleteRoundDialog(false);
              }} 
              className="bg-primary hover:bg-primary/90 text-background font-black uppercase tracking-widest px-8 glow-gold"
            >
              Start Round {(auction.currentRound || 1) + 1}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
