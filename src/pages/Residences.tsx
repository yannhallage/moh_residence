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
  MapPin,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useResidencesWithLogements, useCreateResidence, useDeleteResidence, useUpdateResidence, Residence } from "@/hooks/useResidences";
import { useLogements, useCreateLogement, useDeleteLogement, useUpdateLogement, LogementWithResidence } from "@/hooks/useLogements";
import { useResidences } from "@/hooks/useResidences";
import { formatXOF } from "@/lib/currency";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { useAuth } from "@/contexts/AuthContext";
import { PasswordConfirmationDialog } from "@/components/ui/password-confirmation-dialog";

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
  const [residenceToDelete, setResidenceToDelete] = useState<string | null>(null);
  const [logementToDelete, setLogementToDelete] = useState<string | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [deleteType, setDeleteType] = useState<"residence" | "logement" | null>(null);

  // Form states
  const [residenceForm, setResidenceForm] = useState({ nom: "", adresse: "", description: "" });
  const [logementForm, setLogementForm] = useState({ nom: "", residence_id: "", prix_nuit: "", statut: "Disponible" });
  const [editingResidence, setEditingResidence] = useState<Residence | null>(null);
  const [editingLogement, setEditingLogement] = useState<LogementWithResidence | null>(null);

  const { data: residencesWithLogements, isLoading: loadingResidences } = useResidencesWithLogements();
  const { data: logements, isLoading: loadingLogements } = useLogements();
  const { data: residences } = useResidences();
  const { role, permissions } = useRolePermissions();
  const { user } = useAuth();

  const createResidence = useCreateResidence();
  const deleteResidence = useDeleteResidence();
  const updateResidence = useUpdateResidence();
  const createLogement = useCreateLogement();
  const deleteLogement = useDeleteLogement();
  const updateLogement = useUpdateLogement();

  // Check if user can manage a specific residence (admin or owner)
  const canManageResidence = (residence: Residence & { logements?: any }) => {
    if (role === 'admin') return true;
    if (residence.user_id === user?.id) return true;
    return false;
  };

  // Check if user can manage a specific logement
  const canManageLogement = (logement: LogementWithResidence) => {
    if (role === 'admin') return true;
    // Find the residence to check ownership
    const residence = residences?.find(r => r.id === logement.residence_id);
    if (residence && residence.user_id === user?.id) return true;
    return false;
  };

  const filteredResidences = residencesWithLogements?.filter(r =>
    r.nom.toLowerCase().includes(searchResidence.toLowerCase()) ||
    r.adresse.toLowerCase().includes(searchResidence.toLowerCase())
  ) || [];

  const filteredLogements = logements?.filter(l =>
    l.nom.toLowerCase().includes(searchLogement.toLowerCase()) ||
    l.residences?.nom.toLowerCase().includes(searchLogement.toLowerCase())
  ) || [];

  const handleAddResidence = async () => {
    if (!residenceForm.nom || !residenceForm.adresse) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez remplir tous les champs obligatoires." });
      return;
    }
    try {
      if (editingResidence) {
        await updateResidence.mutateAsync({
          id: editingResidence.id,
          nom: residenceForm.nom,
          adresse: residenceForm.adresse,
          description: residenceForm.description,
        });
        toast({ title: "Résidence mise à jour", description: "Les informations de la résidence ont été mises à jour avec succès." });
      } else {
        await createResidence.mutateAsync(residenceForm);
        toast({ title: "Résidence ajoutée", description: "La nouvelle résidence a été créée avec succès." });
      }
      setOpenResidenceDialog(false);
      setResidenceForm({ nom: "", adresse: "", description: "" });
      setEditingResidence(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: editingResidence
          ? "Impossible de mettre à jour la résidence."
          : "Impossible de créer la résidence."
      });
    }
  };

  const handleAddLogement = async () => {
    if (!logementForm.nom || !logementForm.residence_id || !logementForm.prix_nuit) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez remplir tous les champs obligatoires." });
      return;
    }
    try {
      if (editingLogement) {
        await updateLogement.mutateAsync({
          id: editingLogement.id,
          nom: logementForm.nom,
          residence_id: logementForm.residence_id,
          prix_nuit: parseFloat(logementForm.prix_nuit),
          statut: logementForm.statut,
        });
        toast({ title: "Logement mis à jour", description: "Les informations du logement ont été mises à jour avec succès." });
      } else {
        await createLogement.mutateAsync({
          nom: logementForm.nom,
          residence_id: logementForm.residence_id,
          prix_nuit: parseFloat(logementForm.prix_nuit),
          statut: logementForm.statut,
        });
        toast({ title: "Logement ajouté", description: "Le nouveau logement a été créé avec succès." });
      }
      setOpenLogementDialog(false);
      setLogementForm({ nom: "", residence_id: "", prix_nuit: "", statut: "Disponible" });
      setEditingLogement(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: editingLogement
          ? "Impossible de mettre à jour le logement."
          : "Impossible de créer le logement."
      });
    }
  };

  const initiateDeleteResidence = (id: string) => {
    setResidenceToDelete(id);
    setDeleteType("residence");
    setShowPasswordDialog(true);
  };

  const initiateDeleteLogement = (id: string) => {
    setLogementToDelete(id);
    setDeleteType("logement");
    setShowPasswordDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      if (deleteType === "residence" && residenceToDelete) {
        await deleteResidence.mutateAsync(residenceToDelete);
        toast({ title: "Résidence supprimée", description: "La résidence a été supprimée." });
        setResidenceToDelete(null);
      } else if (deleteType === "logement" && logementToDelete) {
        await deleteLogement.mutateAsync(logementToDelete);
        toast({ title: "Logement supprimé", description: "Le logement a été supprimé." });
        setLogementToDelete(null);
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de supprimer l'élément." });
    } finally {
      setDeleteType(null);
    }
  };

  if (loadingResidences || loadingLogements) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
                type="search"
                // autoComplete="off"
                // autoCorrect="off"
                // autoCapitalize="none"
                // spellCheck={false}
                name="residence-search"
                placeholder="Rechercher une résidence..."
                value={searchResidence}
                onChange={(e) => setSearchResidence(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={openResidenceDialog} onOpenChange={setOpenResidenceDialog}>
              {permissions.canCreateResidence && (
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingResidence(null);
                      setResidenceForm({ nom: "", adresse: "", description: "" });
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter une résidence
                  </Button>
                </DialogTrigger>
              )}
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingResidence ? "Modifier la résidence" : "Nouvelle résidence"}</DialogTitle>
                  <DialogDescription>
                    {editingResidence
                      ? "Modifiez les informations de cette résidence."
                      : "Ajoutez une nouvelle résidence à votre portefeuille."}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="nom">Nom de la résidence *</Label>
                    <Input
                      id="nom"
                      placeholder="Ex: Résidence Soleil"
                      value={residenceForm.nom}
                      onChange={(e) => setResidenceForm({ ...residenceForm, nom: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adresse">Adresse *</Label>
                    <Input
                      id="adresse"
                      placeholder="Adresse complète"
                      value={residenceForm.adresse}
                      onChange={(e) => setResidenceForm({ ...residenceForm, adresse: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Description de la résidence..."
                      value={residenceForm.description}
                      onChange={(e) => setResidenceForm({ ...residenceForm, description: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenResidenceDialog(false)}>
                    Annuler
                  </Button>
                  <Button
                    onClick={handleAddResidence}
                    disabled={createResidence.isPending || updateResidence.isPending}
                  >
                    {(createResidence.isPending || updateResidence.isPending) ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {editingResidence ? "Enregistrer les modifications" : "Créer la résidence"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {filteredResidences.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredResidences.map((residence) => (
                <div key={residence.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    {canManageResidence(residence) && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingResidence(residence as Residence);
                            setResidenceForm({
                              nom: residence.nom || "",
                              adresse: residence.adresse || "",
                              description: residence.description || "",
                            });
                            setOpenResidenceDialog(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => initiateDeleteResidence(residence.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{residence.nom}</h3>
                  <div className="flex items-center text-sm text-muted-foreground mb-2">
                    <MapPin className="h-3.5 w-3.5 mr-1 flex-shrink-0" />
                    <span className="truncate">{residence.adresse}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{residence.description || "Aucune description"}</p>
                  <div className="pt-3 border-t border-border">
                    <span className="text-sm font-medium text-accent">
                      {(residence.logements as any)?.[0]?.count || 0} logements
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucune résidence pour le moment</p>
              <p className="text-sm text-muted-foreground mt-1">Ajoutez votre première résidence pour commencer</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="logements" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                // autoComplete="off"
                name="logement-search"
                placeholder="Rechercher un logement..."
                value={searchLogement}
                onChange={(e) => setSearchLogement(e.target.value)}
                className="pl-9"
              />
            </div>
            <Dialog open={openLogementDialog} onOpenChange={setOpenLogementDialog}>
              {permissions.canCreateResidence && (
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingLogement(null);
                      setLogementForm({ nom: "", residence_id: "", prix_nuit: "", statut: "Disponible" });
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un logement
                  </Button>
                </DialogTrigger>
              )}
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingLogement ? "Modifier le logement" : "Nouveau logement"}</DialogTitle>
                  <DialogDescription>
                    {editingLogement
                      ? "Modifiez les informations de ce logement."
                      : "Ajoutez un nouveau logement à une résidence."}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Nom du logement *</Label>
                    <Input
                      id="code"
                      placeholder="Ex: Appartement A1"
                      value={logementForm.nom}
                      onChange={(e) => setLogementForm({ ...logementForm, nom: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Résidence associée *</Label>
                    <Select
                      value={logementForm.residence_id}
                      onValueChange={(value) => setLogementForm({ ...logementForm, residence_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une résidence" />
                      </SelectTrigger>
                      <SelectContent>
                        {residences?.map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prix">Prix par nuit (FCFA) *</Label>
                    <Input
                      id="prix"
                      type="number"
                      placeholder="100"
                      value={logementForm.prix_nuit}
                      onChange={(e) => setLogementForm({ ...logementForm, prix_nuit: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Statut</Label>
                    <Select
                      value={logementForm.statut}
                      onValueChange={(value) => setLogementForm({ ...logementForm, statut: value })}
                    >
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
                  <Button
                    onClick={handleAddLogement}
                    disabled={createLogement.isPending || updateLogement.isPending}
                  >
                    {(createLogement.isPending || updateLogement.isPending) ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {editingLogement ? "Enregistrer les modifications" : "Créer le logement"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {filteredLogements.length > 0 ? (
            <DataTable
              columns={[
                { key: "nom", header: "Nom" },
                {
                  key: "residence",
                  header: "Résidence",
                  render: (item: LogementWithResidence) => item.residences?.nom || "N/A"
                },
                {
                  key: "prix_nuit",
                  header: "Prix/nuit",
                  render: (item: LogementWithResidence) => <span className="font-medium">{formatXOF(item.prix_nuit)}</span>
                },
                {
                  key: "statut",
                  header: "Statut",
                  render: (item: LogementWithResidence) => (
                    <StatusBadge variant={getStatusVariant(item.statut)}>
                      {item.statut}
                    </StatusBadge>
                  )
                },
                {
                  key: "actions",
                  header: "",
                  className: "text-right",
                  render: (item: LogementWithResidence) => (
                    canManageLogement(item) ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingLogement(item);
                            setLogementForm({
                              nom: item.nom || "",
                              residence_id: item.residence_id || "",
                              prix_nuit: item.prix_nuit ? String(item.prix_nuit) : "",
                              statut: item.statut || "Disponible",
                            });
                            setOpenLogementDialog(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => initiateDeleteLogement(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : null
                  )
                },
              ]}
              data={filteredLogements}
            />
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <Home className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucun logement pour le moment</p>
              <p className="text-sm text-muted-foreground mt-1">Ajoutez votre premier logement pour commencer</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <PasswordConfirmationDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
        onConfirm={handleConfirmDelete}
        title={deleteType === "residence" ? "Supprimer la résidence" : "Supprimer le logement"}
        description={`Cette action est irréversible. Entrez votre mot de passe pour confirmer la suppression de ${deleteType === "residence" ? "cette résidence et tous ses logements" : "ce logement"}.`}
      />
    </div>
  );
}
