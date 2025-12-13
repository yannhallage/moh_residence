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
  Edit, 
  X,
  Calendar,
  Clock,
  RefreshCw,
  ArrowRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock data
const reservations = [
  { id: "1", client: "Marie Dupont", logement: "LUM-A1", entree: "15/01/2025", sortie: "22/01/2025", duree: 7, statut: "Confirmée", partenaire: "Booking.com" },
  { id: "2", client: "Jean Martin", logement: "HOR-C1", entree: "18/01/2025", sortie: "25/01/2025", duree: 7, statut: "Confirmée", partenaire: "Direct" },
  { id: "3", client: "Sophie Bernard", logement: "LUM-B1", entree: "20/01/2025", sortie: "27/01/2025", duree: 7, statut: "Reportée", partenaire: "Airbnb" },
  { id: "4", client: "Pierre Moreau", logement: "JAR-D1", entree: "22/01/2025", sortie: "29/01/2025", duree: 7, statut: "Annulée", partenaire: "-" },
  { id: "5", client: "Claire Leroy", logement: "HOR-C2", entree: "25/01/2025", sortie: "01/02/2025", duree: 7, statut: "Prolongée", partenaire: "Direct" },
  { id: "6", client: "Lucas Petit", logement: "LUM-A2", entree: "28/01/2025", sortie: "04/02/2025", duree: 7, statut: "Confirmée", partenaire: "Booking.com" },
];

const clients = [
  { id: "1", nom: "Marie Dupont" },
  { id: "2", nom: "Jean Martin" },
  { id: "3", nom: "Sophie Bernard" },
  { id: "4", nom: "Pierre Moreau" },
  { id: "5", nom: "Claire Leroy" },
];

const logements = [
  { id: "1", code: "LUM-A1" },
  { id: "2", code: "LUM-A2" },
  { id: "3", code: "LUM-B1" },
  { id: "4", code: "HOR-C1" },
  { id: "5", code: "HOR-C2" },
  { id: "6", code: "JAR-D1" },
];

const partenaires = [
  { id: "1", nom: "Booking.com" },
  { id: "2", nom: "Airbnb" },
  { id: "3", nom: "Direct" },
  { id: "4", nom: "Agence Locale" },
];

const getStatusVariant = (status: string) => {
  switch (status) {
    case "Confirmée": return "success";
    case "Reportée": return "warning";
    case "Annulée": return "destructive";
    case "Prolongée": return "info";
    default: return "default";
  }
};

export default function Reservations() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openDialog, setOpenDialog] = useState(false);

  const filteredReservations = reservations.filter(r => {
    const matchesSearch = r.client.toLowerCase().includes(search.toLowerCase()) ||
                          r.logement.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.statut === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateReservation = () => {
    toast({
      title: "Réservation créée",
      description: "La nouvelle réservation a été enregistrée avec succès.",
    });
    setOpenDialog(false);
  };

  const handleAction = (action: string, reservation: typeof reservations[0]) => {
    toast({
      title: `Réservation ${action}`,
      description: `La réservation de ${reservation.client} a été ${action.toLowerCase()}.`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Réservations" 
        description="Gérez les réservations de vos logements"
      >
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle réservation
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer une réservation</DialogTitle>
              <DialogDescription>
                Enregistrez une nouvelle réservation pour un client.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Client</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Logement</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un logement" />
                  </SelectTrigger>
                  <SelectContent>
                    {logements.map(l => (
                      <SelectItem key={l.id} value={l.id}>{l.code}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="entree">Date d'entrée</Label>
                  <Input id="entree" type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortie">Date de sortie</Label>
                  <Input id="sortie" type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Partenaire (optionnel)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un partenaire" />
                  </SelectTrigger>
                  <SelectContent>
                    {partenaires.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDialog(false)}>
                Annuler
              </Button>
              <Button onClick={handleCreateReservation}>
                Créer la réservation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par client ou logement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="Confirmée">Confirmée</SelectItem>
            <SelectItem value="Reportée">Reportée</SelectItem>
            <SelectItem value="Annulée">Annulée</SelectItem>
            <SelectItem value="Prolongée">Prolongée</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Calendar className="h-4 w-4" />
            Total
          </div>
          <p className="text-2xl font-semibold">{reservations.length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-success mb-1">
            <Clock className="h-4 w-4" />
            Confirmées
          </div>
          <p className="text-2xl font-semibold">{reservations.filter(r => r.statut === "Confirmée").length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-warning mb-1">
            <RefreshCw className="h-4 w-4" />
            Reportées
          </div>
          <p className="text-2xl font-semibold">{reservations.filter(r => r.statut === "Reportée").length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-destructive mb-1">
            <X className="h-4 w-4" />
            Annulées
          </div>
          <p className="text-2xl font-semibold">{reservations.filter(r => r.statut === "Annulée").length}</p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={[
          { key: "client", header: "Client" },
          { key: "logement", header: "Logement" },
          { 
            key: "dates", 
            header: "Dates",
            render: (item) => (
              <div className="flex items-center gap-1 text-sm">
                <span>{item.entree}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
                <span>{item.sortie}</span>
              </div>
            )
          },
          { 
            key: "duree", 
            header: "Durée",
            render: (item) => <span>{item.duree} nuits</span>
          },
          { key: "partenaire", header: "Partenaire" },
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
            render: (item) => (
              <div className="flex justify-end gap-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 text-xs"
                  onClick={() => handleAction("prolongée", item)}
                  disabled={item.statut === "Annulée"}
                >
                  Prolonger
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 text-xs"
                  onClick={() => handleAction("reportée", item)}
                  disabled={item.statut === "Annulée"}
                >
                  Reporter
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 text-xs text-destructive hover:text-destructive"
                  onClick={() => handleAction("annulée", item)}
                  disabled={item.statut === "Annulée"}
                >
                  Annuler
                </Button>
              </div>
            )
          },
        ]}
        data={filteredReservations}
      />
    </div>
  );
}
