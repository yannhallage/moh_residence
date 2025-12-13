import { useState, useEffect } from "react";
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
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";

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
  
  const [categories, setCategories] = useState(categoriesDepenses);
  const [canaux, setCanaux] = useState(canauxAcquisition);
  const [newCategory, setNewCategory] = useState("");
  const [newCanal, setNewCanal] = useState("");
  const [tauxCommission, setTauxCommission] = useState("15");
  const [entrepriseNom, setEntrepriseNom] = useState("");
  const [entrepriseAdresse, setEntrepriseAdresse] = useState("");
  const [entrepriseSiret, setEntrepriseSiret] = useState("");
  const [conditionsGenerales, setConditionsGenerales] = useState("");

  // Load profile data
  useEffect(() => {
    if (profile) {
      setEntrepriseNom(profile.company_name || "");
      setEntrepriseAdresse(profile.company_address || "");
      setEntrepriseSiret(profile.company_siret || "");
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
        <Card>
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
                placeholder="Ex: 123 Avenue des Champs-Élysées, 75008 Paris"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrepriseSiret">SIRET</Label>
              <Input
                id="entrepriseSiret"
                value={entrepriseSiret}
                onChange={(e) => setEntrepriseSiret(e.target.value)}
                placeholder="Ex: 123 456 789 00012"
              />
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
