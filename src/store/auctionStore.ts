import { create } from "zustand";
import { Player, Team, AuctionState, SaleRecord, BidEntry, GlobalSettings } from "@/types/auction";

import { api } from "@/services/api";
import { usePresentationStore } from "./presentationStore";
import { toast } from "sonner";

// Cross-tab sync via BroadcastChannel + localStorage fallback
const SYNC_KEY = "auction-sync-state";
const CHANNEL_KEY = "auction-sync-channel";
let isSyncing = false;
let lastAppliedTs = 0;
const syncChannel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(CHANNEL_KEY)
    : null;

let revealTimer: any = null;
let pendingReveal: (() => void) | null = null;

function applyIncomingState(payload: any) {
  if (!payload) return;
  const ts = payload._ts ?? 0;
  if (ts <= lastAppliedTs) return;
  const { _ts, ...state } = payload;

  // Ensure all players have a playerId (migration for stale localStorage data)
  if (state.players && Array.isArray(state.players)) {
    state.players = state.players.map((p: Player) => {
      if (!p.playerId) {
        return { ...p, playerId: `MSL26${String(Math.floor(Math.random() * 900) + 100)}` };
      }
      return p;
    });
  }

  // Ensure auction state has essential fields
  if (state.auction) {
    state.auction = {
      currentRound: 1,
      roundHistory: [],
      shuffledOrder: [],
      currentIndex: -1,
      ...state.auction,
    };
    // Ensure critical arrays are at least empty if missing
    if (!state.auction.roundHistory) state.auction.roundHistory = [];
    if (!state.auction.shuffledOrder) state.auction.shuffledOrder = [];
  }

  try {
    isSyncing = true;
    lastAppliedTs = ts;
    useAuctionStore.setState(state);
  } finally {
    isSyncing = false;
  }
}

// Poll localStorage for changes (covers cross-origin iframes & popups)
function startPolling() {
  if (typeof window === "undefined") return;
  setInterval(() => {
    if (isSyncing) return;
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return;
      const payload = JSON.parse(raw);
      applyIncomingState(payload);
    } catch (e) {
      // ignore
    }
  }, 500);
}
startPolling();

function broadcastState(state: Pick<AuctionStore, "players" | "teams" | "auction" | "saleHistory">) {
  if (isSyncing) return;

  const payload = {
    players: state.players,
    teams: state.teams,
    auction: state.auction,
    saleHistory: state.saleHistory,
    _ts: Date.now(),
  };

  lastAppliedTs = payload._ts;
  syncChannel?.postMessage(payload);

  try {
    const stringified = JSON.stringify(payload);
    // localStorage limit is typically 5MB. If payload is too large, skip it.
    if (stringified.length > 4 * 1024 * 1024) {
      console.warn("Payload too large for localStorage sync. Relying on API for persistence.");
      return;
    }
    localStorage.setItem(SYNC_KEY, stringified);
  } catch (e) {
    console.error("LocalStorage sync failed:", e);
  }
}

// Fisher-Yates shuffle
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Redundant interface removed, using imported SaleRecord from types/auction.ts

interface AuctionStore {
  players: Player[];
  teams: Team[];
  auction: AuctionState;
  saleHistory: SaleRecord[];
  settings: GlobalSettings;

  // DB actions
  hydrateStore: (players: Player[], teams: Team[], settings: GlobalSettings) => void;

  // Player actions
  addPlayer: (p: Omit<Player, "id" | "status" | "soldPrice" | "soldTo">) => void;
  updatePlayer: (id: string, p: Partial<Player>) => void;
  removePlayer: (id: string) => void;
  syncPlayers: (newPlayers: Player[]) => Promise<void>;
  // Team actions
  addTeam: (t: Omit<Team, "id" | "teamId" | "players" | "bidHistory" | "remainingPurse" | "purse"> & { purse?: number }) => void;
  updateTeam: (id: string, t: Partial<Team>) => void;
  removeTeam: (id: string) => void;
  // Auction actions
  startAuction: () => void;
  nextPlayer: () => void;
  prevPlayer: () => void;
  randomPlayer: () => void;
  placeBid: (teamId: string, amount: number) => void;
  undoBid: () => void;
  sellPlayer: () => void;
  markUnsold: () => void;
  undoLastSale: () => void;
  resetAuction: () => void;
  toggleRules: (show?: boolean) => void;
  completeRound: () => void;
  setRound: (round: number) => void;
  manualAssignPlayer: (teamId: string, playerId: string, amount: number) => void;
  updateSalePrice: (playerId: string, newAmount: number) => void;
  skipAnimation: () => void;

