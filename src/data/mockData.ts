import { Player, Team } from "@/types/auction";

const playerImages = [
  "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=500&fit=crop",
];

export const mockPlayers: Player[] = [
  { id: "p1", name: "Marcus Rashford", number: "10", age: 26, basePrice: 150, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Forward", country: "England", location: "Manchester", previousTeam: "Man United", image: playerImages[0], paymentScreenshot: "", stats: { pace: 92, shooting: 84, passing: 77, dribbling: 86, defending: 45, physical: 72 } },
  { id: "p2", name: "Bruno Fernandes", number: "8", age: 29, basePrice: 200, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "Portugal", location: "Lisbon", previousTeam: "Sporting CP", image: playerImages[1], paymentScreenshot: "", stats: { pace: 74, shooting: 86, passing: 91, dribbling: 84, defending: 64, physical: 70 } },
  { id: "p3", name: "Erling Haaland", number: "9", age: 23, basePrice: 300, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Forward", country: "Norway", location: "Leeds", previousTeam: "Dortmund", image: playerImages[2], paymentScreenshot: "", stats: { pace: 89, shooting: 94, passing: 65, dribbling: 80, defending: 38, physical: 88 } },
  { id: "p4", name: "Virgil van Dijk", number: "4", age: 32, basePrice: 180, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Defender", country: "Netherlands", location: "Liverpool", previousTeam: "Southampton", image: playerImages[3], paymentScreenshot: "", stats: { pace: 72, shooting: 60, passing: 75, dribbling: 65, defending: 92, physical: 86 } },
  { id: "p5", name: "Kevin De Bruyne", number: "17", age: 32, basePrice: 250, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "Belgium", location: "Manchester", previousTeam: "Wolfsburg", image: playerImages[4], paymentScreenshot: "", stats: { pace: 76, shooting: 86, passing: 94, dribbling: 88, defending: 58, physical: 68 } },
  { id: "p6", name: "Bukayo Saka", number: "7", age: 22, basePrice: 200, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Forward", country: "England", location: "London", previousTeam: "Arsenal Academy", image: playerImages[5], paymentScreenshot: "", stats: { pace: 86, shooting: 80, passing: 82, dribbling: 88, defending: 52, physical: 66 } },
  { id: "p7", name: "Jude Bellingham", number: "5", age: 20, basePrice: 280, soldPrice: null, soldTo: null, status: "unsold", category: "Diamond", role: "Midfielder", country: "England", location: "Madrid", previousTeam: "Dortmund", image: playerImages[6], paymentScreenshot: "", stats: { pace: 78, shooting: 82, passing: 80, dribbling: 86, defending: 72, physical: 80 } },
  { id: "p8", name: "Rodri", number: "16", age: 27, basePrice: 170, soldPrice: null, soldTo: null, status: "unsold", category: "Platinum", role: "Midfielder", country: "Spain", location: "Manchester", previousTeam: "Atletico Madrid", image: playerImages[7], paymentScreenshot: "", stats: { pace: 64, shooting: 72, passing: 84, dribbling: 78, defending: 86, physical: 82 } },
];

export const mockTeams: Team[] = [
  { id: "t1", name: "Royal Strikers", logo: "⚡", purse: 1000, remainingPurse: 1000, players: [], bidHistory: [], color: "45 100% 55%" },
  { id: "t2", name: "Thunder FC", logo: "🔥", purse: 1000, remainingPurse: 1000, players: [], bidHistory: [], color: "0 85% 55%" },
  { id: "t3", name: "Blue Lions", logo: "🦁", purse: 1000, remainingPurse: 1000, players: [], bidHistory: [], color: "210 90% 55%" },
  { id: "t4", name: "Green Eagles", logo: "🦅", purse: 1000, remainingPurse: 1000, players: [], bidHistory: [], color: "142 76% 40%" },
];
