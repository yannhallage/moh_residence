import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { KpiCard } from "@/components/ui/kpi-card";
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
  Search, 
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  Calculator
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock data
const entrees = [
  { id: "1", reservation: "Marie Dupont - LUM-A1", date: "15/01/2025", montant: 595, mode: "Carte bancaire", commentaire: "Paiement complet" },
  { id: "2", reservation: "Jean Martin - HOR-C1", date: "18/01/2025", montant: 1050, mode: "Virement", commentaire: "" },
  { id: "3", reservation: "Sophie Bernard - LUM-B1", date: "20/01/2025", montant: 840, mode: "Carte bancaire", commentaire: "Acompte 50%" },
  { id: "4", reservation: "Claire Leroy - HOR-C2", date: "25/01/2025", montant: 1050, mode: "Espèces", commentaire: "" },
  { id: "5", reservation: "Lucas Petit - LUM-A2", date: "28/01/2025", montant: 665, mode: "Carte bancaire", commentaire: "" },
];

const depenses = [
  { id: "1", type: "Liée à un séjour", categorie: "Ménage", montant: 80, date: "22/01/2025", residence: "Résidence Lumière", commentaire: "Nettoyage fin de séjour" },
  { id: "2", type: "Non liée", categorie: "Électricité", montant: 450, date: "15/01/2025", residence: "Résidence Lumière", commentaire: "Facture mensuelle" },
  { id: "3", type: "Liée à un séjour", categorie: "Réparation", montant: 120, date: "18/01/2025", residence: "Résidence Horizon", commentaire: "Plomberie salle de bain" },
  { id: "4", type: "Non liée", categorie: "Assurance", montant: 280, date: "01/01/2025", residence: "Toutes", commentaire: "Prime trimestrielle" },
  { id: "5", type: "Liée à un séjour", categorie: "Ménage", montant: 90, date: "25/01/2025", residence: "Résidence Horizon", commentaire: "" },
];

const categories = [
  "Ménage",
  "Réparation",
  "Électricité",
  "Eau",
  "Internet",
  "Assurance",
  "Taxes",
  "Fournitures",
  "Autre"
];

const modesPayment = [
  "Carte bancaire",
  "Virement",
  "Espèces",
  "Chèque",
  "PayPal"
];

export default function Finances() {
  const [searchEntree, setSearchEntree] = useState("");
  const [searchDepense, setSearchDepense] = useState("");
  const [openEntreeDialog, setOpenEntreeDialog] = useState(false);
  const [openDepenseDialog, setOpenDepenseDialog] = useState(false);

  const totalEntrees = entrees.reduce((sum, e) => sum + e.montant, 0);
  const totalDepenses = depenses.reduce((sum, d) => sum + d.montant, 0);
  const resultatNet = totalEntrees - totalDepenses;

  const filteredEntrees = entrees.filter(e => 
    e.reservation.toLowerCase().includes(searchEntree.toLowerCase())
  );

  const filteredDepenses = depenses.filter(d => 
    d.categorie.toLowerCase().includes(searchDepense.toLowerCase()) ||
    d.residence.toLowerCase().includes(searchDepense.toLowerCase())
  );

  const handleAddEntree = () => {
    toast({
      title: "Entrée enregistrée",
      description: "Le paiement a été ajouté avec succès.",
    });
    setOpenEntreeDialog(false);
  };

  const handleAddDepense = () => {
    toast({
      title: "Dépense enregistrée",
      description: "La dépense a été ajoutée avec succès.",
    });
    setOpenDepenseDialog(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Finances" 
        description="Suivez vos entrées et dépenses"
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          title="Total des entrées"
          value={`${totalEntrees.toLocaleString()} €`}
          icon={ArrowUpCircle}
          trend={{ value: 15, isPositive: true }}
        />
        <KpiCard
          title="Total des dépenses"
          value={`${totalDepenses.toLocaleString()} €`}
          icon={ArrowDownCircle}
        />
        <KpiCard
          title="Résultat net"
          value={`${resultatNet.toLocaleString()} €`}
          icon={Calculator}
          trend={{ value: 22, isPositive: true }}
        />
      </div>

      <Tabs defaultValue="entrees" className="space-y-6">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="entrees" className="gap-2">
            <ArrowUpCircle className="h-4 w-4" />
            Entrées d'argent
          </TabsTrigger>
          <TabsTrigger value="depenses" className="gap-2">
            <ArrowDownCircle className="h-4 w-4" />
            Dépenses
          </TabsTrigger>
        </TabsList>

        <TabsContent value="entrees" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une entrée..."
                value={searchEntree}
                onChange={(e) => setSearchEntree(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={openEntreeDialog} onOpenChange={setOpenEntreeDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une entrée
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouvelle entrée</DialogTitle>
                  <DialogDescription>
                    Enregistrez un nouveau paiement reçu.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Réservation associée</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une réservation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Marie Dupont - LUM-A1</SelectItem>
                        <SelectItem value="2">Jean Martin - HOR-C1</SelectItem>
                        <SelectItem value="3">Sophie Bernard - LUM-B1</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="montant">Montant (€)</Label>
                      <Input id="montant" type="number" placeholder="0" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" type="date" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Mode de paiement</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {modesPayment.map(mode => (
                          <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commentaire">Commentaire (optionnel)</Label>
                    <Textarea id="commentaire" placeholder="Notes additionnelles..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenEntreeDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddEntree}>
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <DataTable
            columns={[
              { key: "reservation", header: "Réservation" },
              { key: "date", header: "Date" },
              { 
                key: "montant", 
                header: "Montant",
                render: (item) => <span className="font-semibold text-success">{item.montant} €</span>
              },
              { key: "mode", header: "Mode de paiement" },
              { key: "commentaire", header: "Commentaire" },
            ]}
            data={filteredEntrees}
          />
        </TabsContent>

        <TabsContent value="depenses" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une dépense..."
                value={searchDepense}
                onChange={(e) => setSearchDepense(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="liee">Liée à un séjour</SelectItem>
                <SelectItem value="nonliee">Non liée</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={openDepenseDialog} onOpenChange={setOpenDepenseDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une dépense
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouvelle dépense</DialogTitle>
                  <DialogDescription>
                    Enregistrez une nouvelle dépense.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Type de dépense</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="liee">Liée à un séjour</SelectItem>
                        <SelectItem value="nonliee">Non liée à un séjour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Catégorie</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="montantDep">Montant (€)</Label>
                      <Input id="montantDep" type="number" placeholder="0" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateDep">Date</Label>
                      <Input id="dateDep" type="date" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Résidence (si applicable)</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes</SelectItem>
                        <SelectItem value="1">Résidence Lumière</SelectItem>
                        <SelectItem value="2">Résidence Horizon</SelectItem>
                        <SelectItem value="3">Résidence Jardin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commentaireDep">Commentaire (optionnel)</Label>
                    <Textarea id="commentaireDep" placeholder="Notes additionnelles..." />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenDepenseDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddDepense}>
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <DataTable
            columns={[
              { key: "categorie", header: "Catégorie" },
              { key: "type", header: "Type" },
              { key: "residence", header: "Résidence" },
              { key: "date", header: "Date" },
              { 
                key: "montant", 
                header: "Montant",
                render: (item) => <span className="font-semibold text-destructive">-{item.montant} €</span>
              },
              { key: "commentaire", header: "Commentaire" },
            ]}
            data={filteredDepenses}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
