import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Entree = Tables<"entrees">;
export type EntreeInsert = TablesInsert<"entrees">;
export type Depense = Tables<"depenses">;
export type DepenseInsert = TablesInsert<"depenses">;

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
    mutationFn: async (entree: EntreeInsert) => {
      const { data, error } = await supabase
        .from("entrees")
        .insert(entree)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrees"] });
    },
  });
}

export function useCreateDepense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (depense: DepenseInsert) => {
      const { data, error } = await supabase
        .from("depenses")
        .insert(depense)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["depenses"] });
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
