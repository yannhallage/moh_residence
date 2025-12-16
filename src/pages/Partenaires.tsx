import { useState } from "react";
import { z } from "zod";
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
  CalendarCheck,
  Loader2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { usePartenaires, useCreatePartenaire, PartenaireWithStats } from "@/hooks/usePartenaires";
import { formatXOF } from "@/lib/currency";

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
  const [selectedPartenaire, setSelectedPartenaire] = useState<PartenaireWithStats | null>(null);
  const [partenaireForm, setPartenaireForm] = useState({
    nom: "",
    contact: "",
    type_commission: "pourcentage",
    taux_commission: "",
  });

  const { data: partenaires, isLoading } = usePartenaires();
  const createPartenaire = useCreatePartenaire();

  const totalCA = partenaires?.reduce((sum, p) => sum + p.caGenere, 0) || 0;
  const totalCommissionDue = partenaires?.reduce((sum, p) => sum + p.commissionDue, 0) || 0;
  const totalCommissionPayee = partenaires?.reduce((sum, p) => sum + p.commissionPayee, 0) || 0;
  const commissionEnAttente = totalCommissionDue - totalCommissionPayee;

  const filteredPartenaires = partenaires?.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    (p.contact?.toLowerCase().includes(search.toLowerCase()) || false)
  ) || [];

  const handleAddPartenaire = async () => {
    try {
      // Validate form data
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
              key: "statut", 
              header: "Statut",
              render: (item: PartenaireWithStats) => {
                const reste = item.commissionDue - item.commissionPayee;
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
              header: "",
              className: "text-right",
              render: (item: PartenaireWithStats) => (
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
      ) : (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Handshake className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Aucun partenaire pour le moment</p>
          <p className="text-sm text-muted-foreground mt-1">Ajoutez votre premier partenaire pour commencer</p>
        </div>
      )}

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
                  <p className="text-sm text-muted-foreground">{selectedPartenaire.contact || "-"}</p>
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
                    <p className="font-semibold text-sm">{formatXOF(selectedPartenaire.commissionDue)}</p>
                  </div>
                  <div className="bg-success/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Payée</p>
                    <p className="font-semibold text-success text-sm">{formatXOF(selectedPartenaire.commissionPayee)}</p>
                  </div>
                  <div className="bg-warning/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Restant</p>
                    <p className="font-semibold text-warning text-sm">
                      {formatXOF(selectedPartenaire.commissionDue - selectedPartenaire.commissionPayee)}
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
              <Button onClick={() => {
                toast({ title: "Commission marquée comme payée", description: `La commission de ${selectedPartenaire.nom} a été mise à jour.` });
                setSelectedPartenaire(null);
              }}>
                Marquer comme payé
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
