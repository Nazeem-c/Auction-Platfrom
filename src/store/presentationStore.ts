import { create } from "zustand";

// Cross-tab sync
const SYNC_KEY = "presentation-sync-state";
const CHANNEL_KEY = "presentation-sync-channel";
let isSyncing = false;
let lastAppliedTs = 0;
const syncChannel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(CHANNEL_KEY)
    : null;

export type SlideType =
  | "idle"
  | "auction"
  | "announcement"
  | "roster"
  | "leaderboard"
  | "countdown"
  | "custom-image"
  | "video"
  | "squad-presentation"
  | "pool-generation"
  | "fixtures"
  | "standings"
  | "thank-you"
  | "team-presentation"
  | "randomizing"
  | "fullscreen-image";

export interface PresentationSlide {
  type: SlideType;
  title?: string;
  subtitle?: string;
  body?: string;
  teamId?: string; // for roster view
  imageUrl?: string; // for custom image
  videoUrl?: string; // for video slide
  countdownTo?: number; // timestamp for countdown
  revealIndex?: number; // for step-by-step reveals (fixtures)
  poolData?: {
    unassigned: string[];
    poolA: string[];
    poolB: string[];
    isSpinning: boolean;
    spinningTeamId: string | null;
    targetPool: 'A' | 'B' | null;
  };
  randomizingPlayers?: Player[];
  playerId?: string; // for identifying the player in any slide (for layoutId)
}

interface PresentationStore {
  currentSlide: PresentationSlide;
  videoQueue: string[];
  pushSlide: (slide: PresentationSlide) => void;
  clearSlide: () => void;
  addToVideoQueue: (playerIds: string[]) => void;
  popVideoQueue: () => string | null;
}

const defaultSlide: PresentationSlide = { type: "idle" };

function applyIncoming(payload: any) {
  if (!payload) return;
  const ts = payload._ts ?? 0;
  if (ts <= lastAppliedTs) return;
  try {
    isSyncing = true;
    lastAppliedTs = ts;
    usePresentationStore.setState({ currentSlide: payload.currentSlide });
  } finally {
    isSyncing = false;
  }
}

function broadcast(slide: PresentationSlide) {
  if (isSyncing) return;
  const payload = { currentSlide: slide, _ts: Date.now() };
  lastAppliedTs = payload._ts;
  syncChannel?.postMessage(payload);
  try {
    localStorage.setItem(SYNC_KEY, JSON.stringify(payload));
  } catch { }
}

// Poll localStorage
if (typeof window !== "undefined") {
  setInterval(() => {
    if (isSyncing) return;
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return;
      applyIncoming(JSON.parse(raw));
    } catch { }
  }, 500);
}

export const usePresentationStore = create<PresentationStore>((set, get) => ({
  currentSlide: defaultSlide,
  videoQueue: [],

  pushSlide: (slide) => {
    set({ currentSlide: slide });
    broadcast(slide);
  },

  clearSlide: () => {
    set({ currentSlide: defaultSlide });
    broadcast(defaultSlide);
  },

  addToVideoQueue: (playerIds) => {
    set((state) => ({ videoQueue: [...state.videoQueue, ...playerIds] }));
  },

  popVideoQueue: () => {
    const { videoQueue } = get();
    if (videoQueue.length === 0) return null;
    const next = videoQueue[0];
    set({ videoQueue: videoQueue.slice(1) });
    return next;
  },
}));

// Subscribe to broadcast changes
usePresentationStore.subscribe((state) => {
  // already handled by pushSlide/clearSlide
});

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== SYNC_KEY || !e.newValue) return;
    try { applyIncoming(JSON.parse(e.newValue)); } catch { }
  });
  syncChannel?.addEventListener("message", (e) => applyIncoming(e.data));
  try {
    const existing = localStorage.getItem(SYNC_KEY);
    if (existing) applyIncoming(JSON.parse(existing));
  } catch { }
}
