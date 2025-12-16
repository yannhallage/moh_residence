import { useAuth } from "@/contexts/AuthContext";
import { useCurrentUserRole, AppRole } from "@/hooks/useUserManagement";

export interface RolePermissions {
  // View permissions
  canViewDashboard: boolean;
  canViewReservations: boolean;
  canViewClients: boolean;
  canViewFinances: boolean;
  canViewPartenaires: boolean;
  canViewResidences: boolean;
  canViewSettings: boolean;
  canViewHistoriqueBons: boolean;
  
  // Edit permissions
  canCreateReservation: boolean;
  canEditReservation: boolean;
  canDeleteReservation: boolean;
  canExtendReservation: boolean;
  canRescheduleReservation: boolean;
  canCancelReservation: boolean;
  
  canCreateClient: boolean;
  canEditClient: boolean;
  canDeleteClient: boolean;
  
  canCreateDepense: boolean;
  canEditDepense: boolean;
  canDeleteDepense: boolean;
  
  canCreateEntree: boolean;
  canEditEntree: boolean;
  canDeleteEntree: boolean;
  canUpdatePaymentStatus: boolean;
  
  canCreatePartenaire: boolean;
  canEditPartenaire: boolean;
  canDeletePartenaire: boolean;
  
  canCreateResidence: boolean;
  canEditResidence: boolean;
  canDeleteResidence: boolean;
  
  canCreateLogement: boolean;
  canEditLogement: boolean;
  canDeleteLogement: boolean;
  
  canGeneratePdf: boolean;
  canDeleteFacture: boolean;
  
  // Admin permissions
  canManageUsers: boolean;
  canManageSettings: boolean;
  canViewActivityLogs: boolean;
}

const ADMIN_PERMISSIONS: RolePermissions = {
  canViewDashboard: true,
  canViewReservations: true,
  canViewClients: true,
  canViewFinances: true,
  canViewPartenaires: true,
  canViewResidences: true,
  canViewSettings: true,
  canViewHistoriqueBons: true,
  
  canCreateReservation: true,
  canEditReservation: true,
  canDeleteReservation: true,
  canExtendReservation: true,
  canRescheduleReservation: true,
  canCancelReservation: true,
  
  canCreateClient: true,
  canEditClient: true,
  canDeleteClient: true,
  
  canCreateDepense: true,
  canEditDepense: true,
  canDeleteDepense: true,
  
  canCreateEntree: true,
  canEditEntree: true,
  canDeleteEntree: true,
  canUpdatePaymentStatus: true,
  
  canCreatePartenaire: true,
  canEditPartenaire: true,
  canDeletePartenaire: true,
  
  canCreateResidence: true,
  canEditResidence: true,
  canDeleteResidence: true,
  
  canCreateLogement: true,
  canEditLogement: true,
  canDeleteLogement: true,
  
  canGeneratePdf: true,
  canDeleteFacture: true,
  
  canManageUsers: true,
  canManageSettings: true,
  canViewActivityLogs: true,
};

const GESTIONNAIRE_PERMISSIONS: RolePermissions = {
  canViewDashboard: true,
  canViewReservations: true,
  canViewClients: true,
  canViewFinances: true,
  canViewPartenaires: true,
  canViewResidences: true,
  canViewSettings: false,
  canViewHistoriqueBons: true,
  
  canCreateReservation: true,
  canEditReservation: true,
  canDeleteReservation: false,
  canExtendReservation: true,
  canRescheduleReservation: true,
  canCancelReservation: true,
  
  canCreateClient: true,
  canEditClient: true,
  canDeleteClient: false,
  
  canCreateDepense: true,
  canEditDepense: true,
  canDeleteDepense: false,
  
  canCreateEntree: true,
  canEditEntree: true,
  canDeleteEntree: false,
  canUpdatePaymentStatus: true,
  
  canCreatePartenaire: false,
  canEditPartenaire: false,
  canDeletePartenaire: false,
  
  canCreateResidence: false,
  canEditResidence: false,
  canDeleteResidence: false,
  
  canCreateLogement: false,
  canEditLogement: false,
  canDeleteLogement: false,
  
  canGeneratePdf: true,
  canDeleteFacture: false,
  
  canManageUsers: false,
  canManageSettings: false,
  canViewActivityLogs: false,
};

const CONSULTATION_PERMISSIONS: RolePermissions = {
  canViewDashboard: true,
  canViewReservations: true,
  canViewClients: true,
  canViewFinances: true,
  canViewPartenaires: true,
  canViewResidences: true,
  canViewSettings: false,
  canViewHistoriqueBons: true,
  
  canCreateReservation: false,
  canEditReservation: false,
  canDeleteReservation: false,
  canExtendReservation: false,
  canRescheduleReservation: false,
  canCancelReservation: false,
  
  canCreateClient: false,
  canEditClient: false,
  canDeleteClient: false,
  
  canCreateDepense: false,
  canEditDepense: false,
  canDeleteDepense: false,
  
  canCreateEntree: false,
  canEditEntree: false,
  canDeleteEntree: false,
  canUpdatePaymentStatus: false,
  
  canCreatePartenaire: false,
  canEditPartenaire: false,
  canDeletePartenaire: false,
  
  canCreateResidence: false,
  canEditResidence: false,
  canDeleteResidence: false,
  
  canCreateLogement: false,
  canEditLogement: false,
  canDeleteLogement: false,
  
  canGeneratePdf: true,
  canDeleteFacture: false,
  
  canManageUsers: false,
  canManageSettings: false,
  canViewActivityLogs: false,
};

function getPermissionsForRole(role: AppRole | null): RolePermissions {
  switch (role) {
    case 'admin':
      return ADMIN_PERMISSIONS;
    case 'gestionnaire':
      return GESTIONNAIRE_PERMISSIONS;
    case 'consultation':
      return CONSULTATION_PERMISSIONS;
    default:
      return CONSULTATION_PERMISSIONS;
  }
}

export function useRolePermissions() {
  const { userRole } = useAuth();
  const { data: fetchedRole, isLoading } = useCurrentUserRole();
  
  // Use context role first, fallback to fetched role
  const role = userRole || fetchedRole;
  const permissions = getPermissionsForRole(role);
  
  return {
    role,
    permissions,
    isLoading: isLoading && !userRole,
  };
}
