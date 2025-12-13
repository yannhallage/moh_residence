import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Logement = Tables<"logements">;
export type LogementInsert = TablesInsert<"logements">;

export type LogementWithResidence = Logement & {
  residences: { nom: string } | null;
};

export function useLogements() {
  return useQuery({
    queryKey: ["logements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("logements")
        .select(`
          *,
          residences(nom)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as LogementWithResidence[];
    },
  });
}

export function useCreateLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (logement: LogementInsert) => {
      const { data, error } = await supabase
        .from("logements")
        .insert(logement)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
      queryClient.invalidateQueries({ queryKey: ["residences-with-logements"] });
    },
  });
}

export function useUpdateLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Logement> & { id: string }) => {
      const { data, error } = await supabase
        .from("logements")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
    },
  });
}

export function useDeleteLogement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("logements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logements"] });
      queryClient.invalidateQueries({ queryKey: ["residences-with-logements"] });
    },
  });
}
