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
          stats: (p.stats as Record<string, number>) || mockStats(p.role),
          videoLink: p.video_link || undefined,
        };
      });

      // Map DB Teams to Frontend Team Model
      const mappedTeams: Team[] = (dbTeams || []).map((t) => ({
        id: t.id,
        name: t.name,
        logo: t.logo || "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=700&auto=format&fit=crop",
        purse: t.purse,
        remainingPurse: t.purse, // Starts at full purse
        players: [], // Roster is built at runtime
        bidHistory: [], // Built at runtime
        color: t.color || "#3b82f6",
      }));

      // Hydrate the zustand store!
      hydrateStore(mappedPlayers, mappedTeams);
      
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

// Fallback for stats if none exist
function mockStats(role: string) {
  if (role === "Keeper") {
    return { pace: 55, shooting: 30, passing: 65, dribbling: 50, defending: 88, physical: 80 };
  }
  if (role === "Defender") {
    return { pace: 72, shooting: 45, passing: 68, dribbling: 60, defending: 84, physical: 82 };
  }
  return { pace: 85, shooting: 82, passing: 74, dribbling: 80, defending: 40, physical: 70 };
}
