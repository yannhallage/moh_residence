import { useState, useEffect, useRef } from "react";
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
  Trash2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useProfile, useUpdateProfile, useUploadLogo, useDeleteLogo } from "@/hooks/useProfile";

// Mock data
const categoriesDepenses = [
  "Ménage",
  "Réparation",
  "Électricité",
  "Eau",
  "Internet",
  "Assurance",
  "Taxes",
  "Fournitures"
];

const canauxAcquisition = [
  "Site direct",
  "Booking.com",
  "Airbnb",
  "Agence Locale",
  "Recommandation",
  "Réseaux sociaux"
];

export default function Parametres() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadLogo = useUploadLogo();
  const deleteLogo = useDeleteLogo();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [categories, setCategories] = useState(categoriesDepenses);
  const [canaux, setCanaux] = useState(canauxAcquisition);
  const [newCategory, setNewCategory] = useState("");
  const [newCanal, setNewCanal] = useState("");
  const [tauxCommission, setTauxCommission] = useState("15");
  const [entrepriseNom, setEntrepriseNom] = useState("");
  const [entrepriseAdresse, setEntrepriseAdresse] = useState("");
  const [entrepriseSiret, setEntrepriseSiret] = useState("");
  const [entrepriseEmail, setEntrepriseEmail] = useState("");
  const [entreprisePhone, setEntreprisePhone] = useState("");
  const [conditionsGenerales, setConditionsGenerales] = useState("");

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

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory("");
      toast({
        title: "Catégorie ajoutée",
        description: `"${newCategory.trim()}" a été ajoutée aux catégories de dépenses.`,
      });
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories(categories.filter(c => c !== cat));
    toast({
      title: "Catégorie supprimée",
      description: `"${cat}" a été retirée des catégories.`,
    });
  };

  const handleAddCanal = () => {
    if (newCanal.trim() && !canaux.includes(newCanal.trim())) {
      setCanaux([...canaux, newCanal.trim()]);
      setNewCanal("");
      toast({
        title: "Canal ajouté",
        description: `"${newCanal.trim()}" a été ajouté aux canaux d'acquisition.`,
      });
    }
  };

  const handleRemoveCanal = (canal: string) => {
    setCanaux(canaux.filter(c => c !== canal));
    toast({
      title: "Canal supprimé",
      description: `"${canal}" a été retiré des canaux.`,
    });
  };

  const handleSaveEntreprise = async () => {
    try {
      await updateProfile.mutateAsync({
        company_name: entrepriseNom,
        company_address: entrepriseAdresse,
        company_siret: entrepriseSiret,
        company_email: entrepriseEmail,
        company_phone: entreprisePhone,
      });
      toast({
        title: "Informations sauvegardées",
        description: "Les informations de l'entreprise ont été mises à jour.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de sauvegarder les informations.",
      });
    }
  };

  const handleSaveConditions = async () => {
    try {
      await updateProfile.mutateAsync({
        conditions_generales: conditionsGenerales,
      });
      toast({
        title: "Conditions générales sauvegardées",
        description: "Les conditions générales ont été mises à jour.",
      });
    } catch (error) {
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
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Badge key={cat} variant="secondary" className="gap-1.5 py-1.5 px-3">
                  {cat}
                  <button 
                    onClick={() => handleRemoveCategory(cat)}
                    className="ml-1 hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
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
            <div className="flex flex-wrap gap-2">
              {canaux.map(canal => (
                <Badge key={canal} variant="secondary" className="gap-1.5 py-1.5 px-3">
                  {canal}
                  <button 
                    onClick={() => handleRemoveCanal(canal)}
                    className="ml-1 hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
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
