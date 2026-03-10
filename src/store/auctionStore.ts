import { create } from "zustand";
import { Player, Team, AuctionState, SaleRecord, BidEntry } from "@/types/auction";
import { api } from "@/services/api";
import { mockPlayers, mockTeams } from "@/data/mockData";
import { usePresentationStore } from "./presentationStore";

// Cross-tab sync via BroadcastChannel + localStorage fallback
const SYNC_KEY = "auction-sync-state";
const CHANNEL_KEY = "auction-sync-channel";
let isSyncing = false;
let lastAppliedTs = 0;
const syncChannel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(CHANNEL_KEY)
    : null;

function applyIncomingState(payload: any) {
  if (!payload) return;
  const ts = payload._ts ?? 0;
  if (ts <= lastAppliedTs) return;
  const { _ts, ...state } = payload;

  // Ensure all players have a playerId (migration for stale localStorage data)
  if (state.players && Array.isArray(state.players)) {
    state.players = state.players.map((p: Player) => {
      if (!p.playerId) {
        const mockMatch = mockPlayers.find(m => m.id === p.id);
        return { ...p, playerId: mockMatch?.playerId || `MSL${Math.floor(Math.random() * 900) + 100}` };
      }
      return p;
    });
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
    localStorage.setItem(SYNC_KEY, JSON.stringify(payload));
  } catch (e) {
    // localStorage full or unavailable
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

interface SaleRecord {
  playerId: string;
  teamId: string;
  amount: number;
  bidHistory: BidEntry[];
}

interface AuctionStore {
  players: Player[];
  teams: Team[];
  auction: AuctionState;
  saleHistory: SaleRecord[];
  
  // DB actions
  hydrateStore: (players: Player[], teams: Team[]) => void;
  
  // Player actions
  addPlayer: (p: Omit<Player, "id" | "status" | "soldPrice" | "soldTo">) => void;
  updatePlayer: (id: string, p: Partial<Player>) => void;
  removePlayer: (id: string) => void;
  // Team actions
  addTeam: (t: Omit<Team, "id" | "players" | "bidHistory" | "remainingPurse">) => void;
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
  restoreDefaults: () => void;
  toggleRules: (show?: boolean) => void;
}

export const MIN_PLAYERS = 10;
export const BASE_PRICE = 100;

export const useAuctionStore = create<AuctionStore>((set, get) => ({
  players: [],
  teams: [],
  saleHistory: [],
  auction: {
    currentPlayerId: null,
    status: "idle",
    currentBid: 0,
    currentBidderId: null,
    bidHistory: [],
    shuffledOrder: [],
    currentIndex: -1,
    showRules: false,
  },

  hydrateStore: (players, teams) => 
    set({ players, teams }),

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
          paymentScreenshot: p.paymentScreenshot || "",
          phone: p.phone || "",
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

  removePlayer: (id) =>
    set((s) => ({ players: s.players.filter((p) => p.id !== id) })),

  addTeam: (t) => {
    set((s) => ({
      teams: [...s.teams, { ...t, id: `t${Date.now()}`, players: [], bidHistory: [], remainingPurse: t.purse }],
    }));
    const newTeam = get().teams[get().teams.length - 1];
    api.addTeam(newTeam).catch(console.error);
  },

  startAuction: () => {
    const { players } = get();
    const unsold = players.filter((p) => p.status === "unsold").map((p) => p.id);
    const shuffled = shuffle(unsold);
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
        currentBid: player?.basePrice || 100,
        currentBidderId: null,
        bidHistory: [],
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
      // End of round: check for remaining unsold players (including currently active one)
      const remainingUnsold = players.filter((p) => p.status === "unsold" || p.status === "active");
      
      if (remainingUnsold.length > 0) {
        // Start a new round with the unsold players
        const unsoldIds = remainingUnsold.map(p => p.id);
        const newShuffled = shuffle(unsoldIds);
        const firstId = newShuffled[0];
        const newPlayer = players.find(p => p.id === firstId);

        if (newPlayer?.category === "Icon" && newPlayer.videoLink) {
          usePresentationStore.getState().pushSlide({
            type: "video",
            videoUrl: newPlayer.videoLink,
            title: newPlayer.name,
          });
        }

        set((s) => ({
          players: s.players.map((p) =>
            p.id === firstId ? { ...p, status: "active" } : (p.status === "active" ? { ...p, status: "unsold" } : p)
          ),
          auction: {
            ...s.auction,
            shuffledOrder: newShuffled,
            currentIndex: 0,
            currentPlayerId: firstId,
            currentBid: newPlayer?.basePrice || 100,
            currentBidderId: null,
            bidHistory: [],
          },
        }));
        // Sync new round (unsold -> active)
        api.updateAuctionState(get().auction).catch(console.error);
        api.updatePlayer(firstId, { status: "active" }).catch(console.error);
        return;
      }

      set((s) => ({
        players: s.players.map((p) => (p.status === "active" ? { ...p, status: "unsold" } : p)),
        auction: { ...s.auction, status: "completed", currentPlayerId: null }
      }));
      api.updateAuctionState(get().auction).catch(console.error);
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
    }

    set((s) => ({
      players: s.players.map((p) =>
        p.id === nextId ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
      ),
      auction: {
        ...s.auction,
        currentIndex: idx,
        currentPlayerId: nextId,
        currentBid: player?.basePrice || 100,
        currentBidderId: null,
        bidHistory: [],
      },
    }));
  },

  prevPlayer: () => {
    const { auction, players } = get();
    if (auction.currentIndex <= 0) return;
    const prevIdx = auction.currentIndex - 1;
    const prevId = auction.shuffledOrder[prevIdx];
    const player = players.find((p) => p.id === prevId);
    if (!player || player.status === "sold") return;
    set((s) => ({
      players: s.players.map((p) =>
        p.id === prevId ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
      ),
      auction: {
        ...s.auction,
        currentIndex: prevIdx,
        currentPlayerId: prevId,
        currentBid: player?.basePrice || 100,
        currentBidderId: null,
        bidHistory: [],
      },
    }));
  },

  randomPlayer: () => {
    const { players } = get();
    const unsold = players.filter((p) => p.status === "unsold");
    if (unsold.length === 0) return;
    const rand = unsold[Math.floor(Math.random() * unsold.length)];

    if (rand.category === "Icon" && rand.videoLink) {
      usePresentationStore.getState().pushSlide({
        type: "video",
        videoUrl: rand.videoLink,
        title: rand.name,
      });
    }

    set((s) => ({
      players: s.players.map((p) =>
        p.id === rand.id ? { ...p, status: "active" } : p.status === "active" ? { ...p, status: "unsold" } : p
      ),
      auction: {
        ...s.auction,
        currentPlayerId: rand.id,
        currentBid: rand.basePrice || 100,
        currentBidderId: null,
        bidHistory: [],
      },
    }));
  },

  placeBid: (teamId, amount) => {
    const { auction, teams, players } = get();
    const team = teams.find((t) => t.id === teamId);
    const player = players.find((p) => p.id === auction.currentPlayerId);
    if (!team || !player) return;
    if (amount <= auction.currentBid) return;

    // Budget Constraint Logic
    const slotsNeeded = Math.max(0, MIN_PLAYERS - (team.players.length + 1));
    const budgetReserved = slotsNeeded * BASE_PRICE;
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
          currentBid: player?.basePrice || 0,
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
  },

  sellPlayer: () => {
    const { auction } = get();
    if (!auction.currentPlayerId || !auction.currentBidderId) return;
    const saleRecord: SaleRecord = {
      playerId: auction.currentPlayerId,
      teamId: auction.currentBidderId,
      amount: auction.currentBid,
      bidHistory: [...auction.bidHistory],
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
  },

  undoLastSale: () => {
    const { saleHistory } = get();
    if (saleHistory.length === 0) return;
    const lastSale = saleHistory[saleHistory.length - 1];
    const player = get().players.find((p) => p.id === lastSale.playerId);
    if (!player || player.status !== "sold") return;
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
        currentPlayerId: lastSale.playerId,
        currentBid: lastSale.amount,
        currentBidderId: lastSale.teamId,
        bidHistory: lastSale.bidHistory,
      },
    }));

    api.updatePlayer(lastSale.playerId, { status: "active", soldPrice: null, soldTo: null }).catch(console.error);
    const updatedTeam = get().teams.find((t) => t.id === lastSale.teamId);
    if (updatedTeam) {
      api.updateTeam(updatedTeam.id, {
        remainingPurse: updatedTeam.remainingPurse,
        players: updatedTeam.players,
      }).catch(console.error);
    }
    api.updateAuctionState(get().auction).catch(console.error);
  },

  resetAuction: () =>
    set((s) => ({
      saleHistory: [],
      players: s.players.map((p) => ({ ...p, status: "unsold" as const, soldPrice: null, soldTo: null })),
      teams: s.teams.map((t) => ({ ...t, remainingPurse: t.purse, players: [], bidHistory: [] })),
      auction: {
        currentPlayerId: null,
        status: "idle",
        currentBid: 0,
        currentBidderId: null,
        bidHistory: [],
        shuffledOrder: [],
        currentIndex: -1,
        showRules: false,
      },
    })),

  restoreDefaults: () => {
    localStorage.removeItem(SYNC_KEY);
    set({
      players: mockPlayers,
      teams: mockTeams,
      saleHistory: [],
      auction: {
        currentPlayerId: null,
        status: "idle",
        currentBid: 0,
        currentBidderId: null,
        bidHistory: [],
        shuffledOrder: [],
        currentIndex: -1,
        showRules: false,
      },
    });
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
