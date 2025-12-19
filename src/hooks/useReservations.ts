import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";
import { logActivity } from "@/hooks/useActivityLog";

export type Reservation = Tables<"reservations">;
export type ReservationInsert = Omit<TablesInsert<"reservations">, "user_id">;

export type ReservationWithDetails = Reservation & {
  clients: { nom: string } | null;
  logements: { nom: string } | null;
  partenaires: { nom: string } | null;
};

export function useReservations() {
  return useQuery({
    queryKey: ["reservations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reservations")
        .select(`
          *,
          clients(nom),
          logements(nom),
          partenaires(nom)
        `)
        .order("date_entree", { ascending: false });
      if (error) throw error;
      return data as ReservationWithDetails[];
    },
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reservation: ReservationInsert & { montant_avance?: number; clientName?: string }) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      // Extract non-database fields before inserting
      const { montant_avance, clientName, ...reservationData } = reservation as any;
      const montantAvance = montant_avance || 0;
      
      // Create the reservation with advance amount
      const { data, error } = await supabase
        .from("reservations")
        .insert({ 
          ...reservationData, 
          user_id: user.id,
          montant_avance: montantAvance,
        })
        .select()
        .single();
      if (error) throw error;
      
      // Create entry for the advance payment if provided
      if (data && montantAvance > 0) {
        const { error: entreeError } = await supabase
          .from("entrees")
          .insert({
            reservation_id: data.id,
            montant: montantAvance,
            date: data.date_entree,
            mode_paiement: "Espèces",
            commentaire: "Avance sur réservation",
            statut_paiement: montantAvance >= data.montant_total ? "soldee" : "partiellement_payee",
            user_id: user.id,
          });
        if (entreeError) {
          console.error("Error creating entree:", entreeError);
        }
      }
      
      // Log activity
      await logActivity(user.id, 'create', 'reservation', data.id, clientName, {
        date_entree: data.date_entree,
        date_sortie: data.date_sortie,
        montant_total: data.montant_total,
      });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, clientName, actionType, ...updates }: Partial<Reservation> & { id: string; clientName?: string; actionType?: 'update' | 'extend' | 'reschedule' | 'cancel' }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("reservations")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      
      // Recalculate payment status based on total payments
      const { data: existingEntrees } = await supabase
        .from("entrees")
        .select("montant")
        .eq("reservation_id", id);
      
      const totalPaid = (existingEntrees || []).reduce((sum, e) => sum + Number(e.montant), 0);
      const montantTotal = Number(data.montant_total);
      
      let statut_paiement = "non_payee";
      if (totalPaid >= montantTotal) {
        statut_paiement = "soldee";
      } else if (totalPaid > 0) {
        statut_paiement = "partiellement_payee";
      }
      
      // Update all linked entries with new status
      await supabase
        .from("entrees")
        .update({ statut_paiement })
        .eq("reservation_id", id);
      
      // Log activity
      const action = actionType || 'update';
      await logActivity(user.id, action, 'reservation', id, clientName, {
        statut: data.statut,
        montant_total: data.montant_total,
      });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useDeleteReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, clientName }: { id: string; clientName?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { error } = await supabase.from("reservations").delete().eq("id", id);
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'delete', 'reservation', id, clientName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useRevertExtension() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Get the reservation to check if it has initial dates
      const { data: reservation, error: fetchError } = await supabase
        .from("reservations")
        .select("*")
        .eq("id", id)
        .single();
      
      if (fetchError) throw fetchError;
      if (!reservation.date_sortie_initiale) {
        throw new Error("Cette réservation n'a pas été prolongée");
      }
      
      // Revert to initial values
      const { data, error } = await supabase
        .from("reservations")
        .update({
          date_entree: reservation.date_entree_initiale || reservation.date_entree,
          date_sortie: reservation.date_sortie_initiale,
          montant_total: reservation.montant_total_initial || reservation.montant_total,
          statut: "Confirmée",
          date_entree_initiale: null,
          date_sortie_initiale: null,
          montant_total_initial: null,
        })
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}