  updateSettings: (newSettings: Partial<GlobalSettings>) => void;
}

// Removed static MIN_PLAYERS and BASE_PRICE constants

export const useAuctionStore = create<AuctionStore>((set, get) => ({
  players: [],
  teams: [],
  saleHistory: [],
  settings: {
    id: "global",
    tournamentName: "Mahi Super League",
    tournamentAbbreviation: "MSL",
    season: "Season 2026",
    tournamentLogo: "/Logo-light.svg",
    organizingCommittee: "ENZEE CREATIONS",
    randomizeAuctionQueue: false,
    defaultBasePrice: 100,
    bidIncrement: 100,
    maxPlayersPerTeam: 10,
    defaultTeamPurse: 5000
  },
  auction: {
    currentPlayerId: null,
    status: "idle",
    currentBid: 0,
    currentBidderId: null,
    bidHistory: [],
    shuffledOrder: [],
    currentIndex: -1,
    auctionCount: 0,
    showRules: false,
    currentRound: 0,
    isRandomizing: false,
    roundHistory: [],
  },

  hydrateStore: (players, teams, settings) =>
    set({ players, teams, settings }),

  addPlayer: (p: Omit<Player, "id" | "status" | "soldPrice" | "soldTo">) => {
    set((s) => ({
      players: [
        ...s.players,
        {
          ...p,
          id: `p${Date.now()}`,
          status: "unsold",
          soldPrice: null,
          soldTo: null,
          number: p.number || "",
          location: p.location || "",
          previousTeam: p.previousTeam || "",
          phone: p.phone || "",
          jerseySize: p.jerseySize || "",
          isIcon: p.isIcon || false,
        },
      ],
    }));
    // Sync to backend
    const newPlayer = get().players[get().players.length - 1];
    api.addPlayer(newPlayer).catch(console.error);
  },

  updatePlayer: (id, updates) => {
    set((s) => ({
      players: s.players.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));
    // Sync to backend
    api.updatePlayer(id, updates).catch(console.error);
  },

  removePlayer: (id) => {
    set((s) => ({ players: s.players.filter((p) => p.id !== id) }));
    api.deletePlayer(id).catch(console.error);
  },

  syncPlayers: async (newPlayers: Player[]) => {
    // Erase current data and replace with new players from Excel
    // We strictly follow the Excel list now to ensure clean data
    set({ players: newPlayers });
    await api.syncPlayers(newPlayers).catch(console.error);
    toast.success("Current data erased and replaced with Excel data!");
  },

  addTeam: (t) => {
    const { teams, settings } = get();
    // Auto-generate teamId (e.g., T01, T02...)
    const lastTeam = [...teams].sort((a, b) => b.teamId.localeCompare(a.teamId))[0];
    const nextNum = lastTeam ? parseInt(lastTeam.teamId.replace('T', '')) + 1 : 1;
    const teamId = `T${String(nextNum).padStart(2, '0')}`;
    const purse = t.purse || settings.defaultTeamPurse;

    const newTeam: Team = {
      ...t,
      id: `t${Date.now()}`,
      teamId,
      purse,
      remainingPurse: purse,
      players: [],
      bidHistory: [],
      // Ensure color and logo have defaults if not provided (though form should handle this)
      color: t.color || "210 90% 55%",
      logo: t.logo || "⚡",
      managerName: t.managerName || "",
      iconPlayerName: t.iconPlayerName || "",
      iconPlayerPhoto: t.iconPlayerPhoto || "",
    };

    set((s) => ({
      teams: [...s.teams, newTeam],
    }));
    api.addTeam(newTeam).catch((err) => {
      console.error(err);
      toast.error("Failed to save team to database. Image might be too large.");
    });
  },

  updateTeam: (id, updates) => {
    set((s) => ({
      teams: s.teams.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
    api.updateTeam(id, updates).catch((err) => {
      console.error(err);
      toast.error("Failed to update team in database.");
    });
  },

  removeTeam: (id) => {
    set((s) => ({
      teams: s.teams.filter((t) => t.id !== id),
    }));
    api.deleteTeam(id).catch(console.error);
  },

  startAuction: () => {
    const { players } = get();
    // Icon players are pre-allocated to teams — exclude from auction
    const unsold = players.filter((p) => p.status === "unsold" && !p.isIcon).map((p) => p.id);
    const shuffled = get().settings.randomizeAuctionQueue ? shuffle(unsold) : unsold;
    if (shuffled.length === 0) return;
    const firstId = shuffled[0];
    const player = players.find((p) => p.id === firstId);
    set((s) => ({
      players: s.players.map((p) => (p.id === firstId ? { ...p, status: "active" } : p)),
      auction: {
        ...s.auction,
        status: "active",
        shuffledOrder: shuffled,
        currentIndex: 0,
        currentPlayerId: firstId,
        currentBid: s.settings.defaultBasePrice,
        currentBidderId: null,
        bidHistory: [],
        auctionCount: 1,
        currentRound: 1,
        roundHistory: [{ round: 1, shuffledOrder: shuffled }],
      },
    }));
  },

  nextPlayer: () => {
    const { auction, players } = get();
    const nextIdx = auction.currentIndex + 1;
    let idx = nextIdx;
    while (idx < auction.shuffledOrder.length) {
      const pid = auction.shuffledOrder[idx];
      const p = players.find((pl) => pl.id === pid);
      if (p && p.status === "unsold") break;
      idx++;
    }
    if (idx >= auction.shuffledOrder.length) {
      // End of round reached - wait for manual transition
      return;
    }
    const nextId = auction.shuffledOrder[idx];
    const player = players.find((p) => p.id === nextId);
    if (player?.category === "Icon" && player.videoLink) {
      usePresentationStore.getState().pushSlide({
        type: "video",
        videoUrl: player.videoLink,
        title: player.name,
      });
    } else if (get().settings.randomizeAuctionQueue) {
      usePresentationStore.getState().pushSlide({ type: "randomizing" });
    }

    // Clear any existing timer
    if (revealTimer) clearTimeout(revealTimer);
    
    set((s) => ({ auction: { ...s.auction, isRandomizing: true } }));
    broadcastState(get());

    // Delay the actual player reveal on presentation for 2.5s unless it's a video or sequentially mapped
    const revealDelay = (player?.category === "Icon" && player.videoLink) || !get().settings.randomizeAuctionQueue ? 0 : 2500;

    pendingReveal = () => {
      set((s) => ({
        players: s.players.map((p) =>
          p.id === nextId ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
        ),
        auction: {
          ...s.auction,
          isRandomizing: false,
          currentIndex: idx,
          currentPlayerId: nextId,
          currentBid: s.settings.defaultBasePrice,
          currentBidderId: null,
          bidHistory: [],
          auctionCount: s.auction.auctionCount + 1,
        },
      }));
      if (!(player?.category === "Icon" && player.videoLink)) {
        usePresentationStore.getState().pushSlide({ type: "auction" });
      }
      broadcastState(get());
      api.updateAuctionState(get().auction).catch(console.error);
      revealTimer = null;
      pendingReveal = null;
    };

    if (revealDelay === 0) {
      pendingReveal();
    } else {
      revealTimer = setTimeout(pendingReveal, revealDelay);
    }
  },

  prevPlayer: () => {
    const { auction, players } = get();
    if (auction.currentIndex <= 0) return;
    
    // Find the previous player (regardless of status/sold/unsold for admin navigation)
    const prevIdx = auction.currentIndex - 1;
    const prevId = auction.shuffledOrder[prevIdx];
    const player = players.find((p) => p.id === prevId);
    
    if (!player) return;

    set((s) => ({
      players: s.players.map((p) =>
        p.id === prevId ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
      ),
      auction: {
        ...s.auction,
        currentIndex: prevIdx,
        currentPlayerId: prevId,
        currentBid: player.basePrice || s.settings.defaultBasePrice,
        currentBidderId: null,
        bidHistory: [],
        auctionCount: Math.max(1, s.auction.auctionCount - 1),
      },
    }));
    broadcastState(get());
  },

  randomPlayer: () => {
    const { players, auction, settings } = get();
    const unsoldInShuffle = auction.shuffledOrder.filter(id => {
      const p = players.find(pl => pl.id === id);
      return p && (p.status === "unsold" || p.status === "active");
    });

    if (unsoldInShuffle.length === 0) return;
    const randId = unsoldInShuffle[Math.floor(Math.random() * unsoldInShuffle.length)];
    const rand = players.find(p => p.id === randId)!;
    const randIdx = auction.shuffledOrder.indexOf(randId);

    if (rand.category === "Icon" && rand.videoLink) {
      usePresentationStore.getState().pushSlide({
        type: "video",
        videoUrl: rand.videoLink,
        title: rand.name,
      });
    } else if (settings.randomizeAuctionQueue) {
      usePresentationStore.getState().pushSlide({ type: "randomizing" });
    }

    if (revealTimer) clearTimeout(revealTimer);
    set((s) => ({ auction: { ...s.auction, isRandomizing: true } }));
    broadcastState(get());

    const revealDelay = (rand.category === "Icon" && rand.videoLink) || !settings.randomizeAuctionQueue ? 0 : 2500;

    pendingReveal = () => {
      set((s) => ({
        players: s.players.map((p) =>
          p.id === rand.id ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
        ),
        auction: {
          ...s.auction,
          isRandomizing: false,
          currentIndex: randIdx,
          currentPlayerId: rand.id,
          currentBid: rand.basePrice || settings.defaultBasePrice,
          currentBidderId: null,
          bidHistory: [],
        },
      }));
      if (!(rand.category === "Icon" && rand.videoLink)) {
        usePresentationStore.getState().pushSlide({ type: "auction" });
      }
      broadcastState(get());
      api.updateAuctionState(get().auction).catch(console.error);
      revealTimer = null;
      pendingReveal = null;
    };

    if (revealDelay === 0) {
      pendingReveal();
    } else {
      revealTimer = setTimeout(pendingReveal, revealDelay);
    }
  },

  skipAnimation: () => {
    if (revealTimer) clearTimeout(revealTimer);
    if (pendingReveal) pendingReveal();
  },

  placeBid: (teamId, amount) => {
    const { auction, teams, players, settings } = get();
    if (auction.status !== "active" || !auction.currentPlayerId) return;

    const team = teams.find((t) => t.id === teamId);
    const player = players.find((p) => p.id === auction.currentPlayerId);
    if (!team || !player || player.status !== "active") return;

    const isFirstBid = auction.bidHistory.length === 0;
    if (!isFirstBid && amount <= auction.currentBid) return;
    if (isFirstBid && amount < auction.currentBid) return;
    if (team.players.length >= settings.maxPlayersPerTeam) return;

    // Budget Constraint Logic
    const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - (team.players.length + 1));
    const budgetReserved = slotsNeeded * settings.defaultBasePrice;
    const maxPossibleBid = team.remainingPurse - budgetReserved;

    if (amount > maxPossibleBid) return;
    const entry: BidEntry = {
      playerId: player.id,
      playerDisplayId: player.playerId,
      playerName: player.name,
      amount,
      teamId,
      teamName: team.name,
      timestamp: Date.now(),
    };
    set((s) => ({
      auction: {
        ...s.auction,
        currentBid: amount,
        currentBidderId: teamId,
        bidHistory: [...s.auction.bidHistory, entry],
      },
    }));
    broadcastState(get());
    api.updateAuctionState(get().auction).catch(console.error);
  },

  undoBid: () => {
    const { auction, players } = get();
    if (auction.bidHistory.length === 0) return;
    const newHistory = auction.bidHistory.slice(0, -1);
    const player = players.find((p) => p.id === auction.currentPlayerId);
    if (newHistory.length === 0) {
      // Revert to base price, no bidder
      set((s) => ({
        auction: {
          ...s.auction,
          currentBid: player?.basePrice || s.settings.defaultBasePrice,
          currentBidderId: null,
          bidHistory: [],
        },
      }));
    } else {
      const lastBid = newHistory[newHistory.length - 1];
      set((s) => ({
        auction: {
          ...s.auction,
          currentBid: lastBid.amount,
          currentBidderId: lastBid.teamId,
          bidHistory: newHistory,
        },
      }));
    }
    api.updateAuctionState(get().auction).catch(console.error);
    broadcastState(get());
  },

  sellPlayer: () => {
    const { auction } = get();
    if (!auction.currentPlayerId || !auction.currentBidderId) return;
    const saleRecord: SaleRecord & { id: string } = {
      id: auction.currentPlayerId,
      playerId: auction.currentPlayerId,
      teamId: auction.currentBidderId,
      amount: auction.currentBid,
      bidHistory: [...auction.bidHistory],
      round: auction.currentRound || 1,
      timestamp: Date.now(),
    };
    set((s) => ({
      saleHistory: [...s.saleHistory, saleRecord],
      players: s.players.map((p) =>
        p.id === auction.currentPlayerId
          ? { ...p, status: "sold" as const, soldPrice: auction.currentBid, soldTo: auction.currentBidderId }
          : p
      ),
      teams: s.teams.map((t) =>
        t.id === auction.currentBidderId
          ? {
            ...t,
            remainingPurse: t.remainingPurse - auction.currentBid,
            players: [...t.players, auction.currentPlayerId!],
            bidHistory: [...t.bidHistory, ...auction.bidHistory.filter((b) => b.teamId === t.id)],
          }
          : t
      ),
    }));

    // Sync sale to backend
    api.addSaleRecord(saleRecord).catch(console.error);
    api.updatePlayer(auction.currentPlayerId, {
      status: "sold",
      soldPrice: auction.currentBid,
      soldTo: auction.currentBidderId
    }).catch(console.error);

    const updatedTeam = get().teams.find((t) => t.id === auction.currentBidderId);
    if (updatedTeam) {
      api.updateTeam(updatedTeam.id, {
        remainingPurse: updatedTeam.remainingPurse,
        players: updatedTeam.players,
        bidHistory: updatedTeam.bidHistory
      }).catch(console.error);
    }
    broadcastState(get());
    api.updateAuctionState(get().auction).catch(console.error);
  },

  markUnsold: () => {
    const { auction } = get();
    if (!auction.currentPlayerId) return;
    set((s) => ({
      players: s.players.map((p) =>
        p.id === auction.currentPlayerId ? { ...p, status: "unsold" as const } : p
      ),
    }));
    
    api.updatePlayer(auction.currentPlayerId, { status: "unsold" }).catch(console.error);
    api.updateAuctionState(get().auction).catch(console.error);
    broadcastState(get());
  },

  undoLastSale: () => {
    const { saleHistory } = get();
    if (saleHistory.length === 0) return;
    const lastSale = saleHistory[saleHistory.length - 1];
    const player = get().players.find((p) => p.id === lastSale.playerId);
    if (!player || player.status !== "sold") return;
    const playerIndex = get().auction.shuffledOrder.indexOf(lastSale.playerId);

    set((s) => ({
      saleHistory: s.saleHistory.slice(0, -1),
      players: s.players.map((p) =>
        p.id === lastSale.playerId
          ? { ...p, status: "active" as const, soldPrice: null, soldTo: null }
          : p.status === "active" ? { ...p, status: "unsold" as const } : p
      ),
      teams: s.teams.map((t) =>
        t.id === lastSale.teamId
          ? {
            ...t,
            remainingPurse: t.remainingPurse + lastSale.amount,
            players: t.players.filter((pid) => pid !== lastSale.playerId),
          }
          : t
      ),
      auction: {
        ...s.auction,
        status: "active" as const,
        currentIndex: playerIndex !== -1 ? playerIndex : s.auction.currentIndex,
        currentPlayerId: lastSale.playerId,
        currentBid: lastSale.amount,
        currentBidderId: lastSale.teamId,
        bidHistory: lastSale.bidHistory,
      },
    }));

    api.updatePlayer(lastSale.playerId, { status: "active", soldPrice: null, soldTo: null }).catch(console.error);
    api.deleteSaleRecord(lastSale.id || lastSale.playerId).catch(console.error);

    const updatedTeam = get().teams.find((t) => t.id === lastSale.teamId);
    if (updatedTeam) {
      api.updateTeam(updatedTeam.id, {
        remainingPurse: updatedTeam.remainingPurse,
        players: updatedTeam.players,
      }).catch(console.error);
    }
    api.updateAuctionState(get().auction).catch(console.error);
    broadcastState(get());
  },

  manualAssignPlayer: (teamId, playerId, amount) => {
    const { players, teams, auction, settings } = get();
    const player = players.find(p => p.id === playerId);
    const team = teams.find(t => t.id === teamId);
    if (!player || !team) return;

    // Status & Squad Size Validation
    if (player.status === "sold") {
      toast.error(`Player ${player.name} is already sold!`);
      return;
    }
    if (team.players.length >= settings.maxPlayersPerTeam) {
      toast.error(`Team ${team.name} is full (${settings.maxPlayersPerTeam} players max)`);
      return;
    }

    // Budget Validation
    const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - (team.players.length + 1));
    const budgetReserved = slotsNeeded * settings.defaultBasePrice;
    const maxPossibleBid = team.remainingPurse - budgetReserved;

    if (amount > maxPossibleBid) {
      toast.error(`Insufficient budget! Team ${team.name} needs to reserve ₹${budgetReserved}L for remaining ${slotsNeeded} slots. Max allowed bid: ₹${maxPossibleBid}L`);
      return;
    }

    // Increment & Min Price Validation
    if (amount < player.basePrice) {
      toast.error(`Amount must be at least the player's base price: ₹${player.basePrice}L`);
      return;
    }

    if (amount % settings.bidIncrement !== 0 && amount !== player.basePrice && amount !== settings.defaultBasePrice) {
      toast.error(`Bid must be a multiple of ₹${settings.bidIncrement}L (or base price)`);
      return;
    }

    const saleRecord: SaleRecord & { id: string } = {
      id: playerId,
      playerId,
      teamId,
      amount,
      bidHistory: [],
      round: auction.currentRound || 1,
      timestamp: Date.now(),
    };

    set((s) => ({
      saleHistory: [...s.saleHistory, saleRecord],
      players: s.players.map((p) =>
        p.id === playerId
          ? { ...p, status: "sold" as const, soldPrice: amount, soldTo: teamId }
          : p
      ),
      teams: s.teams.map((t) =>
        t.id === teamId
          ? {
            ...t,
            remainingPurse: t.remainingPurse - amount,
            players: [...t.players, playerId],
          }
          : t
      ),
    }));

    api.addSaleRecord(saleRecord).catch(console.error);
    api.updatePlayer(playerId, {
      status: "sold",
      soldPrice: amount,
      soldTo: teamId,
    }).catch(console.error);

    const updatedTeam = get().teams.find((t) => t.id === teamId);
    if (updatedTeam) {
      api.updateTeam(updatedTeam.id, {
        remainingPurse: updatedTeam.remainingPurse,
        players: updatedTeam.players,
      }).catch(console.error);
    }
    broadcastState(get());
  },

  updateSalePrice: (playerId, newAmount) => {
    const { players, teams, settings } = get();
    const player = players.find(p => p.id === playerId);
    if (!player || player.status !== "sold" || !player.soldTo) return;

    const team = teams.find(t => t.id === player.soldTo);
    if (!team) return;

    if (newAmount < player.basePrice) {
      toast.error(`Price cannot be lower than player's base price: ₹${player.basePrice}L`);
      return;
    }

    const oldAmount = player.soldPrice || 0;
    const priceDiff = newAmount - oldAmount;

    // Budget check for the increase
    if (priceDiff > 0) {
      const slotsNeeded = Math.max(0, settings.maxPlayersPerTeam - team.players.length);
      const budgetReserved = slotsNeeded * settings.defaultBasePrice;
      const availablePurse = team.remainingPurse - budgetReserved;

      if (priceDiff > availablePurse) {
        toast.error(`Insufficient budget in ${team.name}! Max possible price: ₹${oldAmount + availablePurse}L`);
        return;
      }
    }

    // Increment validation
    if (newAmount % settings.bidIncrement !== 0 && newAmount !== player.basePrice && newAmount !== settings.defaultBasePrice) {
      toast.error(`Price must be a multiple of ₹${settings.bidIncrement}L (or base price)`);
      return;
    }

    const teamId = player.soldTo;

    set((s) => ({
      saleHistory: s.saleHistory.map(sr =>
        sr.playerId === playerId ? { ...sr, amount: newAmount } : sr
      ),
      players: s.players.map(p =>
        p.id === playerId ? { ...p, soldPrice: newAmount } : p
      ),
      teams: s.teams.map(t =>
        t.id === teamId ? { ...t, remainingPurse: t.remainingPurse - priceDiff } : t
      ),
    }));

    api.updatePlayer(playerId, { soldPrice: newAmount }).catch(console.error);
    api.updateSaleRecord(playerId, { amount: newAmount }).catch(console.error);

    const updatedTeam = get().teams.find(t => t.id === teamId);
    if (updatedTeam) {
      api.updateTeam(updatedTeam.id, { remainingPurse: updatedTeam.remainingPurse }).catch(console.error);
    }
    broadcastState(get());
  },

  resetAuction: async () => {
    const { players, teams, settings, saleHistory } = get();

    // 1. Prepare Reset State
    const resetAuctionState: AuctionState = {
      currentPlayerId: null,
      status: "idle",
      currentBid: settings.defaultBasePrice,
      currentBidderId: null,
      bidHistory: [],
      shuffledOrder: [],
      currentIndex: -1,
      showRules: false,
      currentRound: 0,
      isRandomizing: false,
      roundHistory: [],
      auctionCount: 0,
    };

    // 2. Perform Local Reset
    set((s) => ({
      saleHistory: [],
      players: s.players.map((p) => ({ ...p, status: "unsold" as const, soldPrice: null, soldTo: null })),
      teams: s.teams.map((t) => ({ ...t, remainingPurse: t.purse, players: [], bidHistory: [] })),
      auction: resetAuctionState,
    }));

    // 3. Sync to Backend (Optimistic UI already updated local state)
    try {
      // Clear Sale History (Delete all records)
      await Promise.all(saleHistory.map(s => {
        const recordId = s.id || s.playerId; // Fallback to playerId if id missing, though json-server usually provides it
        return api.deleteSaleRecord(recordId);
      }));

      // Reset Players
      await Promise.all(players.map(p => api.updatePlayer(p.id, {
        status: "unsold",
        soldPrice: null,
        soldTo: null
      })));

      // Reset Teams
      await Promise.all(teams.map(t => api.updateTeam(t.id, {
        remainingPurse: t.purse,
        players: [],
        bidHistory: []
      })));

      // Reset Auction State
      await api.updateAuctionState(resetAuctionState);

      broadcastState(get());
      toast.success("Auction has been fully reset");
    } catch (error) {
      console.error("Failed to fully reset auction on server:", error);
      toast.error("Auction reset locally, but failed to sync with server. Please refresh.");
    }
  },

  completeRound: () => {
    const { players, auction, settings } = get();
    // Gather all currently unsold players
    // Icon players are pre-allocated to teams — exclude from all rounds
    const remainingUnsold = players.filter((p) => (p.status === "unsold" || p.status === "active") && !p.isIcon);
    if (remainingUnsold.length === 0) {
      set((s) => ({
        auction: { ...s.auction, status: "completed", currentPlayerId: null }
      }));
      return;
    }

    const nextRound = auction.currentRound + 1;
    const unsoldIds = remainingUnsold.map(p => p.id);
    const newShuffled = get().settings.randomizeAuctionQueue ? shuffle(unsoldIds) : unsoldIds;
    const firstId = newShuffled[0];
    const firstPlayer = players.find(p => p.id === firstId);

    if (firstPlayer?.category === "Icon" && firstPlayer.videoLink) {
      usePresentationStore.getState().pushSlide({
        type: "video",
        videoUrl: firstPlayer.videoLink,
        title: firstPlayer.name,
      });
    }

    set((s) => ({
      players: s.players.map((p) =>
        p.id === firstId ? { ...p, status: "active" } : (p.status === "active" ? { ...p, status: "unsold" } : p)
      ),
      auction: {
        ...s.auction,
        currentRound: nextRound,
        shuffledOrder: newShuffled,
        currentIndex: 0,
        currentPlayerId: firstId,
        currentBid: firstPlayer?.basePrice || settings.defaultBasePrice,
        currentBidderId: null,
        bidHistory: [],
        roundHistory: [...s.auction.roundHistory, { round: nextRound, shuffledOrder: newShuffled }],
      },
    }));

    // Sync
    api.updateAuctionState(get().auction).catch(console.error);
    api.updatePlayer(firstId, { status: "active" }).catch(console.error);
    broadcastState(get());
  },

  setRound: (roundNum) => {
    const { auction, players, settings } = get();
    const roundData = auction.roundHistory.find(r => r.round === roundNum);
    if (!roundData) return;

    // Find first unsold player in that round's shuffle
    let firstUnsoldIdx = 0;
    while (firstUnsoldIdx < roundData.shuffledOrder.length) {
      const pid = roundData.shuffledOrder[firstUnsoldIdx];
      const p = players.find(pl => pl.id === pid);
      if (p && (p.status === "unsold" || p.status === "active")) break;
      firstUnsoldIdx++;
    }

    if (firstUnsoldIdx >= roundData.shuffledOrder.length) {
      // All players sold in this round? Just show the last one
      firstUnsoldIdx = roundData.shuffledOrder.length - 1;
    }

    const targetId = roundData.shuffledOrder[firstUnsoldIdx];
    const targetPlayer = players.find(p => p.id === targetId);

    set((s) => ({
      players: s.players.map(p => {
        if (p.id === targetId) {
          return p.status === "sold" ? p : { ...p, status: "active" };
        }
        return p.status === "active" ? { ...p, status: "unsold" } : p;
      }),
      auction: {
        ...s.auction,
        currentRound: roundNum,
        shuffledOrder: roundData.shuffledOrder,
        currentIndex: firstUnsoldIdx,
        currentPlayerId: targetId,
        currentBid: targetPlayer?.basePrice || settings.defaultBasePrice,
        currentBidderId: null,
        bidHistory: [],
      }
    }));
    api.updateAuctionState(get().auction).catch(console.error);
  },


  updateSettings: (newSettings) => {
    const updated = { ...get().settings, ...newSettings };
    set({ settings: updated });
    // Persist to JSON server
    api.updateSettings(updated).catch(console.error);
  },

  toggleRules: (show) =>
    set((s) => ({
      auction: {
        ...s.auction,
        showRules: show !== undefined ? show : !s.auction.showRules,
      },
    })),
}));


// Broadcast state changes to other tabs
useAuctionStore.subscribe((state) => {
  broadcastState(state);
});

if (typeof window !== "undefined") {
  // Listen for state changes from localStorage
  window.addEventListener("storage", (event) => {
    if (event.key !== SYNC_KEY || !event.newValue) return;
    try {
      const payload = JSON.parse(event.newValue);
      applyIncomingState(payload);
    } catch (e) {
      // ignore parse errors
    }
  });

  // Listen for state changes from BroadcastChannel (faster than storage events)
  syncChannel?.addEventListener("message", (event) => {
    applyIncomingState(event.data);
  });

  // On load, hydrate from the latest saved snapshot
  try {
    const existing = localStorage.getItem(SYNC_KEY);
    if (existing) {
      const payload = JSON.parse(existing);
      applyIncomingState(payload);
    }
  } catch (e) {
    // ignore
  }
}
