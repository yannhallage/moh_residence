import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Facture {
  id: string;
  numero_facture: number;
  reservation_id: string | null;
  date_emission: string;
  created_at: string;
  user_id: string | null;
}

export interface FactureWithDetails extends Facture {
  reservations: {
    clients: { nom: string } | null;
    logements: { nom: string } | null;
    montant_total: number;
  } | null;
}

export function useFactures() {
  return useQuery({
    queryKey: ["factures"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("factures")
        .select(`
          *,
          reservations(
            clients(nom),
            logements(nom),
            montant_total
          )
        `)
        .order("numero_facture", { ascending: false });
      if (error) throw error;
      return data as FactureWithDetails[];
    },
  });
}

export function useCreateFacture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reservation_id: string) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("factures")
        .insert({ reservation_id, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data as Facture;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["factures"] });
    },
  });
}

export function useDeleteFacture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("factures").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["factures"] });
    },
  });
}