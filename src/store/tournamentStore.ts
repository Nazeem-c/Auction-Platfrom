import { create } from 'zustand';
import { api } from '@/services/api';

export interface TournamentPools {
  poolA: string[];
  poolB: string[];
}

export interface Fixture {
  id: string;
  pool: 'A' | 'B';
  homeTeamId: string;
  awayTeamId: string;
  status: 'scheduled' | 'completed';
  homeScore?: number;
  awayScore?: number;
  winnerId?: string | null;
  date?: string;
  time?: string;
  venue?: string;
}

export interface TeamStanding {
  id: string;
  teamId: string;
  played: number;
  won: number;
  lost: number;
  drawn: number;
  points: number;
  gd: number;
}

interface TournamentState {
  pools: TournamentPools | null;
  fixtures: Fixture[];
  standings: Record<string, TeamStanding>;
  loading: boolean;
  
  fetchTournamentData: () => Promise<void>;
  updatePools: (poolA: string[], poolB: string[]) => Promise<void>;
  generateFixtures: () => Promise<void>;
  updateFixtureResult: (fixtureId: string, homeScore: number, awayScore: number) => Promise<void>;
  updateFixtureDetails: (fixtureId: string, details: { time?: string, venue?: string }) => Promise<void>;
  resetTournament: () => Promise<void>;
}

export const useTournamentStore = create<TournamentState>((set, get) => ({
  pools: null,
  fixtures: [],
  standings: {},
  loading: false,

  fetchTournamentData: async () => {
    set({ loading: true });
    try {
      const [pools, fixtures, standings] = await Promise.all([
        api.getPools(),
        api.getFixtures(),
        api.getStandings(),
      ]);
      
      const standingsMap = (standings || []).reduce((acc: any, curr: any) => {
        acc[curr.teamId] = curr;
        return acc;
      }, {});

      set({ 
        pools: pools?.poolA ? pools : null, 
        fixtures: fixtures || [], 
        standings: standingsMap, 
        loading: false 
      });
    } catch (error) {
      console.error('Failed to fetch tournament data:', error);
      set({ loading: false });
    }
  },

  updatePools: async (poolA, poolB) => {
    try {
      const updatedPools = await api.updatePools({ poolA, poolB });
      set({ pools: updatedPools });
    } catch (error) {
      console.error('Failed to update pools:', error);
    }
  },

  resetTournament: async () => {
    const { fixtures, standings } = get();
    // Wipe remote lists sequentially
    for (const f of fixtures) {
      await api.deleteFixture(f.id).catch(() => {});
    }
    for (const key of Object.keys(standings)) {
      await api.deleteStanding(key).catch(() => {});
    }
    
    // Clear local states & backend array
    set({ fixtures: [], standings: {}, pools: null });
    await api.updatePools({ poolA: [], poolB: [] });
  },

  generateFixtures: async () => {
    const { pools, fixtures: storeFixtures, standings: storeStandings } = get();
    if (!pools || !pools.poolA.length) return;

    // Purge any lingering state arrays first to prevent silent overlaps
    for (const f of storeFixtures) {
       await api.deleteFixture(f.id).catch(() => {});
    }
    for (const key of Object.keys(storeStandings)) {
       await api.deleteStanding(key).catch(() => {});
    }
    
    const fixtures: Fixture[] = [];
    
    const generateForPool = (poolName: 'A' | 'B', teamIds: string[]) => {
      for (let i = 0; i < teamIds.length; i++) {
        for (let j = i + 1; j < teamIds.length; j++) {
          fixtures.push({
            id: `f-${poolName}-${i}-${j}-${Date.now()}`,
            pool: poolName,
            homeTeamId: teamIds[i],
            awayTeamId: teamIds[j],
            status: 'scheduled',
          });
        }
      }
    };

    generateForPool('A', pools.poolA);
    generateForPool('B', pools.poolB);

    try {
      // In json-server, we might need to add them one by one or have a bulk route
      // For simplicity, we'll assume the API can handle it or we'll just set it locally for now
      // and let the user know if persistence fails. 
      // Actually, let's try to post them.
      // Persist fixtures
      for (const fixture of fixtures) {
        await api.addFixture(fixture);
      }
      
      // Initialize and Persist Standings for all teams in pools
      const allTeams = [...pools.poolA, ...pools.poolB];
      const initialStandings: Record<string, TeamStanding> = {};
      
      for (const teamId of allTeams) {
        const standing: TeamStanding = {
          id: teamId, // Use teamId as the resource ID for json-server
          teamId,
          played: 0,
          won: 0,
          lost: 0,
          drawn: 0,
          points: 0,
          gd: 0,
        };
        initialStandings[teamId] = standing;
        try {
           await api.addStanding(standing);
        } catch (e) {
           // Might already exist, try update
           await api.updateStanding(teamId, standing);
        }
      }

      set({ fixtures, standings: initialStandings });
    } catch (error) {
      console.error('Failed to save fixtures:', error);
      set({ fixtures }); // Fallback to local only if API fails
    }
  },

  updateFixtureResult: async (fixtureId, homeScore, awayScore) => {
    const { fixtures, pools } = get();
    const fixture = fixtures.find(f => f.id === fixtureId);
    if (!fixture || !pools) return;

    const winnerId = homeScore > awayScore ? fixture.homeTeamId : homeScore < awayScore ? fixture.awayTeamId : null;
    
    const updatedFixture: Fixture = {
      ...fixture,
      homeScore,
      awayScore,
      winnerId,
      status: 'completed',
    };

    try {
      await api.updateFixture(fixtureId, updatedFixture);
      
      const newFixtures = fixtures.map(f => f.id === fixtureId ? updatedFixture : f);
      set({ fixtures: newFixtures });

      // Recalculate Standings
      const allPoolTeams = [...pools.poolA, ...pools.poolB];
      const newStandings: Record<string, TeamStanding> = {};

      for (const teamId of allPoolTeams) {
        const teamFixtures = newFixtures.filter(f => (f.homeTeamId === teamId || f.awayTeamId === teamId) && f.status === 'completed');
        
        let won = 0;
        let lost = 0;
        let drawn = 0;
        let points = 0;
        let totalScored = 0;
        let totalConceded = 0;

        teamFixtures.forEach(f => {
          const isHome = f.homeTeamId === teamId;
          const scored = isHome ? f.homeScore! : f.awayScore!;
          const conceded = isHome ? f.awayScore! : f.homeScore!;
          
          totalScored += scored;
          totalConceded += conceded;

          if (f.winnerId === teamId) {
            won++;
            points += 3;
          } else if (f.winnerId === null && f.status === 'completed') {
            drawn++;
            points += 1;
          } else {
            lost++;
          }
        });

        newStandings[teamId] = {
          id: `s-${teamId}`,
          teamId,
          played: teamFixtures.length,
          won,
          lost,
          drawn,
          points,
          gd: totalScored - totalConceded,
        };

        // Persist standing
        await api.updateStanding(teamId, newStandings[teamId]);
      }

      set({ standings: newStandings });
    } catch (error) {
      console.error('Failed to update result:', error);
    }
  },

  updateFixtureDetails: async (fixtureId, details) => {
    const { fixtures } = get();
    const fixture = fixtures.find(f => f.id === fixtureId);
    if (!fixture) return;

    const updatedFixture = { ...fixture, ...details };

    try {
      await api.updateFixture(fixtureId, updatedFixture);
      set({ fixtures: fixtures.map(f => f.id === fixtureId ? updatedFixture : f) });
    } catch (error) {
      console.error('Failed to update fixture details:', error);
    }
  },
}));
