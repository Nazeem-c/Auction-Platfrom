import { Player, Team, AuctionState, SaleRecord, GlobalSettings } from '../types/auction';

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
  syncPlayers: async (data: Player[]): Promise<Player[]> => {
    const res = await fetch(`${API_URL}/players`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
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
  addTeam: async (data: Omit<Team, "id"> & { id: string }): Promise<Team> => {
    const res = await fetch(`${API_URL}/teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteTeam: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/teams/${id}`, { method: 'DELETE' });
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
  updateSaleRecord: async (id: string, data: Partial<SaleRecord>): Promise<SaleRecord> => {
    const res = await fetch(`${API_URL}/saleHistory/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteSaleRecord: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/saleHistory/${id}`, { method: 'DELETE' });
  },

  // --- Global Settings ---
  getSettings: async (): Promise<any> => {
    const res = await fetch(`${API_URL}/settings`);
    return res.json();
  },
  updateSettings: async (data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  
  // --- Tournament ---
  getPools: async (): Promise<any> => {
    const res = await fetch(`${API_URL}/pools`);
    return res.json();
  },
  updatePools: async (data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/pools`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  getFixtures: async (): Promise<any[]> => {
    const res = await fetch(`${API_URL}/fixtures`);
    return res.json();
  },
  addFixture: async (data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/fixtures`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  updateFixture: async (id: string, data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/fixtures/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteFixture: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/fixtures/${id}`, { method: 'DELETE' });
  },
  getStandings: async (): Promise<any[]> => {
    const res = await fetch(`${API_URL}/standings`);
    return res.json();
  },
  updateStanding: async (id: string, data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/standings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  addStanding: async (data: any): Promise<any> => {
    const res = await fetch(`${API_URL}/standings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteStanding: async (id: string): Promise<void> => {
    await fetch(`${API_URL}/standings/${id}`, { method: 'DELETE' });
  }
};

