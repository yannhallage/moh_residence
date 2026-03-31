import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Partenaire = Tables<"partenaires">;
export type PartenaireInsert = Omit<TablesInsert<"partenaires">, "user_id">;
export type PartenaireCommissionPaiement = Tables<"partenaire_commission_paiements">;

export type PartenaireWithStats = Partenaire & {
  reservations: number;
  caGenere: number;
  commissionDue: number;
  commissionPayee: number;
  /** Reste à payer (colonne commission_restant, recalculée côté base). */
  commissionRestant: number;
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

      const partenairesWithStats: PartenaireWithStats[] = partenaires.map((partenaire) => {
        const partenaireReservations = reservations?.filter(r => r.partenaire_id === partenaire.id) || [];
        const caGenere = partenaireReservations.reduce((sum, r) => sum + Number(r.montant_total), 0);
        const commissionDue = partenaire.type_commission === "pourcentage"
          ? caGenere * (Number(partenaire.taux_commission) / 100)
          : partenaireReservations.length * Number(partenaire.taux_commission);
        const commissionDueRounded = Math.round(commissionDue);
        const commissionPayee = Number(partenaire.commission_payee ?? 0);
        const commissionRestant =
          partenaire.commission_restant != null
            ? Math.max(0, Number(partenaire.commission_restant))
            : Math.max(0, commissionDueRounded - commissionPayee);

        return {
          ...partenaire,
          reservations: partenaireReservations.length,
          caGenere,
          commissionDue: commissionDueRounded,
          commissionPayee,
          commissionRestant,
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

export function usePartenaireCommissionPaiements(partenaireId: string | null) {
  return useQuery({
    queryKey: ["partenaire_commission_paiements", partenaireId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partenaire_commission_paiements")
        .select("id, montant, commentaire, created_at")
        .eq("partenaire_id", partenaireId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Pick<
        PartenaireCommissionPaiement,
        "id" | "montant" | "commentaire" | "created_at"
      >[];
    },
    enabled: !!partenaireId,
  });
}

/** Enregistre un versement (historique + commission_payee) via RPC transactionnelle. */
export function useRecordCommissionPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      partenaire,
      montant,
      commentaire,
    }: {
      partenaire: PartenaireWithStats;
      montant: number;
      commentaire?: string | null;
    }) => {
      const roundedMontant = Math.round(montant);
      if (roundedMontant <= 0) {
        throw new Error("Le montant doit être positif.");
      }
      const restant = partenaire.commissionRestant;
      if (roundedMontant > restant) {
        throw new Error("Le montant dépasse le reste à payer.");
      }

      const { data, error } = await supabase.rpc("enregistrer_paiement_commission_partenaire", {
        p_partenaire_id: partenaire.id,
        p_montant: roundedMontant,
        p_commentaire: commentaire?.trim() || null,
      });

      if (error) {
        throw new Error(error.message || "Impossible d'enregistrer le versement.");
      }
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["partenaires"] });
      queryClient.invalidateQueries({
        queryKey: ["partenaire_commission_paiements", variables.partenaire.id],
      });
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