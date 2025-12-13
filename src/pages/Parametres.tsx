import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Settings2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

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
  const [categories, setCategories] = useState(categoriesDepenses);
  const [canaux, setCanaux] = useState(canauxAcquisition);
  const [newCategory, setNewCategory] = useState("");
  const [newCanal, setNewCanal] = useState("");
  const [tauxCommission, setTauxCommission] = useState("15");
  const [entrepriseNom, setEntrepriseNom] = useState("GestLoc SAS");
  const [entrepriseAdresse, setEntrepriseAdresse] = useState("123 Avenue des Champs-Élysées, 75008 Paris");
  const [entrepriseSiret, setEntrepriseSiret] = useState("123 456 789 00012");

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

  const handleSaveEntreprise = () => {
    toast({
      title: "Informations sauvegardées",
      description: "Les informations de l'entreprise ont été mises à jour.",
    });
  };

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
              Vos coordonnées professionnelles.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="entrepriseNom">Nom de l'entreprise</Label>
              <Input
                id="entrepriseNom"
                value={entrepriseNom}
                onChange={(e) => setEntrepriseNom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrepriseAdresse">Adresse</Label>
              <Input
                id="entrepriseAdresse"
                value={entrepriseAdresse}
                onChange={(e) => setEntrepriseAdresse(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrepriseSiret">SIRET</Label>
              <Input
                id="entrepriseSiret"
                value={entrepriseSiret}
                onChange={(e) => setEntrepriseSiret(e.target.value)}
              />
            </div>
            <Button onClick={handleSaveEntreprise}>
              Sauvegarder
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
