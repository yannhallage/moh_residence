import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Json } from "@/integrations/supabase/types";
export type ActivityAction = 
  | 'create' 
  | 'update' 
  | 'delete' 
  | 'login' 
  | 'logout'
  | 'extend'
  | 'reschedule'
  | 'cancel'
  | 'generate_pdf'
  | 'payment_update';

export type EntityType = 
  | 'reservation'
  | 'client'
  | 'residence'
  | 'logement'
  | 'partenaire'
  | 'depense'
  | 'entree'
  | 'facture'
  | 'user'
  | 'settings';

export interface ActivityLog {
  id: string;
  user_id: string;
  action: ActivityAction;
  entity_type: EntityType;
  entity_id: string | null;
  entity_name: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
  user_name?: string;
}

const ACTION_LABELS: Record<ActivityAction, string> = {
  create: "Création",
  update: "Modification",
  delete: "Suppression",
  login: "Connexion",
  logout: "Déconnexion",
  extend: "Prolongation",
  reschedule: "Report",
  cancel: "Annulation",
  generate_pdf: "Génération PDF",
  payment_update: "Mise à jour paiement",
};

const ENTITY_LABELS: Record<EntityType, string> = {
  reservation: "Réservation",
  client: "Client",
  residence: "Résidence",
  logement: "Logement",
  partenaire: "Partenaire",
  depense: "Dépense",
  entree: "Entrée financière",
  facture: "Facture",
  user: "Utilisateur",
  settings: "Paramètres",
};

export function getActionLabel(action: ActivityAction): string {
  return ACTION_LABELS[action] || action;
}

export function getEntityLabel(entityType: EntityType): string {
  return ENTITY_LABELS[entityType] || entityType;
}

// Fetch activity logs
export function useActivityLogs(limit: number = 50) {
  return useQuery({
    queryKey: ["activity-logs", limit],
    queryFn: async () => {
      const { data: logs, error } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;

      // Fetch user names
      const userIds = [...new Set(logs.map(log => log.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", userIds);

      const profileMap = new Map(
        profiles?.map(p => [p.user_id, p.full_name]) || []
      );

      return logs.map(log => ({
        ...log,
        user_name: profileMap.get(log.user_id) || "Utilisateur inconnu",
      })) as ActivityLog[];
    },
  });
}

// Log an activity
export function useLogActivity() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      action,
      entityType,
      entityId,
      entityName,
      details,
    }: {
      action: ActivityAction;
      entityType: EntityType;
      entityId?: string;
      entityName?: string;
      details?: Record<string, unknown>;
    }) => {
      if (!user?.id) throw new Error("Non authentifié");

      const { error } = await supabase.from("activity_logs").insert([{
        user_id: user.id,
        action,
        entity_type: entityType,
        entity_id: entityId || null,
        entity_name: entityName || null,
        details: (details || null) as Json,
      }]);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
}

// Helper function to log activity (for use in other hooks)
export async function logActivity(
  userId: string,
  action: ActivityAction,
  entityType: EntityType,
  entityId?: string,
  entityName?: string,
  details?: Record<string, unknown>
) {
  await supabase.from("activity_logs").insert([{
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    entity_name: entityName || null,
    details: (details || null) as Json,
  }]);
}
