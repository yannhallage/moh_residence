import { useState, useEffect, useRef } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  X,
  Building2,
  Percent,
  FolderOpen,
  Radio,
  FileText,
  Loader2,
  Image as ImageIcon,
  Upload,
  Trash2,
  UserCog
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useProfile, useUpdateProfile, useUploadLogo, useDeleteLogo } from "@/hooks/useProfile";
import { useParametres, useUpdateParametres } from "@/hooks/useParametres";
import { 
  useCategoriesDepenses, 
  useCreateCategorieDepense, 
  useDeleteCategorieDepense,
  useCanauxAcquisition,
  useCreateCanalAcquisition,
  useDeleteCanalAcquisition
} from "@/hooks/useFinances";
import { UserManagement } from "@/components/settings/UserManagement";
import { ActivityLog } from "@/components/settings/ActivityLog";
import { ROLE_LABELS, ROLE_DESCRIPTIONS } from "@/hooks/useUserManagement";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

// Validation schema for company information
const entrepriseSchema = z.object({
  company_name: z.string().max(255, "Nom trop long (max 255 caractères)").optional().or(z.literal('')),
  company_address: z.string().max(500, "Adresse trop longue (max 500 caractères)").optional().or(z.literal('')),
  company_siret: z.string().max(50, "RCCM trop long (max 50 caractères)").optional().or(z.literal('')),
  company_email: z.string().email("Email invalide").max(255, "Email trop long").optional().or(z.literal('')),
  company_phone: z.string().max(20, "Téléphone trop long (max 20 caractères)").optional().or(z.literal(''))
});

const conditionsSchema = z.object({
  conditions_generales: z.string().max(10000, "Conditions trop longues (max 10000 caractères)").optional().or(z.literal(''))
});

