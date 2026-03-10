export interface Player {
  id: string;
  playerId: string;
  name: string;
  number: string;
  age: number;
  basePrice: number;
  soldPrice: number | null;
  soldTo: string | null;
  status: "unsold" | "sold" | "active";
  category: string;
  role: string;
  country: string;
  location: string;
  previousTeam: string;
  image: string;
  phone?: string;
  paymentScreenshot: string;
  stats: Record<string, number>;
  videoLink?: string;
}

export interface Team {
  id: string;
  name: string;
  logo: string;
  purse: number;
  remainingPurse: number;
  players: string[];
  bidHistory: BidEntry[];
  color: string;
}

export interface BidEntry {
  playerId: string;
  playerDisplayId: string;
  playerName: string;
  amount: number;
  teamId: string;
  teamName: string;
  timestamp: number;
}

export interface AuctionState {
  currentPlayerId: string | null;
  status: "idle" | "active" | "paused" | "completed";
  currentBid: number;
  currentBidderId: string | null;
  bidHistory: BidEntry[];
  shuffledOrder: string[];
  currentIndex: number;
  showRules: boolean;
}

export type UserRole = "admin" | "auctioneer" | "manager" | "viewer";
