export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_name: string | null
          entity_type: string
          id: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_name?: string | null
          entity_type: string
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_name?: string | null
          entity_type?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      canaux_acquisition: {
        Row: {
          created_at: string
          id: string
          nom: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          nom: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nom?: string
          user_id?: string | null
        }
        Relationships: []
      }
      categories_depenses: {
        Row: {
          created_at: string
          id: string
          nom: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          nom: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nom?: string
          user_id?: string | null
        }
        Relationships: []
      }
      clients: {
        Row: {
          canal_acquisition: string | null
          created_at: string
          email: string | null
          id: string
          nom: string
          notes: string | null
          telephone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          canal_acquisition?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nom: string
          notes?: string | null
          telephone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          canal_acquisition?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nom?: string
          notes?: string | null
          telephone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      depenses: {
        Row: {
          categorie: string
          commentaire: string | null
          created_at: string
          date: string
          id: string
          montant: number
          reservation_id: string | null
          residence_id: string | null
          type_depense: string
          user_id: string | null
        }
        Insert: {
          categorie: string
          commentaire?: string | null
          created_at?: string
          date?: string
          id?: string
          montant?: number
          reservation_id?: string | null
          residence_id?: string | null
          type_depense?: string
          user_id?: string | null
        }
        Update: {
          categorie?: string
          commentaire?: string | null
          created_at?: string
          date?: string
          id?: string
          montant?: number
          reservation_id?: string | null
          residence_id?: string | null
          type_depense?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "depenses_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "depenses_residence_id_fkey"
            columns: ["residence_id"]
            isOneToOne: false
            referencedRelation: "residences"
            referencedColumns: ["id"]
          },
        ]
      }
      entrees: {
        Row: {
          commentaire: string | null
          created_at: string
          date: string
          id: string
          mode_paiement: string | null
          montant: number
          reservation_id: string | null
          statut_paiement: string
          user_id: string | null
        }
        Insert: {
          commentaire?: string | null
          created_at?: string
          date?: string
          id?: string
          mode_paiement?: string | null
          montant?: number
          reservation_id?: string | null
          statut_paiement?: string
          user_id?: string | null
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          date?: string
          id?: string
          mode_paiement?: string | null
          montant?: number
          reservation_id?: string | null
          statut_paiement?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entrees_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      factures: {
        Row: {
          created_at: string
          date_emission: string
          id: string
          numero_facture: number
          reservation_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          date_emission?: string
          id?: string
          numero_facture?: number
          reservation_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          date_emission?: string
          id?: string
          numero_facture?: number
          reservation_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "factures_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      logements: {
        Row: {
          created_at: string
          id: string
          nom: string
          prix_nuit: number
          residence_id: string
          statut: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          nom: string
          prix_nuit?: number
          residence_id: string
          statut?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nom?: string
          prix_nuit?: number
          residence_id?: string
          statut?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logements_residence_id_fkey"
            columns: ["residence_id"]
            isOneToOne: false
            referencedRelation: "residences"
            referencedColumns: ["id"]
          },
        ]
      }
      parametres: {
        Row: {
          created_at: string
          default_role: Database["public"]["Enums"]["app_role"]
          id: string
          taux_commission_defaut: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          default_role?: Database["public"]["Enums"]["app_role"]
          id?: string
          taux_commission_defaut?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          default_role?: Database["public"]["Enums"]["app_role"]
          id?: string
          taux_commission_defaut?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      partenaire_commission_paiements: {
        Row: {
          commentaire: string | null
          created_at: string
          id: string
          montant: number
          partenaire_id: string
          user_id: string | null
        }
        Insert: {
          commentaire?: string | null
          created_at?: string
          id?: string
          montant: number
          partenaire_id: string
          user_id?: string | null
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          id?: string
          montant?: number
          partenaire_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      partenaires: {
        Row: {
          commission_payee: number
          commission_restant: number
          contact: string | null
          created_at: string
          id: string
          nom: string
          taux_commission: number
          type_commission: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          commission_payee?: number
          commission_restant?: number
          contact?: string | null
          created_at?: string
          id?: string
          nom: string
          taux_commission?: number
          type_commission?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          commission_payee?: number
          commission_restant?: number
          contact?: string | null
          created_at?: string
          id?: string
          nom?: string
          taux_commission?: number
          type_commission?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company_address: string | null
          company_email: string | null
          company_name: string | null
          company_phone: string | null
          company_siret: string | null
          conditions_generales: string | null
          created_at: string
          full_name: string | null
          id: string
          logo_url: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_address?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_siret?: string | null
          conditions_generales?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          logo_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_address?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_siret?: string | null
          conditions_generales?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          logo_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reservations: {
        Row: {
          client_id: string | null
          created_at: string
          date_entree: string
          date_entree_initiale: string | null
          date_sortie: string
          date_sortie_initiale: string | null
          id: string
          logement_id: string | null
          montant_avance: number
          montant_total: number
          montant_total_initial: number | null
          partenaire_id: string | null
          prix_journalier: number
          statut: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          date_entree: string
          date_entree_initiale?: string | null
          date_sortie: string
          date_sortie_initiale?: string | null
          id?: string
          logement_id?: string | null
          montant_avance?: number
          montant_total?: number
          montant_total_initial?: number | null
          partenaire_id?: string | null
          prix_journalier?: number
          statut?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          date_entree?: string
          date_entree_initiale?: string | null
          date_sortie?: string
          date_sortie_initiale?: string | null
          id?: string
          logement_id?: string | null
          montant_avance?: number
          montant_total?: number
          montant_total_initial?: number | null
          partenaire_id?: string | null
          prix_journalier?: number
          statut?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_logement_id_fkey"
            columns: ["logement_id"]
            isOneToOne: false
            referencedRelation: "logements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_partenaire_id_fkey"
            columns: ["partenaire_id"]
            isOneToOne: false
            referencedRelation: "partenaires"
            referencedColumns: ["id"]
          },
        ]
      }
      residences: {
        Row: {
          adresse: string
          created_at: string
          description: string | null
          id: string
          nom: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          adresse: string
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          adresse?: string
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_residence_access: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          residence_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          residence_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          residence_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_user_data: {
        Args: { _data_owner_id: string }
        Returns: boolean
      }
      enregistrer_paiement_commission_partenaire: {
        Args: {
          p_commentaire?: string | null
          p_montant: number
          p_partenaire_id: string
        }
        Returns: string
      }
      get_organization_owner: { Args: { _user_id: string }; Returns: string }
      get_residence_owner: { Args: { residence_uuid: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_residence_access: {
        Args: { _residence_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      same_organization: {
        Args: { _other_user_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "gestionnaire" | "consultation"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "gestionnaire", "consultation"],
    },
  },
} as const
