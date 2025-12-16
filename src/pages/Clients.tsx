import { useState } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/ui/status-badge";
import { Separator } from "@/components/ui/separator";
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
  Phone,
  Calendar,
  Wallet,
  Loader2,
  Pencil,
  Trash2,
  MoreHorizontal,
  Home
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { useClients, useCreateClient, useUpdateClient, useDeleteClient, useClientReservations, ClientWithStats } from "@/hooks/useClients";
import { useCanauxAcquisition } from "@/hooks/useFinances";
import { formatXOF } from "@/lib/currency";
import { useRolePermissions } from "@/hooks/useRolePermissions";

// Validation schema for client forms
const clientSchema = z.object({
  nom: z.string().min(1, "Le nom est obligatoire").max(255, "Le nom est trop long (max 255 caractères)"),
  email: z.string().email("Email invalide").max(255, "Email trop long").optional().or(z.literal('')),
  telephone: z.string().max(20, "Numéro trop long (max 20 caractères)").optional().or(z.literal('')),
  canal_acquisition: z.string().max(100, "Canal trop long").optional().or(z.literal('')),
  notes: z.string().max(1000, "Notes trop longues (max 1000 caractères)").optional().or(z.literal(''))
});

export default function Clients() {
  const [search, setSearch] = useState("");
  const [canalFilter, setCanalFilter] = useState("all");
  const [openDialog, setOpenDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ClientWithStats | null>(null);
  const [clientToEdit, setClientToEdit] = useState<ClientWithStats | null>(null);
  const [clientToDelete, setClientToDelete] = useState<ClientWithStats | null>(null);
  const [clientForm, setClientForm] = useState({ nom: "", telephone: "", email: "", canal_acquisition: "", notes: "" });
  const [editForm, setEditForm] = useState({ nom: "", telephone: "", email: "", canal_acquisition: "", notes: "" });

  const { data: clients, isLoading } = useClients();
  const { data: canaux } = useCanauxAcquisition();
  const { data: clientReservations, isLoading: isLoadingReservations } = useClientReservations(selectedClient?.id || null);
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const { permissions } = useRolePermissions();

  const filteredClients = clients?.filter(c => {
    const matchesSearch = c.nom.toLowerCase().includes(search.toLowerCase()) ||
                          (c.email?.toLowerCase().includes(search.toLowerCase()) || false) ||
                          (c.telephone?.includes(search) || false);
    const matchesCanal = canalFilter === "all" || c.canal_acquisition === canalFilter;
    return matchesSearch && matchesCanal;
  }) || [];

  const handleAddClient = async () => {
    try {
      // Validate form data
      clientSchema.parse(clientForm);
      
      await createClient.mutateAsync(clientForm);
      toast({ title: "Client ajouté", description: "Le nouveau client a été enregistré avec succès." });
      setOpenDialog(false);
      setClientForm({ nom: "", telephone: "", email: "", canal_acquisition: "", notes: "" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ variant: "destructive", title: "Erreur de validation", description: error.errors[0].message });
        return;
      }
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter le client." });
    }
  };

  const handleEditClient = (client: ClientWithStats) => {
    setClientToEdit(client);
    setEditForm({
      nom: client.nom,
      telephone: client.telephone || "",
      email: client.email || "",
      canal_acquisition: client.canal_acquisition || "",
      notes: client.notes || "",
    });
    setEditDialog(true);
  };

  const handleUpdateClient = async () => {
    if (!clientToEdit) return;
    
    try {
      // Validate form data
      clientSchema.parse(editForm);
      
      await updateClient.mutateAsync({ id: clientToEdit.id, ...editForm });
      toast({ title: "Client modifié", description: "Les informations ont été mises à jour." });
      setEditDialog(false);
      setClientToEdit(null);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ variant: "destructive", title: "Erreur de validation", description: error.errors[0].message });
        return;
      }
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de modifier le client." });
    }
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    try {
      await deleteClient.mutateAsync({ id: clientToDelete.id, clientName: clientToDelete.nom });
      toast({ title: "Client supprimé", description: "Le client a été supprimé avec succès." });
      setDeleteDialog(false);
      setClientToDelete(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de supprimer le client." });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalClients = clients?.length || 0;
  const totalSejours = clients?.reduce((sum, c) => sum + c.sejours, 0) || 0;
  const totalCA = clients?.reduce((sum, c) => sum + c.totalGenere, 0) || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Clients" 
        description="Gérez votre base de clients"
      >
        {permissions.canCreateClient && (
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
                  <Label htmlFor="nom">Nom complet *</Label>
                  <Input 
                    id="nom" 
                    placeholder="Prénom Nom"
                    value={clientForm.nom}
                    onChange={(e) => setClientForm({ ...clientForm, nom: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telephone">Téléphone</Label>
                    <Input 
                      id="telephone" 
                      placeholder="06 XX XX XX XX"
                      value={clientForm.telephone}
                      onChange={(e) => setClientForm({ ...clientForm, telephone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="email@exemple.com"
                      value={clientForm.email}
                      onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Canal d'acquisition</Label>
                  <Select 
                    value={clientForm.canal_acquisition}
                    onValueChange={(value) => setClientForm({ ...clientForm, canal_acquisition: value })}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Comment ce client vous a trouvé ?" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover z-50">
                      {canaux && canaux.length > 0 ? (
                        canaux.map(canal => (
                          <SelectItem key={canal.id} value={canal.nom}>{canal.nom}</SelectItem>
                        ))
                      ) : (
                        <div className="px-2 py-3 text-sm text-muted-foreground text-center">
                          Aucun canal configuré.<br />
                          <span className="text-xs">Ajoutez-en dans Paramètres.</span>
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes internes</Label>
                  <Textarea 
                    id="notes" 
                    placeholder="Préférences, remarques particulières..."
                    value={clientForm.notes}
                    onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpenDialog(false)}>
                  Annuler
                </Button>
                <Button onClick={handleAddClient} disabled={createClient.isPending}>
                  {createClient.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Ajouter le client
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <User className="h-4 w-4" />
            Total clients
          </div>
          <p className="text-2xl font-semibold">{totalClients}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Calendar className="h-4 w-4" />
            Séjours totaux
          </div>
          <p className="text-2xl font-semibold">{totalSejours}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Wallet className="h-4 w-4" />
            CA total clients
          </div>
          <p className="text-xl font-semibold">{formatXOF(totalCA)}</p>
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
            {canaux?.map(canal => (
              <SelectItem key={canal.id} value={canal.nom}>{canal.nom}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {filteredClients.length > 0 ? (
        <DataTable
          columns={[
            { 
              key: "nom", 
              header: "Client",
              render: (item: ClientWithStats) => (
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {item.nom.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{item.nom}</p>
                    <p className="text-sm text-muted-foreground">{item.email || "-"}</p>
                  </div>
                </div>
              )
            },
            { 
              key: "telephone", 
              header: "Téléphone",
              render: (item: ClientWithStats) => (
                <div className="flex items-center gap-1.5 text-sm">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  {item.telephone || "-"}
                </div>
              )
            },
            { 
              key: "canal_acquisition", 
              header: "Canal",
              render: (item: ClientWithStats) => item.canal_acquisition || "-"
            },
            { 
              key: "sejours", 
              header: "Séjours",
              render: (item: ClientWithStats) => (
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{item.sejours}</span>
                </div>
              )
            },
            { 
              key: "totalGenere", 
              header: "CA généré",
              render: (item: ClientWithStats) => <span className="font-semibold text-success">{formatXOF(item.totalGenere)}</span>
            },
            { 
              key: "notes", 
              header: "Notes",
              render: (item: ClientWithStats) => (
                <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
                  {item.notes || "-"}
                </span>
              )
            },
            {
              key: "actions",
              header: "Actions",
              render: (item: ClientWithStats) => (
                (permissions.canEditClient || permissions.canDeleteClient) ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {permissions.canEditClient && (
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditClient(item); }}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                      )}
                      {permissions.canDeleteClient && (
                        <DropdownMenuItem 
                          className="text-destructive" 
                          onClick={(e) => { e.stopPropagation(); setClientToDelete(item); setDeleteDialog(true); }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null
              )
            },
          ]}
          data={filteredClients}
          onRowClick={(client) => setSelectedClient(client)}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Aucun client pour le moment</p>
          <p className="text-sm text-muted-foreground mt-1">Ajoutez votre premier client pour commencer</p>
        </div>
      )}

      {/* Client Detail Dialog */}
      <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Fiche client</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {selectedClient.nom.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedClient.nom}</h3>
                  <p className="text-sm text-muted-foreground">
                    Client depuis {new Date(selectedClient.created_at).toLocaleDateString("fr-FR", { year: "numeric" })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium">{selectedClient.email || "-"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Téléphone</p>
                  <p className="text-sm font-medium">{selectedClient.telephone || "-"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Canal d'acquisition</p>
                  <p className="text-sm font-medium">{selectedClient.canal_acquisition || "-"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Nombre de séjours</p>
                  <p className="text-sm font-medium">{selectedClient.sejours}</p>
                </div>
              </div>

              <div className="bg-success/10 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Chiffre d'affaires généré</p>
                <p className="text-2xl font-semibold text-success">{formatXOF(selectedClient.totalGenere)}</p>
              </div>

              {selectedClient.notes && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Notes internes</p>
                  <p className="text-sm bg-secondary/50 rounded-lg p-3">{selectedClient.notes}</p>
                </div>
              )}

              <Separator />

              {/* Historique des réservations */}
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Historique des séjours
                </h4>
                {isLoadingReservations ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : clientReservations && clientReservations.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {clientReservations.map((reservation) => {
                      const getVariant = (statut: string) => {
                        switch (statut) {
                          case "Confirmée": return "success";
                          case "En attente": return "warning";
                          case "Annulée": return "destructive";
                          default: return "default";
                        }
                      };
                      return (
                        <div 
                          key={reservation.id} 
                          className="bg-secondary/30 rounded-lg p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Home className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium text-sm">{reservation.logement_nom}</span>
                              <span className="text-xs text-muted-foreground">({reservation.residence_nom})</span>
                            </div>
                            <StatusBadge variant={getVariant(reservation.statut) as any}>{reservation.statut}</StatusBadge>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              {new Date(reservation.date_entree).toLocaleDateString("fr-FR")} → {new Date(reservation.date_sortie).toLocaleDateString("fr-FR")}
                            </span>
                            <span className="font-semibold text-success">{formatXOF(reservation.montant_total)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">Aucun séjour enregistré</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedClient(null)}>
              Fermer
            </Button>
            <Button onClick={() => { handleEditClient(selectedClient!); setSelectedClient(null); }}>
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Client Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le client</DialogTitle>
            <DialogDescription>
              Modifiez les informations du client.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-nom">Nom complet *</Label>
              <Input 
                id="edit-nom" 
                placeholder="Prénom Nom"
                value={editForm.nom}
                onChange={(e) => setEditForm({ ...editForm, nom: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-telephone">Téléphone</Label>
                <Input 
                  id="edit-telephone" 
                  placeholder="06 XX XX XX XX"
                  value={editForm.telephone}
                  onChange={(e) => setEditForm({ ...editForm, telephone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input 
                  id="edit-email" 
                  type="email" 
                  placeholder="email@exemple.com"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Canal d'acquisition</Label>
              <Select 
                value={editForm.canal_acquisition}
                onValueChange={(value) => setEditForm({ ...editForm, canal_acquisition: value })}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Comment ce client vous a trouvé ?" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  {canaux && canaux.length > 0 ? (
                    canaux.map(canal => (
                      <SelectItem key={canal.id} value={canal.nom}>{canal.nom}</SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-3 text-sm text-muted-foreground text-center">
                      Aucun canal configuré.<br />
                      <span className="text-xs">Ajoutez-en dans Paramètres.</span>
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes internes</Label>
              <Textarea 
                id="edit-notes" 
                placeholder="Préférences, remarques particulières..."
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateClient} disabled={updateClient.isPending}>
              {updateClient.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce client ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le client "{clientToDelete?.nom}" sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteClient} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteClient.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
