export interface Player {
  id: string;
  playerId: string;
  name: string;
  number: string;
  basePrice: number;
  category: string;
  status: "unsold" | "active" | "sold";
  soldPrice: number | null;
  soldTo: string | null;
  role: string;
  country: string;
  location: string;
  phone: string;
  image: string;
  stats: Record<string, number>;
  previousTeam?: string;
  jerseySize?: string;
  videoLink?: string;
  isIcon?: boolean;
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
  videoLink?: string;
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
  auctionCount: number;
  shuffledOrder: string[];
  currentIndex: number;
  showRules: boolean;
  currentRound: number;
  isRandomizing: boolean;
  roundHistory: { round: number; shuffledOrder: string[] }[];
}

export type UserRole = "admin" | "auctioneer" | "manager" | "viewer";

export interface GlobalSettings {
  id: string; // usually 'global'
  tournamentName: string;
  tournamentAbbreviation: string;
  season: string;
  tournamentLogo: string;
  organizingCommittee: string;
  randomizeAuctionQueue: boolean;
  defaultBasePrice: number;
  bidIncrement: number;
  maxPlayersPerTeam: number;
  defaultTeamPurse: number;
}
