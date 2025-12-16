import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = 'admin' | 'gestionnaire' | 'consultation';

export interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  created_at: string;
  residence_access: string[];
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
  created_by: string | null;
}

export interface ResidenceAccessRow {
  id: string;
  user_id: string;
  residence_id: string;
  created_at: string;
  created_by: string | null;
}

// Get current user's role
export function useCurrentUserRole() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["user-role", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data?.role as AppRole | null;
    },
    enabled: !!user?.id,
  });
}

// Check if current user is admin
export function useIsAdmin() {
  const { data: role, isLoading } = useCurrentUserRole();
  return { isAdmin: role === 'admin', isLoading };
}

// Get all users with their roles (admin only)
export function useUsers() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["users-management"],
    queryFn: async () => {
      if (!user?.id) return [];
      
      // Get all user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from("user_roles")
        .select("*");
      
      if (rolesError) throw rolesError;
      
      // Get all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name");
      
      if (profilesError) throw profilesError;
      
      // Get all residence access
      const { data: accessData, error: accessError } = await supabase
        .from("user_residence_access")
        .select("user_id, residence_id");
      
      if (accessError) throw accessError;
      
      // Build users list from roles
      const users: UserWithRole[] = rolesData.map((roleRow: UserRoleRow) => {
        const profile = profilesData.find(p => p.user_id === roleRow.user_id);
        const access = accessData
          .filter(a => a.user_id === roleRow.user_id)
          .map(a => a.residence_id);
        
        return {
          id: roleRow.user_id,
          email: '', // Will be filled if needed
          full_name: profile?.full_name || null,
          role: roleRow.role as AppRole,
          created_at: roleRow.created_at,
          residence_access: access,
        };
      });
      
      return users;
    },
    enabled: !!user?.id,
  });
}

// Create a new user with role
export function useCreateUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async ({ 
      email, 
      password, 
      fullName, 
      role, 
      residenceIds 
    }: { 
      email: string; 
      password: string; 
      fullName: string; 
      role: AppRole; 
      residenceIds: string[];
    }) => {
      if (!user?.id) throw new Error("Non authentifié");
      
      // Create the user via Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: fullName,
          },
        },
      });
      
      if (authError) throw authError;
      if (!authData.user) throw new Error("Erreur lors de la création de l'utilisateur");
      
      const newUserId = authData.user.id;
      
      // Assign role
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({
          user_id: newUserId,
          role,
          created_by: user.id,
        });
      
      if (roleError) throw roleError;
      
      // Assign residence access if not admin
      if (role !== 'admin' && residenceIds.length > 0) {
        const accessRows = residenceIds.map(residenceId => ({
          user_id: newUserId,
          residence_id: residenceId,
          created_by: user.id,
        }));
        
        const { error: accessError } = await supabase
          .from("user_residence_access")
          .insert(accessRows);
        
        if (accessError) throw accessError;
      }
      
      return { userId: newUserId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-management"] });
    },
  });
}

// Update user role
export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase
        .from("user_roles")
        .update({ role })
        .eq("user_id", userId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-management"] });
    },
  });
}

// Update user residence access
export function useUpdateResidenceAccess() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async ({ userId, residenceIds }: { userId: string; residenceIds: string[] }) => {
      if (!user?.id) throw new Error("Non authentifié");
      
      // Delete existing access
      const { error: deleteError } = await supabase
        .from("user_residence_access")
        .delete()
        .eq("user_id", userId);
      
      if (deleteError) throw deleteError;
      
      // Insert new access
      if (residenceIds.length > 0) {
        const accessRows = residenceIds.map(residenceId => ({
          user_id: userId,
          residence_id: residenceId,
          created_by: user.id,
        }));
        
        const { error: insertError } = await supabase
          .from("user_residence_access")
          .insert(accessRows);
        
        if (insertError) throw insertError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-management"] });
    },
  });
}

// Delete user
export function useDeleteUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (userId: string) => {
      // Delete role (cascade will handle residence access)
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-management"] });
    },
  });
}

// Role labels
export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrateur",
  gestionnaire: "Gestionnaire",
  consultation: "Consultation",
};

export const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  admin: "Accès complet à toutes les fonctionnalités et paramètres",
  gestionnaire: "Peut gérer les réservations, clients et finances",
  consultation: "Peut uniquement consulter les données sans modification",
};
