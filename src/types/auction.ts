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
  jerseySize?: string;
  paymentScreenshot: string;
  stats: Record<string, number>;
  videoLink?: string;
}

export interface Team {
  id: string;
  teamId: string;
  name: string;
  logo: string;
  managerName: string;
  iconPlayerName: string;
  iconPlayerPhoto: string;
  purse: number;
  remainingPurse: number;
  players: string[];
  bidHistory: BidEntry[];
  color: string;
  championships?: number;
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

export interface SaleRecord {
  id?: string;
  playerId: string;
  teamId: string;
  amount: number;
  bidHistory: BidEntry[];
  round: number;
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
  currentRound: number;
  roundHistory: { round: number; shuffledOrder: string[] }[];
}

export type UserRole = "admin" | "auctioneer" | "manager" | "viewer";

export interface GlobalSettings {
  id: string; // usually 'global'
  defaultBasePrice: number;
  bidIncrement: number;
  maxPlayersPerTeam: number;
  defaultTeamPurse: number;
}
