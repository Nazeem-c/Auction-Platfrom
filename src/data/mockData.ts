import { Player, Team } from "../types/auction";

const playerImages = [
  "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1543351611-58f69d7c1781?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1551280857-2b9bbe52cf50?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=500&fit=crop",
];

export const mockPlayers: Player[] = [
  { id: "p1", playerId: "MSL001", name: "Marcus Rashford", number: "10", phone: "+44 7700 900001", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Icon", role: "Forward", country: "England", location: "Manchester", previousTeam: "Man United", image: playerImages[0], stats: { pace: 92, shooting: 84, passing: 77, dribbling: 86, defending: 45, physical: 72 }, videoLink: "https://www.w3schools.com/html/mov_bbb.mp4", isIcon: true },
  { id: "p2", playerId: "MSL002", name: "Bruno Fernandes", number: "8", phone: "+44 7700 900002", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "Portugal", location: "Lisbon", previousTeam: "Sporting CP", image: playerImages[1], stats: { pace: 74, shooting: 86, passing: 91, dribbling: 84, defending: 64, physical: 70 }, isIcon: false },
  { id: "p3", playerId: "MSL003", name: "Erling Haaland", number: "9", phone: "+44 7700 900003", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Icon", role: "Forward", country: "Norway", location: "Leeds", previousTeam: "Dortmund", image: playerImages[2], stats: { pace: 89, shooting: 94, passing: 65, dribbling: 80, defending: 38, physical: 88 }, videoLink: "https://www.w3schools.com/html/movie.mp4", isIcon: true },
  { id: "p4", playerId: "MSL004", name: "Virgil van Dijk", number: "4", phone: "+44 7700 900004", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Defender", country: "Netherlands", location: "Liverpool", previousTeam: "Southampton", image: playerImages[3], stats: { pace: 72, shooting: 60, passing: 75, dribbling: 65, defending: 92, physical: 86 }, isIcon: false },
  { id: "p5", playerId: "MSL005", name: "Kevin De Bruyne", number: "17", phone: "+44 7700 900005", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "Belgium", location: "Manchester", previousTeam: "Wolfsburg", image: playerImages[4], stats: { pace: 76, shooting: 86, passing: 94, dribbling: 88, defending: 58, physical: 68 }, isIcon: false },
  { id: "p6", playerId: "MSL006", name: "Bukayo Saka", number: "7", phone: "+44 7700 900006", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Forward", country: "England", location: "London", previousTeam: "Arsenal Academy", image: playerImages[5], stats: { pace: 86, shooting: 80, passing: 82, dribbling: 88, defending: 52, physical: 66 }, isIcon: false },
  { id: "p7", playerId: "MSL007", name: "Jude Bellingham", number: "5", phone: "+44 7700 900007", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "England", location: "Madrid", previousTeam: "Dortmund", image: playerImages[6], stats: { pace: 78, shooting: 82, passing: 80, dribbling: 86, defending: 72, physical: 80 }, isIcon: false },
  { id: "p8", playerId: "MSL008", name: "Rodri", number: "16", phone: "+44 7700 900008", basePrice: 100, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Midfielder", country: "Spain", location: "Manchester", previousTeam: "Atletico Madrid", image: playerImages[7], stats: { pace: 64, shooting: 72, passing: 84, dribbling: 78, defending: 86, physical: 82 }, isIcon: false },
];

export const mockTeams: Team[] = [
  { id: "t1", teamId: "T01", name: "Royal Strikers", logo: "⚡", managerName: "Manager 1", iconPlayerName: "", iconPlayerPhoto: "", purse: 5000, remainingPurse: 5000, players: [], bidHistory: [], color: "45 100% 55%" },
  { id: "t2", teamId: "T02", name: "Thunder FC", logo: "🔥", managerName: "Manager 2", iconPlayerName: "", iconPlayerPhoto: "", purse: 5000, remainingPurse: 5000, players: [], bidHistory: [], color: "0 85% 55%" },
  { id: "t3", teamId: "T03", name: "Blue Lions", logo: "🦁", managerName: "Manager 3", iconPlayerName: "", iconPlayerPhoto: "", purse: 5000, remainingPurse: 5000, players: [], bidHistory: [], color: "210 90% 55%" },
  { id: "t4", teamId: "T04", name: "Green Eagles", logo: "🦅", managerName: "Manager 4", iconPlayerName: "", iconPlayerPhoto: "", purse: 5000, remainingPurse: 5000, players: [], bidHistory: [], color: "142 76% 40%" },
];
