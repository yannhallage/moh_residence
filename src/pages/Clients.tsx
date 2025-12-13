import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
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
  Plus, 
  Search, 
  User,
  Mail,
  Phone,
  Calendar,
  Wallet
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock data
const clients = [
  { id: "1", nom: "Marie Dupont", telephone: "06 12 34 56 78", email: "marie.dupont@email.com", canal: "Site direct", sejours: 3, totalGenere: 2450, notes: "Cliente fidèle" },
  { id: "2", nom: "Jean Martin", telephone: "06 23 45 67 89", email: "jean.martin@email.com", canal: "Booking.com", sejours: 2, totalGenere: 1890, notes: "" },
  { id: "3", nom: "Sophie Bernard", telephone: "06 34 56 78 90", email: "sophie.b@email.com", canal: "Airbnb", sejours: 1, totalGenere: 840, notes: "Préfère les étages élevés" },
  { id: "4", nom: "Pierre Moreau", telephone: "06 45 67 89 01", email: "p.moreau@email.com", canal: "Direct", sejours: 5, totalGenere: 4200, notes: "VIP - Tarif préférentiel" },
  { id: "5", nom: "Claire Leroy", telephone: "06 56 78 90 12", email: "claire.leroy@email.com", canal: "Agence Locale", sejours: 2, totalGenere: 1680, notes: "" },
  { id: "6", nom: "Lucas Petit", telephone: "06 67 89 01 23", email: "lucas.petit@email.com", canal: "Site direct", sejours: 1, totalGenere: 665, notes: "Nouveau client" },
];

const canaux = [
  "Site direct",
  "Booking.com",
  "Airbnb",
  "Agence Locale",
  "Recommandation",
  "Réseaux sociaux",
  "Autre"
];

export default function Clients() {
  const [search, setSearch] = useState("");
  const [canalFilter, setCanalFilter] = useState("all");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedClient, setSelectedClient] = useState<typeof clients[0] | null>(null);

  const filteredClients = clients.filter(c => {
    const matchesSearch = c.nom.toLowerCase().includes(search.toLowerCase()) ||
                          c.email.toLowerCase().includes(search.toLowerCase()) ||
                          c.telephone.includes(search);
    const matchesCanal = canalFilter === "all" || c.canal === canalFilter;
    return matchesSearch && matchesCanal;
  });

  const handleAddClient = () => {
    toast({
      title: "Client ajouté",
      description: "Le nouveau client a été enregistré avec succès.",
    });
    setOpenDialog(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Clients" 
        description="Gérez votre base de clients"
      >
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau client
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter un client</DialogTitle>
              <DialogDescription>
                Enregistrez un nouveau client dans votre base.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom complet</Label>
                <Input id="nom" placeholder="Prénom Nom" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input id="telephone" placeholder="06 XX XX XX XX" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="email@exemple.com" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Canal d'acquisition</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Comment ce client vous a trouvé ?" />
                  </SelectTrigger>
                  <SelectContent>
                    {canaux.map(canal => (
                      <SelectItem key={canal} value={canal}>{canal}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes internes</Label>
                <Textarea id="notes" placeholder="Préférences, remarques particulières..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDialog(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddClient}>
                Ajouter le client
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <User className="h-4 w-4" />
            Total clients
          </div>
          <p className="text-2xl font-semibold">{clients.length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Calendar className="h-4 w-4" />
            Séjours totaux
          </div>
          <p className="text-2xl font-semibold">{clients.reduce((sum, c) => sum + c.sejours, 0)}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Wallet className="h-4 w-4" />
            CA total clients
          </div>
          <p className="text-2xl font-semibold">{clients.reduce((sum, c) => sum + c.totalGenere, 0).toLocaleString()} €</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, email ou téléphone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={canalFilter} onValueChange={setCanalFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Canal d'acquisition" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les canaux</SelectItem>
            {canaux.map(canal => (
              <SelectItem key={canal} value={canal}>{canal}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={[
          { 
            key: "nom", 
            header: "Client",
            render: (item) => (
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">
                    {item.nom.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{item.nom}</p>
                  <p className="text-sm text-muted-foreground">{item.email}</p>
                </div>
              </div>
            )
          },
          { 
            key: "telephone", 
            header: "Téléphone",
            render: (item) => (
              <div className="flex items-center gap-1.5 text-sm">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                {item.telephone}
              </div>
            )
          },
          { key: "canal", header: "Canal" },
          { 
            key: "sejours", 
            header: "Séjours",
            render: (item) => (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{item.sejours}</span>
              </div>
            )
          },
          { 
            key: "totalGenere", 
            header: "CA généré",
            render: (item) => <span className="font-semibold text-success">{item.totalGenere.toLocaleString()} €</span>
          },
          { 
            key: "notes", 
            header: "Notes",
            render: (item) => (
              <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
                {item.notes || "-"}
              </span>
            )
          },
        ]}
        data={filteredClients}
        onRowClick={(client) => setSelectedClient(client)}
      />

      {/* Client Detail Dialog */}
      <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Fiche client</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {selectedClient.nom.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedClient.nom}</h3>
                  <p className="text-sm text-muted-foreground">Client depuis 2024</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium">{selectedClient.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Téléphone</p>
                  <p className="text-sm font-medium">{selectedClient.telephone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Canal d'acquisition</p>
                  <p className="text-sm font-medium">{selectedClient.canal}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Nombre de séjours</p>
                  <p className="text-sm font-medium">{selectedClient.sejours}</p>
                </div>
              </div>

              <div className="bg-success/10 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Chiffre d'affaires généré</p>
                <p className="text-2xl font-semibold text-success">{selectedClient.totalGenere.toLocaleString()} €</p>
              </div>

              {selectedClient.notes && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Notes internes</p>
                  <p className="text-sm bg-secondary/50 rounded-lg p-3">{selectedClient.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedClient(null)}>
              Fermer
            </Button>
            <Button>
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
