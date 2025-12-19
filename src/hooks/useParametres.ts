import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

export interface Parametres {
  id: string;
  user_id: string | null;
  taux_commission_defaut: number;
  default_role: AppRole;
  created_at: string;
  updated_at: string;
}

export function useParametres() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["parametres", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("parametres")
        .select("*")
        .maybeSingle();
      if (error) throw error;
      return data as Parametres | null;
    },
    enabled: !!user?.id,
  });
}

export function useUpdateParametres() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (updates: Partial<Pick<Parametres, "taux_commission_defaut" | "default_role">>) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      // First check if parametres exists
      const { data: existing } = await supabase
        .from("parametres")
        .select("id")
        .maybeSingle();
      
      if (existing) {
        // Update existing
        const { data, error } = await supabase
          .from("parametres")
          .update(updates)
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw error;
        return data as Parametres;
      } else {
        // Create new
        const { data, error } = await supabase
          .from("parametres")
          .insert({ ...updates, user_id: user.id })
          .select()
          .single();
        if (error) throw error;
        return data as Parametres;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parametres"] });
    },
  });
}
