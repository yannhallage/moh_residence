import { useState, useEffect } from "react";
import { z } from "zod";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Search, 
  Handshake,
  Wallet,
  CheckCircle,
  Clock,
  CalendarCheck,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { usePartenaires, useCreatePartenaire, useUpdatePartenaire, useDeletePartenaire, useRecordCommissionPayment, usePartenaireCommissionPaiements, PartenaireWithStats } from "@/hooks/usePartenaires";
import { formatXOF } from "@/lib/currency";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { PasswordConfirmationDialog } from "@/components/ui/password-confirmation-dialog";

// Validation schema for partner forms
const partenaireSchema = z.object({
  nom: z.string().min(1, "Le nom est obligatoire").max(255, "Le nom est trop long (max 255 caractères)"),
  contact: z.string().max(255, "Contact trop long (max 255 caractères)").optional().or(z.literal('')),
  type_commission: z.enum(["pourcentage", "fixe"]),
  taux_commission: z.string().min(1, "Le taux de commission est obligatoire")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, "Le taux doit être un nombre positif")
});

export default function Partenaires() {
  const [search, setSearch] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedPartenaire, setSelectedPartenaire] = useState<PartenaireWithStats | null>(null);
  const [partenaireToEdit, setPartenaireToEdit] = useState<PartenaireWithStats | null>(null);
  const [partenaireToDelete, setPartenaireToDelete] = useState<PartenaireWithStats | null>(null);
  const [partenaireForm, setPartenaireForm] = useState({
    nom: "",
    contact: "",
    type_commission: "pourcentage",
    taux_commission: "",
  });
  const [editForm, setEditForm] = useState({
    nom: "",
    contact: "",
    type_commission: "pourcentage",
    taux_commission: "",
  });
  const [paymentMontant, setPaymentMontant] = useState("");
  const [paymentComment, setPaymentComment] = useState("");

  const { data: partenaires, isLoading } = usePartenaires();
  const createPartenaire = useCreatePartenaire();
  const updatePartenaire = useUpdatePartenaire();
  const deletePartenaire = useDeletePartenaire();
  const recordCommissionPayment = useRecordCommissionPayment();
  const commissionPaiementsQuery = usePartenaireCommissionPaiements(selectedPartenaire?.id ?? null);
  const { permissions } = useRolePermissions();

  const totalCA = partenaires?.reduce((sum, p) => sum + p.caGenere, 0) || 0;
  const totalCommissionDue = partenaires?.reduce((sum, p) => sum + p.commissionDue, 0) || 0;
  const totalCommissionPayee = partenaires?.reduce((sum, p) => sum + p.commissionPayee, 0) || 0;
  const commissionEnAttente =
    partenaires?.reduce((sum, p) => sum + p.commissionRestant, 0) || 0;

  const filteredPartenaires = partenaires?.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    (p.contact?.toLowerCase().includes(search.toLowerCase()) || false)
  ) || [];

  useEffect(() => {
    if (!selectedPartenaire) {
      setPaymentMontant("");
      setPaymentComment("");
      return;
    }
    const restant = selectedPartenaire.commissionRestant;
    setPaymentMontant(restant > 0 ? String(restant) : "");
    setPaymentComment("");
  }, [selectedPartenaire]);

  const handleAddPartenaire = async () => {
    try {
      partenaireSchema.parse(partenaireForm);
      
      await createPartenaire.mutateAsync({
        nom: partenaireForm.nom.trim(),
        contact: partenaireForm.contact?.trim() || null,
        type_commission: partenaireForm.type_commission,
        taux_commission: parseFloat(partenaireForm.taux_commission),
      });
      toast({ title: "Partenaire ajouté", description: "Le nouveau partenaire a été enregistré avec succès." });
      setOpenDialog(false);
      setPartenaireForm({ nom: "", contact: "", type_commission: "pourcentage", taux_commission: "" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ variant: "destructive", title: "Erreur de validation", description: error.errors[0].message });
        return;
      }
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter le partenaire." });
    }
  };

  const handleEditPartenaire = (partenaire: PartenaireWithStats) => {
    setPartenaireToEdit(partenaire);
    setEditForm({
      nom: partenaire.nom,
      contact: partenaire.contact || "",
      type_commission: partenaire.type_commission,
      taux_commission: String(partenaire.taux_commission),
    });
    setEditDialog(true);
  };

  const handleUpdatePartenaire = async () => {
    if (!partenaireToEdit) return;
    
    try {
      partenaireSchema.parse(editForm);
      
      await updatePartenaire.mutateAsync({
        id: partenaireToEdit.id,
        nom: editForm.nom.trim(),
        contact: editForm.contact?.trim() || null,
        type_commission: editForm.type_commission,
        taux_commission: parseFloat(editForm.taux_commission),
      });
      toast({ title: "Partenaire modifié", description: "Les informations ont été mises à jour." });
      setEditDialog(false);
      setPartenaireToEdit(null);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ variant: "destructive", title: "Erreur de validation", description: error.errors[0].message });
        return;
      }
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de modifier le partenaire." });
    }
  };

  const handleDeletePartenaire = async () => {
    if (!partenaireToDelete) return;
    try {
      await deletePartenaire.mutateAsync(partenaireToDelete.id);
      toast({ title: "Partenaire supprimé", description: "Le partenaire a été supprimé avec succès." });
      setDeleteDialog(false);
      setPartenaireToDelete(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de supprimer le partenaire." });
    }
  };

  const handleRecordCommissionPayment = () => {
    if (!selectedPartenaire) return;
    const restant = selectedPartenaire.commissionRestant;
    const normalized = paymentMontant.trim().replace(/\s/g, "").replace(",", ".");
    const parsed = parseFloat(normalized);
    if (isNaN(parsed) || parsed <= 0) {
      toast({
        variant: "destructive",
        title: "Montant invalide",
        description: "Indiquez un montant en FCFA supérieur à zéro.",
      });
      return;
    }
    const montant = Math.round(parsed);
    if (montant > restant) {
      toast({
        variant: "destructive",
        title: "Montant trop élevé",
        description: `Le reste à payer est de ${formatXOF(restant)}.`,
      });
      return;
    }

    recordCommissionPayment.mutate(
      {
        partenaire: selectedPartenaire,
        montant,
        commentaire: paymentComment.trim() || null,
      },
      {
        onSuccess: () => {
          toast({
            title: "Versement enregistré",
            description: `Paiement de ${formatXOF(montant)} pour ${selectedPartenaire.nom}.`,
          });
          setSelectedPartenaire(null);
        },
        onError: (err) => {
          const message =
            err instanceof Error ? err.message : "Impossible d'enregistrer le versement.";
          toast({
            variant: "destructive",
            title: "Erreur",
            description: message,
          });
        },
      }
    );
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
        title="Partenaires" 
        description="Gérez vos partenaires et commissions"
      >
        {permissions.canCreatePartenaire && (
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
                  <Label htmlFor="nom">Nom du partenaire *</Label>
                  <Input 
                    id="nom" 
                    placeholder="Ex: Booking.com"
                    value={partenaireForm.nom}
                    onChange={(e) => setPartenaireForm({ ...partenaireForm, nom: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact</Label>
                  <Input 
                    id="contact" 
                    placeholder="Email ou téléphone"
                    value={partenaireForm.contact}
                    onChange={(e) => setPartenaireForm({ ...partenaireForm, contact: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type de commission *</Label>
                  <Select 
                    value={partenaireForm.type_commission}
                    onValueChange={(value) => setPartenaireForm({ ...partenaireForm, type_commission: value })}
                  >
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
                    <Label htmlFor="commission">
                      {partenaireForm.type_commission === "pourcentage" ? "Taux de commission (%) *" : "Montant fixe (FCFA) *"}
                    </Label>
                  <Input 
                    id="commission" 
                    type="number"
                    placeholder={partenaireForm.type_commission === "pourcentage" ? "Ex: 15" : "Ex: 50"}
                    value={partenaireForm.taux_commission}
                    onChange={(e) => setPartenaireForm({ ...partenaireForm, taux_commission: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpenDialog(false)}>
                  Annuler
                </Button>
                <Button onClick={handleAddPartenaire} disabled={createPartenaire.isPending}>
                  {createPartenaire.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Ajouter
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Handshake className="h-4 w-4" />
            Partenaires actifs
          </div>
          <p className="text-2xl font-semibold">{partenaires?.length || 0}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Wallet className="h-4 w-4" />
            CA généré
          </div>
          <p className="text-xl font-semibold">{formatXOF(totalCA)}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-success mb-1">
            <CheckCircle className="h-4 w-4" />
            Commissions payées
          </div>
          <p className="text-xl font-semibold">{formatXOF(totalCommissionPayee)}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-warning mb-1">
            <Clock className="h-4 w-4" />
            En attente
          </div>
          <p className="text-xl font-semibold">{formatXOF(commissionEnAttente)}</p>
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
      {filteredPartenaires.length > 0 ? (
        <DataTable
          columns={[
            { 
              key: "nom", 
              header: "Partenaire",
              render: (item: PartenaireWithStats) => (
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Handshake className="h-4 w-4 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium">{item.nom}</p>
                    <p className="text-sm text-muted-foreground">{item.contact || "-"}</p>
                  </div>
                </div>
              )
            },
            { 
              key: "commission", 
              header: "Commission",
              render: (item: PartenaireWithStats) => (
                <div>
                  <p className="font-medium">
                    {item.type_commission === "pourcentage" ? `${item.taux_commission}%` : formatXOF(item.taux_commission)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.type_commission === "pourcentage" ? "Pourcentage" : "Montant fixe"}
                  </p>
                </div>
              )
            },
            { 
              key: "reservations", 
              header: "Réservations",
              render: (item: PartenaireWithStats) => (
                <div className="flex items-center gap-1.5">
                  <CalendarCheck className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{item.reservations}</span>
                </div>
              )
            },
            { 
              key: "caGenere", 
              header: "CA généré",
              render: (item: PartenaireWithStats) => <span className="font-medium">{formatXOF(item.caGenere)}</span>
            },
            { 
              key: "commissionDue", 
              header: "Commission due",
              render: (item: PartenaireWithStats) => <span className="font-medium">{formatXOF(item.commissionDue)}</span>
            },
            { 
              key: "commissionPayee", 
              header: "Commission payée",
              render: (item: PartenaireWithStats) => (
                <span className="font-medium text-success">{formatXOF(item.commissionPayee)}</span>
              )
            },
            { 
              key: "statut", 
              header: "Statut",
              render: (item: PartenaireWithStats) => {
                const reste = item.commissionRestant;
                if (reste === 0 && item.commissionDue > 0) {
                  return <StatusBadge variant="success">Payé</StatusBadge>;
                }
                if (reste > 0) {
                  return <StatusBadge variant="warning">{formatXOF(reste)} restant</StatusBadge>;
                }
                return <StatusBadge variant="default">Aucune</StatusBadge>;
              }
            },
            {
              key: "actions",
              header: "Actions",
              render: (item: PartenaireWithStats) => (
                (permissions.canEditPartenaire || permissions.canDeletePartenaire) ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {permissions.canEditPartenaire && (
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditPartenaire(item); }}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                      )}
                      {permissions.canDeletePartenaire && (
                        <DropdownMenuItem 
                          className="text-destructive" 
                          onClick={(e) => { e.stopPropagation(); setPartenaireToDelete(item); setDeleteDialog(true); }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 text-xs"
                    onClick={() => setSelectedPartenaire(item)}
                  >
                    Voir détails
                  </Button>
                )
              )
            },
          ]}
          data={filteredPartenaires}
          onRowClick={(item) => setSelectedPartenaire(item)}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Handshake className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Aucun partenaire pour le moment</p>
          <p className="text-sm text-muted-foreground mt-1">Ajoutez votre premier partenaire pour commencer</p>
        </div>
      )}

      {/* Partner Detail Dialog */}
      <Dialog open={!!selectedPartenaire} onOpenChange={() => setSelectedPartenaire(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails du partenaire</DialogTitle>
          </DialogHeader>
          {selectedPartenaire && (
            <div className="space-y-6 py-4">
              {(() => {
                const restant = selectedPartenaire.commissionRestant;
                const isPaye = restant <= 0 && selectedPartenaire.commissionDue > 0;

                return (
                  <>
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-lg bg-accent/10 flex items-center justify-center">
                        <Handshake className="h-6 w-6 text-accent" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{selectedPartenaire.nom}</h3>
                        <p className="text-sm text-muted-foreground">{selectedPartenaire.contact || "-"}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <StatusBadge variant={isPaye ? "success" : "warning"}>
                            {isPaye ? "Payé" : "Non payé"}
                          </StatusBadge>
                          {!isPaye && (
                            <p className="text-xs text-muted-foreground">
                              Montant restant :{" "}
                              <span className="font-medium text-warning">
                                {formatXOF(restant)}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Type de commission</p>
                        <p className="text-sm font-medium">
                          {selectedPartenaire.type_commission === "pourcentage" ? "Pourcentage" : "Montant fixe"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Valeur</p>
                        <p className="text-sm font-medium">
                          {selectedPartenaire.type_commission === "pourcentage" 
                            ? `${selectedPartenaire.taux_commission}%` 
                            : formatXOF(selectedPartenaire.taux_commission)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Réservations apportées</p>
                        <p className="text-sm font-medium">{selectedPartenaire.reservations}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">CA généré</p>
                        <p className="text-sm font-medium">{formatXOF(selectedPartenaire.caGenere)}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold">Commissions</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-secondary/50 rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground mb-1">Due</p>
                          <p className="font-semibold text-sm">
                            {formatXOF(selectedPartenaire.commissionDue)}
                          </p>
                        </div>
                        <div className="bg-success/10 rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground mb-1">Payée</p>
                          <p className="font-semibold text-success text-sm">
                            {formatXOF(selectedPartenaire.commissionPayee)}
                          </p>
                        </div>
                        <div className="bg-warning/10 rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground mb-1">Restant</p>
                          <p className="font-semibold text-warning text-sm">
                            {formatXOF(restant)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-border pt-4">
                      <h4 className="text-sm font-semibold">Historique des versements</h4>
                      {commissionPaiementsQuery.isLoading ? (
                        <div className="flex justify-center py-6">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : !commissionPaiementsQuery.data?.length ? (
                        <p className="text-sm text-muted-foreground">Aucun versement enregistré.</p>
                      ) : (
                        <ul className="max-h-48 space-y-2 overflow-y-auto rounded-md border border-border p-3 text-sm">
                          {commissionPaiementsQuery.data.map((row) => (
                            <li
                              key={row.id}
                              className="border-b border-border/60 pb-2 last:border-0 last:pb-0"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-medium text-success">
                                  {formatXOF(Number(row.montant))}
                                </span>
                                <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                                  {new Date(row.created_at).toLocaleString("fr-FR", {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  })}
                                </span>
                              </div>
                              {row.commentaire ? (
                                <p className="text-xs text-muted-foreground mt-1">{row.commentaire}</p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {restant > 0 && (
                      <div className="space-y-3 border-t border-border pt-4">
                        <h4 className="text-sm font-semibold">Enregistrer un versement</h4>
                        <div className="space-y-2">
                          <Label htmlFor="payment-montant">Montant du versement (FCFA)</Label>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                            <Input
                              id="payment-montant"
                              type="number"
                              min={1}
                              max={restant}
                              value={paymentMontant}
                              onChange={(e) => setPaymentMontant(e.target.value)}
                              className="sm:flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="shrink-0"
                              onClick={() => setPaymentMontant(String(restant))}
                            >
                              Solder tout ({formatXOF(restant)})
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Maximum : {formatXOF(restant)}. Vous pouvez saisir un montant inférieur pour un paiement partiel.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="payment-comment">Note (optionnel)</Label>
                          <Textarea
                            id="payment-comment"
                            placeholder="Référence virement, commentaire…"
                            value={paymentComment}
                            onChange={(e) => setPaymentComment(e.target.value)}
                            rows={2}
                            className="resize-none"
                          />
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPartenaire(null)}>
              Fermer
            </Button>
            {selectedPartenaire && selectedPartenaire.commissionRestant > 0 && (
              <Button
                onClick={handleRecordCommissionPayment}
                disabled={recordCommissionPayment.isPending}
              >
                {recordCommissionPayment.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Enregistrer le versement
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le partenaire</DialogTitle>
            <DialogDescription>
              Modifiez les informations du partenaire.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-nom">Nom du partenaire *</Label>
              <Input 
                id="edit-nom" 
                placeholder="Ex: Booking.com"
                value={editForm.nom}
                onChange={(e) => setEditForm({ ...editForm, nom: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contact">Contact</Label>
              <Input 
                id="edit-contact" 
                placeholder="Email ou téléphone"
                value={editForm.contact}
                onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Type de commission *</Label>
              <Select 
                value={editForm.type_commission}
                onValueChange={(value) => setEditForm({ ...editForm, type_commission: value })}
              >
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
                <Label htmlFor="edit-commission">
                  {editForm.type_commission === "pourcentage" ? "Taux de commission (%) *" : "Montant fixe (FCFA) *"}
                </Label>
              <Input 
                id="edit-commission" 
                type="number"
                placeholder={editForm.type_commission === "pourcentage" ? "Ex: 15" : "Ex: 50"}
                value={editForm.taux_commission}
                onChange={(e) => setEditForm({ ...editForm, taux_commission: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdatePartenaire} disabled={updatePartenaire.isPending}>
              {updatePartenaire.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <PasswordConfirmationDialog
        open={deleteDialog}
        onOpenChange={setDeleteDialog}
        onConfirm={handleDeletePartenaire}
        title="Supprimer le partenaire"
        description={`Êtes-vous sûr de vouloir supprimer le partenaire "${partenaireToDelete?.nom}" ? Cette action est irréversible.`}
      />
    </div>
  );
}
