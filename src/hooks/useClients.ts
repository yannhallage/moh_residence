import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Client = Tables<"clients">;
export type ClientInsert = TablesInsert<"clients">;

export type ClientWithStats = Client & {
  sejours: number;
  totalGenere: number;
};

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
      const { data, error } = await supabase
        .from("clients")
        .insert(client)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Client> & { id: string }) => {
      const { data, error } = await supabase
        .from("clients")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}
