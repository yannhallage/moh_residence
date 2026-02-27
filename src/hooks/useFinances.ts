import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";
import { logActivity } from "@/hooks/useActivityLog";

export type Entree = Tables<"entrees">;
export type EntreeInsert = Omit<TablesInsert<"entrees">, "user_id">;
export type Depense = Tables<"depenses">;
export type DepenseInsert = Omit<TablesInsert<"depenses">, "user_id">;

export type EntreeWithReservation = Entree & {
  reservations: {
    clients: { nom: string } | null;
    logements: { nom: string } | null;
  } | null;
};

export type DepenseWithResidence = Depense & {
  residences: { nom: string } | null;
};

export function useEntrees() {
  return useQuery({
    queryKey: ["entrees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entrees")
        .select(`
          *,
          reservations(
            clients(nom),
            logements(nom)
          )
        `)
        .order("date", { ascending: false });
      if (error) throw error;
      return data as EntreeWithReservation[];
    },
  });
}

export function useDepenses() {
  return useQuery({
    queryKey: ["depenses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("depenses")
        .select(`
          *,
          residences(nom)
        `)
        .order("date", { ascending: false });
      if (error) throw error;
      return data as DepenseWithResidence[];
    },
  });
}

export function useCreateEntree() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entree: EntreeInsert & { clientName?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      let statut_paiement = "non_payee";
      let totalPaid = Number(entree.montant);
      const clientName = entree.clientName;
      
      if (entree.reservation_id) {
        const { data: reservation } = await supabase
          .from("reservations")
          .select("montant_total")
          .eq("id", entree.reservation_id)
          .single();
        
        const { data: existingEntrees } = await supabase
          .from("entrees")
          .select("montant")
          .eq("reservation_id", entree.reservation_id);
        
        if (reservation) {
          totalPaid = (existingEntrees || []).reduce((sum, e) => sum + Number(e.montant), 0) + Number(entree.montant);
          const montantTotal = Number(reservation.montant_total);
          
          if (totalPaid >= montantTotal) {
            statut_paiement = "soldee";
          } else if (totalPaid > 0) {
            statut_paiement = "partiellement_payee";
          }
        }
      }
      
      const { data, error } = await supabase
        .from("entrees")
        .insert({ ...entree, user_id: user.id, statut_paiement })
        .select()
        .single();
      if (error) throw error;
      
      // Sync: Update all entries status and reservation advance
      if (entree.reservation_id) {
        await supabase
          .from("entrees")
          .update({ statut_paiement })
          .eq("reservation_id", entree.reservation_id);
        
        // Update reservation montant_avance with total paid
        await supabase
          .from("reservations")
          .update({ montant_avance: totalPaid })
          .eq("id", entree.reservation_id);
      }
      
      // Log activity
      await logActivity(user.id, 'create', 'entree', data.id, clientName, { montant: data.montant });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useUpdateEntree() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, clientName, ...updates }: Partial<Entree> & { id: string; clientName?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("entrees")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'payment_update', 'entree', data.id, clientName, { statut_paiement: data.statut_paiement });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useCreateDepense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (depense: DepenseInsert) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("depenses")
        .insert({ ...depense, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      
      // Log activity
      await logActivity(user.id, 'create', 'depense', data.id, depense.categorie, { montant: data.montant });
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["depenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useDeleteEntree() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, clientName }: { id: string; clientName?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase.from("entrees").delete().eq("id", id);
      if (error) throw error;

      await logActivity(user.id, "delete", "entree", id, clientName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["client-receivables"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

export function useCategoriesDepenses() {
  return useQuery({
    queryKey: ["categories-depenses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories_depenses")
        .select("*")
        .order("nom");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCategorieDepense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nom: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("categories_depenses")
        .insert({ nom, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories-depenses"] });
    },
  });
}

export function useDeleteCategorieDepense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("categories_depenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories-depenses"] });
    },
  });
}

export function useCanauxAcquisition() {
  return useQuery({
    queryKey: ["canaux-acquisition"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("canaux_acquisition")
        .select("*")
        .order("nom");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCanalAcquisition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nom: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("canaux_acquisition")
        .insert({ nom, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canaux-acquisition"] });
    },
  });
}

export function useDeleteCanalAcquisition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("canaux_acquisition").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canaux-acquisition"] });
    },
  });
}