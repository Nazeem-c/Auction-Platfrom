import { Player, Team, AuctionState, SaleRecord } from '../types/auction';

// Provide a flexible base URL handling
const API_URL = 'http://localhost:3001';

export const api = {
  // --- Players ---
  getPlayers: async (): Promise<Player[]> => {
    const res = await fetch(`${API_URL}/players`);
    return res.json();
  },
  updatePlayer: async (id: string, data: Partial<Player>): Promise<Player> => {
    const res = await fetch(`${API_URL}/players/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  addPlayer: async (data: Omit<Player, "id"> & { id: string }): Promise<Player> => {
    const res = await fetch(`${API_URL}/players`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deletePlayer: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/players/${id}`, { method: 'DELETE' });
  },

  // --- Teams ---
  getTeams: async (): Promise<Team[]> => {
    const res = await fetch(`${API_URL}/teams`);
    return res.json();
  },
  updateTeam: async (id: string, data: Partial<Team>): Promise<Team> => {
    const res = await fetch(`${API_URL}/teams/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // --- Auction State ---
  getAuctionState: async (): Promise<AuctionState> => {
    const res = await fetch(`${API_URL}/auctionState`);
    return res.json();
  },
  updateAuctionState: async (data: Partial<AuctionState>): Promise<AuctionState> => {
    const res = await fetch(`${API_URL}/auctionState`, {
      // json-server handles single objects as resources that can be PATCHed directly
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // --- Sale History ---
  getSaleHistory: async (): Promise<SaleRecord[]> => {
    const res = await fetch(`${API_URL}/saleHistory`);
    return res.json();
  },
  addSaleRecord: async (data: SaleRecord): Promise<SaleRecord> => {
    const res = await fetch(`${API_URL}/saleHistory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteSaleRecord: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/saleHistory/${id}`, { method: 'DELETE' });
  }
};
