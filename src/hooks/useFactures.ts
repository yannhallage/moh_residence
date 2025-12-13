import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Facture {
  id: string;
  numero_facture: number;
  reservation_id: string | null;
  date_emission: string;
  created_at: string;
}

export function useCreateFacture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reservation_id: string) => {
      const { data, error } = await supabase
        .from("factures")
        .insert({ reservation_id })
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
