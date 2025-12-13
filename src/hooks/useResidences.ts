import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Residence = Tables<"residences">;
export type ResidenceInsert = Omit<TablesInsert<"residences">, "user_id">;

export function useResidences() {
  return useQuery({
    queryKey: ["residences"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("residences")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useResidencesWithLogements() {
  return useQuery({
    queryKey: ["residences-with-logements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("residences")
        .select(`
          *,
          logements(count)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateResidence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (residence: ResidenceInsert) => {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("residences")
        .insert({ ...residence, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["residences"] });
      queryClient.invalidateQueries({ queryKey: ["residences-with-logements"] });
    },
  });
}

export function useUpdateResidence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Residence> & { id: string }) => {
      const { data, error } = await supabase
        .from("residences")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["residences"] });
      queryClient.invalidateQueries({ queryKey: ["residences-with-logements"] });
    },
  });
}

export function useDeleteResidence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("residences").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["residences"] });
      queryClient.invalidateQueries({ queryKey: ["residences-with-logements"] });
    },
  });
}
