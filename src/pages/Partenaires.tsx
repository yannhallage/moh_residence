import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Plus, 
  Search, 
  Handshake,
  Wallet,
  CheckCircle,
  Clock,
  CalendarCheck
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock data
const partenaires = [
  { id: "1", nom: "Booking.com", contact: "partner@booking.com", typeCommission: "Pourcentage", commission: "15%", reservations: 45, caGenere: 32450, commissionDue: 4867, commissionPayee: 3500 },
  { id: "2", nom: "Airbnb", contact: "host@airbnb.com", typeCommission: "Pourcentage", commission: "12%", reservations: 38, caGenere: 28120, commissionDue: 3374, commissionPayee: 3374 },
  { id: "3", nom: "Agence Locale", contact: "contact@agence.fr", typeCommission: "Montant fixe", commission: "50€/résa", reservations: 22, caGenere: 18600, commissionDue: 1100, commissionPayee: 800 },
  { id: "4", nom: "Corporate Solutions", contact: "business@corp.com", typeCommission: "Pourcentage", commission: "10%", reservations: 15, caGenere: 12500, commissionDue: 1250, commissionPayee: 1250 },
  { id: "5", nom: "Concierge Premium", contact: "service@concierge.fr", typeCommission: "Montant fixe", commission: "75€/résa", reservations: 8, caGenere: 9600, commissionDue: 600, commissionPayee: 450 },
];

export default function Partenaires() {
  const [search, setSearch] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPartenaire, setSelectedPartenaire] = useState<typeof partenaires[0] | null>(null);

  const totalCA = partenaires.reduce((sum, p) => sum + p.caGenere, 0);
  const totalCommissionDue = partenaires.reduce((sum, p) => sum + p.commissionDue, 0);
  const totalCommissionPayee = partenaires.reduce((sum, p) => sum + p.commissionPayee, 0);
  const commissionEnAttente = totalCommissionDue - totalCommissionPayee;

  const filteredPartenaires = partenaires.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    p.contact.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddPartenaire = () => {
    toast({
      title: "Partenaire ajouté",
      description: "Le nouveau partenaire a été enregistré avec succès.",
    });
    setOpenDialog(false);
  };

  const handlePayCommission = (partenaire: typeof partenaires[0]) => {
    toast({
      title: "Commission marquée comme payée",
      description: `La commission de ${partenaire.nom} a été mise à jour.`,
    });
    setSelectedPartenaire(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Partenaires" 
        description="Gérez vos partenaires et commissions"
      >
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau partenaire
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter un partenaire</DialogTitle>
              <DialogDescription>
                Enregistrez un nouveau partenaire commercial.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom du partenaire</Label>
                <Input id="nom" placeholder="Ex: Booking.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact</Label>
                <Input id="contact" placeholder="Email ou téléphone" />
              </div>
              <div className="space-y-2">
                <Label>Type de commission</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pourcentage">Pourcentage</SelectItem>
                    <SelectItem value="fixe">Montant fixe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="commission">Valeur de la commission</Label>
                <Input id="commission" placeholder="Ex: 15% ou 50€" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDialog(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddPartenaire}>
                Ajouter
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Handshake className="h-4 w-4" />
            Partenaires actifs
          </div>
          <p className="text-2xl font-semibold">{partenaires.length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Wallet className="h-4 w-4" />
            CA généré
          </div>
          <p className="text-2xl font-semibold">{totalCA.toLocaleString()} €</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-success mb-1">
            <CheckCircle className="h-4 w-4" />
            Commissions payées
          </div>
          <p className="text-2xl font-semibold">{totalCommissionPayee.toLocaleString()} €</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-warning mb-1">
            <Clock className="h-4 w-4" />
            En attente
          </div>
          <p className="text-2xl font-semibold">{commissionEnAttente.toLocaleString()} €</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un partenaire..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={[
          { 
            key: "nom", 
            header: "Partenaire",
            render: (item) => (
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Handshake className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="font-medium">{item.nom}</p>
                  <p className="text-sm text-muted-foreground">{item.contact}</p>
                </div>
              </div>
            )
          },
          { 
            key: "commission", 
            header: "Commission",
            render: (item) => (
              <div>
                <p className="font-medium">{item.commission}</p>
                <p className="text-xs text-muted-foreground">{item.typeCommission}</p>
              </div>
            )
          },
          { 
            key: "reservations", 
            header: "Réservations",
            render: (item) => (
              <div className="flex items-center gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{item.reservations}</span>
              </div>
            )
          },
          { 
            key: "caGenere", 
            header: "CA généré",
            render: (item) => <span className="font-medium">{item.caGenere.toLocaleString()} €</span>
          },
          { 
            key: "commissionDue", 
            header: "Commission due",
            render: (item) => <span className="font-medium">{item.commissionDue.toLocaleString()} €</span>
          },
          { 
            key: "statut", 
            header: "Statut",
            render: (item) => {
              const reste = item.commissionDue - item.commissionPayee;
              if (reste === 0) {
                return <StatusBadge variant="success">Payé</StatusBadge>;
              }
              return <StatusBadge variant="warning">{reste.toLocaleString()} € restant</StatusBadge>;
            }
          },
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (item) => (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-xs"
                onClick={() => setSelectedPartenaire(item)}
              >
                Voir détails
              </Button>
            )
          },
        ]}
        data={filteredPartenaires}
      />

      {/* Partner Detail Dialog */}
      <Dialog open={!!selectedPartenaire} onOpenChange={() => setSelectedPartenaire(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Détails du partenaire</DialogTitle>
          </DialogHeader>
          {selectedPartenaire && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Handshake className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedPartenaire.nom}</h3>
                  <p className="text-sm text-muted-foreground">{selectedPartenaire.contact}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Type de commission</p>
                  <p className="text-sm font-medium">{selectedPartenaire.typeCommission}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Valeur</p>
                  <p className="text-sm font-medium">{selectedPartenaire.commission}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Réservations apportées</p>
                  <p className="text-sm font-medium">{selectedPartenaire.reservations}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">CA généré</p>
                  <p className="text-sm font-medium">{selectedPartenaire.caGenere.toLocaleString()} €</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Commissions</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-secondary/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Due</p>
                    <p className="font-semibold">{selectedPartenaire.commissionDue.toLocaleString()} €</p>
                  </div>
                  <div className="bg-success/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Payée</p>
                    <p className="font-semibold text-success">{selectedPartenaire.commissionPayee.toLocaleString()} €</p>
                  </div>
                  <div className="bg-warning/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Restant</p>
                    <p className="font-semibold text-warning">
                      {(selectedPartenaire.commissionDue - selectedPartenaire.commissionPayee).toLocaleString()} €
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPartenaire(null)}>
              Fermer
            </Button>
            {selectedPartenaire && selectedPartenaire.commissionDue - selectedPartenaire.commissionPayee > 0 && (
              <Button onClick={() => handlePayCommission(selectedPartenaire)}>
                Marquer comme payé
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