export default function Parametres() {
  const { data: profile, isLoading: isLoadingProfile } = useProfile();
  const { data: categoriesData, isLoading: isLoadingCategories } = useCategoriesDepenses();
  const { data: canauxData, isLoading: isLoadingCanaux } = useCanauxAcquisition();
  const { data: parametres, isLoading: isLoadingParametres } = useParametres();
  const { permissions } = useRolePermissions();
  
  const updateProfile = useUpdateProfile();
  const updateParametres = useUpdateParametres();
  const uploadLogo = useUploadLogo();
  const deleteLogo = useDeleteLogo();
  const createCategorie = useCreateCategorieDepense();
  const deleteCategorie = useDeleteCategorieDepense();
  const createCanal = useCreateCanalAcquisition();
  const deleteCanal = useDeleteCanalAcquisition();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newCategory, setNewCategory] = useState("");
  const [newCanal, setNewCanal] = useState("");
  const [tauxCommission, setTauxCommission] = useState("15");
  const [entrepriseNom, setEntrepriseNom] = useState("");
  const [entrepriseAdresse, setEntrepriseAdresse] = useState("");
  const [entrepriseSiret, setEntrepriseSiret] = useState("");
  const [entrepriseEmail, setEntrepriseEmail] = useState("");
  const [entreprisePhone, setEntreprisePhone] = useState("");
  const [conditionsGenerales, setConditionsGenerales] = useState("");
  const [defaultRole, setDefaultRole] = useState<AppRole>("admin");

  // Load profile data
  useEffect(() => {
    if (profile) {
      setEntrepriseNom(profile.company_name || "");
      setEntrepriseAdresse(profile.company_address || "");
      setEntrepriseSiret(profile.company_siret || "");
      setEntrepriseEmail(profile.company_email || "");
      setEntreprisePhone(profile.company_phone || "");
      setConditionsGenerales(profile.conditions_generales || "");
    }
  }, [profile]);

  // Load parametres data
  useEffect(() => {
    if (parametres) {
      setDefaultRole(parametres.default_role || "admin");
    }
  }, [parametres]);

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    
    // Check if category already exists
    if (categoriesData?.some(c => c.nom.toLowerCase() === newCategory.trim().toLowerCase())) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Cette catégorie existe déjà.",
      });
      return;
    }
    
    try {
      await createCategorie.mutateAsync(newCategory.trim());
      setNewCategory("");
      toast({
        title: "Catégorie ajoutée",
        description: `"${newCategory.trim()}" a été ajoutée aux catégories de dépenses.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible d'ajouter la catégorie.",
      });
    }
  };

  const handleRemoveCategory = async (id: string, nom: string) => {
    try {
      await deleteCategorie.mutateAsync(id);
      toast({
        title: "Catégorie supprimée",
        description: `"${nom}" a été retirée des catégories.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer la catégorie.",
      });
    }
  };

  const handleAddCanal = async () => {
    if (!newCanal.trim()) return;
    
    // Check if canal already exists
    if (canauxData?.some(c => c.nom.toLowerCase() === newCanal.trim().toLowerCase())) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Ce canal existe déjà.",
      });
      return;
    }
    
    try {
      await createCanal.mutateAsync(newCanal.trim());
      setNewCanal("");
      toast({
        title: "Canal ajouté",
        description: `"${newCanal.trim()}" a été ajouté aux canaux d'acquisition.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible d'ajouter le canal.",
      });
    }
  };

  const handleRemoveCanal = async (id: string, nom: string) => {
    try {
      await deleteCanal.mutateAsync(id);
      toast({
        title: "Canal supprimé",
        description: `"${nom}" a été retiré des canaux.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer le canal.",
      });
    }
  };

  const handleSaveEntreprise = async () => {
    try {
      // Validate form data
      const data = {
        company_name: entrepriseNom,
        company_address: entrepriseAdresse,
        company_siret: entrepriseSiret,
        company_email: entrepriseEmail,
        company_phone: entreprisePhone,
      };
      entrepriseSchema.parse(data);
      
      await updateProfile.mutateAsync(data);
      toast({
        title: "Informations sauvegardées",
        description: "Les informations de l'entreprise ont été mises à jour.",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          variant: "destructive",
          title: "Erreur de validation",
          description: error.errors[0].message,
        });
        return;
      }
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de sauvegarder les informations.",
      });
    }
  };

  const handleSaveConditions = async () => {
    try {
      // Validate conditions
      conditionsSchema.parse({ conditions_generales: conditionsGenerales });
      
      await updateProfile.mutateAsync({
        conditions_generales: conditionsGenerales,
      });
      toast({
        title: "Conditions générales sauvegardées",
        description: "Les conditions générales ont été mises à jour.",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          variant: "destructive",
          title: "Erreur de validation",
          description: error.errors[0].message,
        });
        return;
      }
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de sauvegarder les conditions générales.",
      });
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner un fichier image.",
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "L'image ne doit pas dépasser 2 Mo.",
      });
      return;
    }

    try {
      await uploadLogo.mutateAsync(file);
      toast({
        title: "Logo téléchargé",
        description: "Le logo de l'entreprise a été mis à jour.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de télécharger le logo.",
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDeleteLogo = async () => {
    try {
      await deleteLogo.mutateAsync();
      toast({
        title: "Logo supprimé",
        description: "Le logo de l'entreprise a été supprimé.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer le logo.",
      });
    }
  };

  const handleSaveDefaultRole = async (newRole: AppRole) => {
    try {
      await updateParametres.mutateAsync({ default_role: newRole });
      setDefaultRole(newRole);
      toast({
        title: "Rôle par défaut mis à jour",
        description: `Les nouveaux utilisateurs auront désormais le rôle "${ROLE_LABELS[newRole]}".`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de mettre à jour le rôle par défaut.",
      });
    }
  };

  const isLoading = isLoadingProfile || isLoadingCategories || isLoadingCanaux || isLoadingParametres;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Paramètres" 
        description="Configurez votre application"
      />

      {/* User Management Section */}
      <UserManagement />

      {/* Activity Log Section */}
      <ActivityLog />

      {/* Default Role Setting */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Rôle par défaut des nouveaux utilisateurs</CardTitle>
          </div>
          <CardDescription>
            Définissez le rôle attribué automatiquement aux nouveaux utilisateurs lors de leur inscription.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label>Rôle par défaut</Label>
              <Select
                value={defaultRole}
                onValueChange={(value) => handleSaveDefaultRole(value as AppRole)}
                disabled={updateParametres.isPending}
              >
                <SelectTrigger className="w-full sm:w-[280px]">
                  <SelectValue placeholder="Sélectionner un rôle" />
                </SelectTrigger>
                <SelectContent>
                  {(["admin", "gestionnaire", "consultation"] as AppRole[]).map((role) => (
                    <SelectItem key={role} value={role}>
                      <div className="flex flex-col">
                        <span className="font-medium">{ROLE_LABELS[role]}</span>
                        <span className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Rôle actuel : <Badge variant="secondary">{ROLE_LABELS[defaultRole]}</Badge>
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Logo entreprise */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Logo de l'entreprise</CardTitle>
            </div>
            <CardDescription>
              Le logo apparaîtra sur les bons de réservation générés.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile?.logo_url ? (
              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24 rounded-lg border border-border overflow-hidden bg-muted">
                  <img 
                    src={profile.logo_url} 
                    alt="Logo entreprise" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadLogo.isPending}
                  >
                    {uploadLogo.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    Changer
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeleteLogo}
                    disabled={deleteLogo.isPending}
                    className="text-destructive hover:text-destructive"
                  >
                    {deleteLogo.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    Supprimer
                  </Button>
                </div>
              </div>
            ) : (
              <div 
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadLogo.isPending ? (
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Cliquez pour télécharger un logo</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG (max 2 Mo)</p>
                  </>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </CardContent>
        </Card>

        {/* Catégories de dépenses */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Catégories de dépenses</CardTitle>
            </div>
            <CardDescription>
              Gérez les catégories disponibles pour les dépenses.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {permissions.canManageSettings && (
              <div className="flex gap-2">
                <Input
                  placeholder="Nouvelle catégorie..."
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
                />
                <Button onClick={handleAddCategory} size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {categoriesData && categoriesData.length > 0 ? (
                categoriesData.map(cat => (
                  <Badge key={cat.id} variant="secondary" className="gap-1.5 py-1.5 px-3">
                    {cat.nom}
                    {permissions.canManageSettings && (
                      <button 
                        onClick={() => handleRemoveCategory(cat.id, cat.nom)}
                        className="ml-1 hover:text-destructive transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Aucune catégorie configurée</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Canaux d'acquisition */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Canaux d'acquisition</CardTitle>
            </div>
            <CardDescription>
              Définissez comment vos clients vous découvrent.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {permissions.canManageSettings && (
              <div className="flex gap-2">
                <Input
                  placeholder="Nouveau canal..."
                  value={newCanal}
                  onChange={(e) => setNewCanal(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCanal()}
                />
                <Button onClick={handleAddCanal} size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {canauxData && canauxData.length > 0 ? (
                canauxData.map(canal => (
                  <Badge key={canal.id} variant="secondary" className="gap-1.5 py-1.5 px-3">
                    {canal.nom}
                    {permissions.canManageSettings && (
                      <button 
                        onClick={() => handleRemoveCanal(canal.id, canal.nom)}
                        className="ml-1 hover:text-destructive transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Aucun canal configuré</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Taux de commission par défaut */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Percent className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Commission par défaut</CardTitle>
            </div>
            <CardDescription>
              Taux de commission appliqué par défaut aux nouveaux partenaires.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Input
                type="number"
                value={tauxCommission}
                onChange={(e) => setTauxCommission(e.target.value)}
                className="w-24"
              />
              <span className="text-muted-foreground">%</span>
            </div>
            <Button 
              variant="outline" 
              onClick={() => toast({ title: "Taux sauvegardé", description: `Le taux par défaut est maintenant de ${tauxCommission}%.` })}
            >
              Sauvegarder
            </Button>
          </CardContent>
        </Card>

        {/* Informations entreprise */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Informations de l'entreprise</CardTitle>
            </div>
            <CardDescription>
              Vos coordonnées professionnelles (apparaissent sur les bons de réservation).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="entrepriseNom">Nom de l'entreprise</Label>
                <Input
                  id="entrepriseNom"
                  value={entrepriseNom}
                  onChange={(e) => setEntrepriseNom(e.target.value)}
                  placeholder="Ex: GestLoc SAS"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entrepriseAdresse">Adresse</Label>
                <Input
                  id="entrepriseAdresse"
                  value={entrepriseAdresse}
                  onChange={(e) => setEntrepriseAdresse(e.target.value)}
                  placeholder="Ex: 123 Avenue des Champs-Élysées"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entrepriseSiret">RCCM</Label>
                <Input
                  id="entrepriseSiret"
                  value={entrepriseSiret}
                  onChange={(e) => setEntrepriseSiret(e.target.value)}
                  placeholder="Ex: CI-ABJ-2024-B-12345"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entrepriseEmail">E-mail</Label>
                <Input
                  id="entrepriseEmail"
                  type="email"
                  value={entrepriseEmail}
                  onChange={(e) => setEntrepriseEmail(e.target.value)}
                  placeholder="Ex: contact@gestloc.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entreprisePhone">Contact téléphonique</Label>
                <Input
                  id="entreprisePhone"
                  type="tel"
                  value={entreprisePhone}
                  onChange={(e) => setEntreprisePhone(e.target.value)}
                  placeholder="Ex: +225 00 00 00 00"
                />
              </div>
            </div>
            <Button onClick={handleSaveEntreprise} disabled={updateProfile.isPending}>
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Sauvegarder
            </Button>
          </CardContent>
        </Card>

        {/* Conditions générales */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Conditions générales</CardTitle>
            </div>
            <CardDescription>
              Rédigez les conditions générales qui apparaîtront sur les bons de réservation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={conditionsGenerales}
              onChange={(e) => setConditionsGenerales(e.target.value)}
              placeholder="Saisissez vos conditions générales de réservation ici...

Exemple:
- Le paiement doit être effectué à l'arrivée.
- Toute annulation doit être signalée 48h à l'avance.
- Le logement doit être rendu dans l'état où il a été trouvé.
- Les animaux ne sont pas acceptés sauf accord préalable."
              rows={8}
              className="resize-none"
            />
            <Button onClick={handleSaveConditions} disabled={updateProfile.isPending}>
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Sauvegarder les conditions
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
