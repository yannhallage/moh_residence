import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { 
  FileText, 
  Search,
  Loader2,
  Download,
  Trash2,
  MoreHorizontal
} from "lucide-react";
import { useFactures, useDeleteFacture, FactureWithDetails } from "@/hooks/useFactures";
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
import { useProfile } from "@/hooks/useProfile";
import { useLogements } from "@/hooks/useLogements";
import { format, isWithinInterval } from "date-fns";
import { fr } from "date-fns/locale";
import { formatXOF } from "@/lib/currency";
import { generateReservationPdf } from "@/lib/generateReservationPdf";
import { DateRange } from "react-day-picker";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export default function HistoriqueBons() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [factureToDelete, setFactureToDelete] = useState<FactureWithDetails | null>(null);
  
  const { data: factures, isLoading } = useFactures();
  const { data: profile } = useProfile();
  const { data: logements } = useLogements();
  const deleteFacture = useDeleteFacture();

  const filteredFactures = factures?.filter(f => {
    const clientNom = f.reservations?.clients?.nom || "";
    const logementNom = f.reservations?.logements?.nom || "";
    const matchesSearch = clientNom.toLowerCase().includes(search.toLowerCase()) ||
                          logementNom.toLowerCase().includes(search.toLowerCase()) ||
                          String(f.numero_facture).includes(search);
    
    let matchesDateRange = true;
    if (dateRange?.from) {
      const emissionDate = new Date(f.date_emission);
      if (dateRange.to) {
        matchesDateRange = isWithinInterval(emissionDate, { start: dateRange.from, end: dateRange.to });
      } else {
        matchesDateRange = emissionDate >= dateRange.from;
      }
    }
    
    return matchesSearch && matchesDateRange;
  }) || [];

  const handleRegeneratePdf = async (facture: FactureWithDetails) => {
    if (!facture.reservation_id) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de régénérer le bon : réservation introuvable.",
      });
      return;
    }

    try {
      // Fetch full reservation data
      const { data: reservation, error } = await supabase
        .from("reservations")
        .select(`
          *,
          clients(nom),
          logements(nom)
        `)
        .eq("id", facture.reservation_id)
        .single();

      if (error || !reservation) {
        throw new Error("Réservation introuvable");
      }

      const logement = logements?.find(l => l.id === reservation.logement_id);

      await generateReservationPdf({
        numeroFacture: facture.numero_facture,
        clientNom: reservation.clients?.nom || "Client inconnu",
        dateEntree: reservation.date_entree,
        dateSortie: reservation.date_sortie,
        prixJournalier: reservation.prix_journalier || 0,
        montantTotal: reservation.montant_total || 0,
        montantAvance: reservation.montant_avance || 0,
        logementNom: reservation.logements?.nom || "Logement inconnu",
        residenceNom: logement?.residences?.nom,
        entrepriseNom: profile?.company_name || undefined,
        entrepriseAdresse: profile?.company_address || undefined,
        entrepriseSiret: profile?.company_siret || undefined,
        conditionsGenerales: profile?.conditions_generales || undefined,
        logoUrl: profile?.logo_url || undefined,
      });

      toast({
        title: "Bon régénéré",
        description: `Le bon N° ${String(facture.numero_facture).padStart(6, "0")} a été téléchargé.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de régénérer le bon de réservation.",
      });
    }
  };

  const handleDeleteFacture = async () => {
    if (!factureToDelete) return;
    
    try {
      await deleteFacture.mutateAsync(factureToDelete.id);
      toast({
        title: "Bon supprimé",
        description: `Le bon N° ${String(factureToDelete.numero_facture).padStart(6, "0")} a été supprimé.`,
      });
      setFactureToDelete(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de supprimer le bon.",
      });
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
        title="Historique des bons" 
        description="Consultez l'historique de tous les bons de réservation générés"
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par numéro, client ou logement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <DateRangePicker
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          placeholder="Période d'émission"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <FileText className="h-4 w-4" />
            Total des bons
          </div>
          <p className="text-2xl font-semibold">{factures?.length || 0}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <FileText className="h-4 w-4" />
            Bons affichés
          </div>
          <p className="text-2xl font-semibold">{filteredFactures.length}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <FileText className="h-4 w-4" />
            Montant total
          </div>
          <p className="text-2xl font-semibold">
            {formatXOF(filteredFactures.reduce((sum, f) => sum + (f.reservations?.montant_total || 0), 0))}
          </p>
        </div>
      </div>

      {/* Table */}
      {filteredFactures.length > 0 ? (
        <DataTable
          columns={[
            {
              key: "numero",
              header: "N° Bon",
              render: (item: FactureWithDetails) => (
                <span className="font-mono font-medium">
                  {String(item.numero_facture).padStart(6, "0")}
                </span>
              )
            },
            {
              key: "date",
              header: "Date d'émission",
              render: (item: FactureWithDetails) => (
                format(new Date(item.date_emission), "dd MMM yyyy 'à' HH:mm", { locale: fr })
              )
            },
            {
              key: "client",
              header: "Client",
              render: (item: FactureWithDetails) => item.reservations?.clients?.nom || "N/A"
            },
            {
              key: "logement",
              header: "Logement",
              render: (item: FactureWithDetails) => item.reservations?.logements?.nom || "N/A"
            },
            {
              key: "montant",
              header: "Montant",
              render: (item: FactureWithDetails) => (
                <span className="font-medium text-primary">
                  {formatXOF(item.reservations?.montant_total || 0)}
                </span>
              )
            },
            {
              key: "actions",
              header: "",
              className: "text-right",
              render: (item: FactureWithDetails) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleRegeneratePdf(item)}>
                      <Download className="h-4 w-4 mr-2" />
                      Télécharger
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setFactureToDelete(item)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            },
          ]}
          data={filteredFactures}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Aucun bon de réservation généré</p>
          <p className="text-sm text-muted-foreground mt-1">
            Les bons apparaîtront ici après avoir été générés depuis le module Réservations
          </p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!factureToDelete} onOpenChange={() => setFactureToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce bon ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le bon N° {factureToDelete ? String(factureToDelete.numero_facture).padStart(6, "0") : ""} ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFacture}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
