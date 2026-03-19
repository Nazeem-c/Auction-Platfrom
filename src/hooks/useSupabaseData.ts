import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Player, Team } from '@/types/auction';
import { useAuctionStore } from '@/store/auctionStore';
import { toast } from 'sonner';

export function useSupabaseData() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Get actions from store
  const hydrateStore = useAuctionStore((state) => state.hydrateStore);

  const fetchAuctionData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch Players
      const { data: dbPlayers, error: playersError } = await supabase
        .from('player_registrations')
        .select('*');

      if (playersError) throw playersError;

      // Fetch Teams
      const { data: dbTeams, error: teamsError } = await supabase
        .from('team_registrations')
        .select('*');

      if (teamsError) throw teamsError;

      // Map DB Players to Frontend Player Model
      const mappedPlayers: Player[] = (dbPlayers || []).map((p) => {
        // Fallback placeholder image if none exists
        const defaultImage = "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=400&h=500&fit=crop";
        
        return {
          id: p.id,
          // If the DB doesn't have a format like MSL001, just use a prefix with the first part of UUID, or we could just use the DB UUID directly.
          // Since the UI heavily relies on a short playerId for display, let's derive a short one if we have to, or just use the first 6 chars of the ID.
          playerId: `MSL-${p.id.substring(0, 4).toUpperCase()}`,
          name: p.name,
          number: "", // Not natively on DB schema, falling back
          age: p.age || 0,
          basePrice: p.base_price,
          soldPrice: null, // Auction state runtime only
          soldTo: null, // Auction state runtime only
          status: p.status === 'sold' || p.status === 'active' ? p.status : "unsold",
          category: p.category,
          role: p.role,
          country: p.country || "N/A",
          location: p.location || "N/A",
          previousTeam: p.previous_team || "N/A",
          image: p.image_url || defaultImage,
          phone: p.phone,
          paymentScreenshot: p.payment_screenshot_url || "",
          stats: (p.stats as unknown as Record<string, number>) || { pace: 0, shooting: 0, passing: 0, dribbling: 0, defending: 0, physical: 0 },
          videoLink: p.video_link || undefined,
        };
      });

      // Map DB Teams to Frontend Team Model
      const mappedTeams: Team[] = (dbTeams || []).map((t) => ({
        id: t.id,
        teamId: (t as any).teamId || (t as any).id.substring(0, 4).toUpperCase(),
        name: t.name,
        logo: t.logo || "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=700&auto=format&fit=crop",
        managerName: (t as any).managerName || "Official Franchise",
        iconPlayerName: (t as any).iconPlayerName || "N/A",
        iconPlayerPhoto: (t as any).iconPlayerPhoto || "",
        purse: t.purse,
        remainingPurse: t.purse, // Starts at full purse
        players: [], // Roster is built at runtime
        bidHistory: [], // Built at runtime
        color: t.color || "#3b82f6",
      }));

      // Get current settings from store to pass to hydration
      const settings = useAuctionStore.getState().settings;

      // Hydrate the zustand store!
      hydrateStore(mappedPlayers, mappedTeams, settings);
      
    } catch (err: any) {
      console.error("Error fetching data from Supabase:", err);
      setError(err.message || "Failed to load database data.");
      toast.error("Failed to load auction database");
    } finally {
      setIsLoading(false);
    }
  }, [hydrateStore]);

  return {
    isLoading,
    error,
    fetchAuctionData,
  };
}
