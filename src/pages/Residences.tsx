import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { 
  Plus, 
  Building2, 
  Home, 
  Search, 
  Edit, 
  Trash2,
  MapPin
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock data
const residences = [
  { id: "1", nom: "Résidence Lumière", adresse: "12 Rue du Soleil, 75001 Paris", logements: 8, description: "Résidence moderne au cœur de Paris" },
  { id: "2", nom: "Résidence Horizon", adresse: "45 Avenue de la Mer, 06000 Nice", logements: 12, description: "Vue imprenable sur la Méditerranée" },
  { id: "3", nom: "Résidence Jardin", adresse: "8 Allée des Fleurs, 33000 Bordeaux", logements: 6, description: "Résidence calme avec jardin privatif" },
];

const logements = [
  { id: "1", code: "LUM-A1", residence: "Résidence Lumière", prix: 85, statut: "Disponible" },
  { id: "2", code: "LUM-A2", residence: "Résidence Lumière", prix: 95, statut: "Occupé" },
  { id: "3", code: "LUM-B1", residence: "Résidence Lumière", prix: 120, statut: "Maintenance" },
  { id: "4", code: "HOR-C1", residence: "Résidence Horizon", prix: 150, statut: "Disponible" },
  { id: "5", code: "HOR-C2", residence: "Résidence Horizon", prix: 150, statut: "Occupé" },
  { id: "6", code: "JAR-D1", residence: "Résidence Jardin", prix: 75, statut: "Disponible" },
];

const getStatusVariant = (status: string) => {
  switch (status) {
    case "Disponible": return "success";
    case "Occupé": return "info";
    case "Maintenance": return "warning";
    default: return "default";
  }
};

export default function Residences() {
  const [searchResidence, setSearchResidence] = useState("");
  const [searchLogement, setSearchLogement] = useState("");
  const [openResidenceDialog, setOpenResidenceDialog] = useState(false);
  const [openLogementDialog, setOpenLogementDialog] = useState(false);

  const filteredResidences = residences.filter(r => 
    r.nom.toLowerCase().includes(searchResidence.toLowerCase()) ||
    r.adresse.toLowerCase().includes(searchResidence.toLowerCase())
  );

  const filteredLogements = logements.filter(l => 
    l.code.toLowerCase().includes(searchLogement.toLowerCase()) ||
    l.residence.toLowerCase().includes(searchLogement.toLowerCase())
  );

  const handleAddResidence = () => {
    toast({
      title: "Résidence ajoutée",
      description: "La nouvelle résidence a été créée avec succès.",
    });
    setOpenResidenceDialog(false);
  };

  const handleAddLogement = () => {
    toast({
      title: "Logement ajouté",
      description: "Le nouveau logement a été créé avec succès.",
    });
    setOpenLogementDialog(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Résidences & Logements" 
        description="Gérez vos biens immobiliers"
      />

      <Tabs defaultValue="residences" className="space-y-6">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="residences" className="gap-2">
            <Building2 className="h-4 w-4" />
            Résidences
          </TabsTrigger>
          <TabsTrigger value="logements" className="gap-2">
            <Home className="h-4 w-4" />
            Logements
          </TabsTrigger>
        </TabsList>

        <TabsContent value="residences" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une résidence..."
                value={searchResidence}
                onChange={(e) => setSearchResidence(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={openResidenceDialog} onOpenChange={setOpenResidenceDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une résidence
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouvelle résidence</DialogTitle>
                  <DialogDescription>
                    Ajoutez une nouvelle résidence à votre portefeuille.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="nom">Nom de la résidence</Label>
                    <Input id="nom" placeholder="Ex: Résidence Soleil" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adresse">Adresse</Label>
                    <Input id="adresse" placeholder="Adresse complète" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" placeholder="Description de la résidence..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenResidenceDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddResidence}>
                    Créer la résidence
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResidences.map((residence) => (
              <div key={residence.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-1">{residence.nom}</h3>
                <div className="flex items-center text-sm text-muted-foreground mb-2">
                  <MapPin className="h-3.5 w-3.5 mr-1 flex-shrink-0" />
                  <span className="truncate">{residence.adresse}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{residence.description}</p>
                <div className="pt-3 border-t border-border">
                  <span className="text-sm font-medium text-accent">{residence.logements} logements</span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="logements" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un logement..."
                value={searchLogement}
                onChange={(e) => setSearchLogement(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Résidence" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les résidences</SelectItem>
                {residences.map(r => (
                  <SelectItem key={r.id} value={r.id}>{r.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Dialog open={openLogementDialog} onOpenChange={setOpenLogementDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un logement
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouveau logement</DialogTitle>
                  <DialogDescription>
                    Ajoutez un nouveau logement à une résidence.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Code du logement</Label>
                    <Input id="code" placeholder="Ex: A1, B2..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Résidence associée</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une résidence" />
                      </SelectTrigger>
                      <SelectContent>
                        {residences.map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prix">Prix par nuit (€)</Label>
                    <Input id="prix" type="number" placeholder="100" />
                  </div>
                  <div className="space-y-2">
                    <Label>Statut</Label>
                    <Select defaultValue="Disponible">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Disponible">Disponible</SelectItem>
                        <SelectItem value="Occupé">Occupé</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenLogementDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddLogement}>
                    Créer le logement
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <DataTable
            columns={[
              { key: "code", header: "Code" },
              { key: "residence", header: "Résidence" },
              { 
                key: "prix", 
                header: "Prix/nuit",
                render: (item) => <span className="font-medium">{item.prix} €</span>
              },
              { 
                key: "statut", 
                header: "Statut",
                render: (item) => (
                  <StatusBadge variant={getStatusVariant(item.statut)}>
                    {item.statut}
                  </StatusBadge>
                )
              },
              {
                key: "actions",
                header: "",
                className: "text-right",
                render: () => (
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )
              },
            ]}
            data={filteredLogements}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
