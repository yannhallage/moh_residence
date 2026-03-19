import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Partenaire = Tables<"partenaires">;
export type PartenaireInsert = Omit<TablesInsert<"partenaires">, "user_id">;

export type PartenaireWithStats = Partenaire & {
  reservations: number;
  caGenere: number;
  commissionDue: number;
  commissionPayee: number;
};

export function usePartenaires() {
  return useQuery({
    queryKey: ["partenaires"],
    queryFn: async () => {
      const { data: partenaires, error } = await supabase
        .from("partenaires")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Get reservation stats for each partner
      const { data: reservations } = await supabase
        .from("reservations")
        .select("partenaire_id, montant_total");

      const partenairesWithStats: PartenaireWithStats[] = partenaires.map((partenaire: Partenaire & { commission_payee?: number | null }) => {
        const partenaireReservations = reservations?.filter(r => r.partenaire_id === partenaire.id) || [];
        const caGenere = partenaireReservations.reduce((sum, r) => sum + Number(r.montant_total), 0);
        const commissionDue = partenaire.type_commission === "pourcentage"
          ? caGenere * (Number(partenaire.taux_commission) / 100)
          : partenaireReservations.length * Number(partenaire.taux_commission);
        
        return {
          ...partenaire,
          reservations: partenaireReservations.length,
          caGenere,
          commissionDue: Math.round(commissionDue),
          commissionPayee: Number(partenaire.commission_payee ?? 0),
        };
      });

      return partenairesWithStats;
    },
  });
}

export function useCreatePartenaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (partenaire: PartenaireInsert) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("partenaires")
        .insert({ ...partenaire, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
    },
  });
}

export function useMarkCommissionPayee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (partenaire: PartenaireWithStats) => {
      const { data, error } = await supabase
        .from("partenaires")
        .update({ commission_payee: partenaire.commissionDue } as any)
        .eq("id", partenaire.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
    },
  });
}

export function useUpdatePartenaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Partenaire> & { id: string }) => {
      const { data, error } = await supabase
        .from("partenaires")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
    },
  });
}

export function useDeletePartenaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("partenaires")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData<PartenaireWithStats[] | undefined>(
        ["partenaires"],
        (old) => old?.filter((p) => p.id !== deletedId)
      );
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
    },
  });
}