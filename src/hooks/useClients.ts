import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";
import { logActivity } from "@/hooks/useActivityLog";

export type Client = Tables<"clients">;
export type ClientInsert = Omit<TablesInsert<"clients">, "user_id">;

export type ClientWithStats = Client & {
  sejours: number;
  totalGenere: number;
};

export type ClientReservation = {
  id: string;
  date_entree: string;
  date_sortie: string;
  logement_nom: string;
  residence_nom: string;
  montant_total: number;
  statut: string;
};

export function useClientReservations(clientId: string | null) {
  return useQuery({
    queryKey: ["client-reservations", clientId],
    queryFn: async () => {
      if (!clientId) return [];
      
      const { data: reservations, error } = await supabase
        .from("reservations")
        .select(`
          id,
          date_entree,
          date_sortie,
          montant_total,
          statut,
          logement_id
        `)
        .eq("client_id", clientId)
        .order("date_entree", { ascending: false });
      
      if (error) throw error;

      // Get logement details
      const logementIds = reservations?.map(r => r.logement_id).filter(Boolean) || [];
      const { data: logements } = await supabase
        .from("logements")
        .select("id, nom, residence_id")
        .in("id", logementIds);

      // Get residence details
      const residenceIds = logements?.map(l => l.residence_id).filter(Boolean) || [];
      const { data: residences } = await supabase
        .from("residences")
        .select("id, nom")
        .in("id", residenceIds);

      const clientReservations: ClientReservation[] = reservations?.map(r => {
        const logement = logements?.find(l => l.id === r.logement_id);
        const residence = residences?.find(res => res.id === logement?.residence_id);
        return {
          id: r.id,
          date_entree: r.date_entree,
          date_sortie: r.date_sortie,
          logement_nom: logement?.nom || "-",
          residence_nom: residence?.nom || "-",
          montant_total: Number(r.montant_total),
          statut: r.statut,
        };
      }) || [];

      return clientReservations;
    },
    enabled: !!clientId,
  });
}

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data: clients, error } = await supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Get reservation stats for each client
      const { data: reservations } = await supabase
        .from("reservations")
        .select("id, client_id, montant_total");

      // Get actual financial entries linked to reservations
      const { data: entrees } = await supabase
        .from("entrees")
        .select("reservation_id, montant");

      const clientsWithStats: ClientWithStats[] = clients.map(client => {
        const clientReservations = reservations?.filter(r => r.client_id === client.id) || [];
        const clientReservationIds = clientReservations.map(r => r.id);
        
        // Calculate total revenue from actual financial entries
        const totalFromEntrees = entrees
          ?.filter(e => e.reservation_id && clientReservationIds.includes(e.reservation_id))
          .reduce((sum, e) => sum + Number(e.montant), 0) || 0;

        return {
          ...client,
          sejours: clientReservations.length,
          totalGenere: totalFromEntrees,
        };
      });

      return clientsWithStats;
    },
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (client: ClientInsert) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("clients")
        .insert({ ...client, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'create', 'client', data.id, data.nom);
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Client> & { id: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("clients")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'update', 'client', data.id, data.nom);
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, clientName }: { id: string; clientName?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'delete', 'client', id, clientName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}