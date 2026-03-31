import { useState, useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateRangePicker } from "@/components/ui/date-range-picker";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Search, 
  Calendar,
  Clock,
  RefreshCw,
  ArrowRight,
  X,
  Loader2,
  List,
  CalendarDays,
  MoreHorizontal,
  FileText,
  ArrowRightFromLine,
  RotateCcw,
  Ban,
  Pencil,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Undo2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useReservations, useCreateReservation, useUpdateReservation, useRevertExtension, ReservationWithDetails } from "@/hooks/useReservations";
import { useClients } from "@/hooks/useClients";
import { useLogements } from "@/hooks/useLogements";
import { usePartenaires } from "@/hooks/usePartenaires";
import { useCreateFacture } from "@/hooks/useFactures";
import { useProfile } from "@/hooks/useProfile";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { differenceInDays, format, isWithinInterval, startOfMonth, endOfMonth } from "date-fns";
import { fr } from "date-fns/locale";
import { ReservationCalendar } from "@/components/reservations/ReservationCalendar";
import { formatXOF } from "@/lib/currency";
import { generateReservationPdf } from "@/lib/generateReservationPdf";
import { DateRange } from "react-day-picker";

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
  const now = new Date();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [logementFilter, setLogementFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(now),
    to: endOfMonth(now),
  });

  // Current month label for display
  const currentMonthLabel = format(now, "MMMM yyyy", { locale: fr });
  const currentMonthDisplay = currentMonthLabel.charAt(0).toUpperCase() + currentMonthLabel.slice(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<ReservationWithDetails | null>(null);
  const [editingReservation, setEditingReservation] = useState<ReservationWithDetails | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [reservationForm, setReservationForm] = useState({
    client_id: "",
    logement_id: "",
    date_entree: "",
    date_sortie: "",
    partenaire_id: "",
    prix_journalier: "",
    montant_avance: "",
  });
  const [editForm, setEditForm] = useState({
    client_id: "",
    logement_id: "",
    date_entree: "",
    date_sortie: "",
    partenaire_id: "",
    prix_journalier: "",
    montant_avance: "",
  });
  
  // Extension dialog state
  const [openExtendDialog, setOpenExtendDialog] = useState(false);
  const [extendingReservation, setExtendingReservation] = useState<ReservationWithDetails | null>(null);
  const [extendForm, setExtendForm] = useState({
    nouvelle_date_sortie: "",
    prix_journalier_extension: "",
  });

  // Reschedule (Reporter) dialog state
  const [openRescheduleDialog, setOpenRescheduleDialog] = useState(false);
  const [reschedulingReservation, setReschedulingReservation] = useState<ReservationWithDetails | null>(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    nouvelle_date_entree: "",
    nouvelle_date_sortie: "",
  });

  // Extensions summary toggle
  const [showExtensionsSummary, setShowExtensionsSummary] = useState(false);

  // Calculate duration and total amount for new reservation
  const dureeReservation = reservationForm.date_entree && reservationForm.date_sortie
    ? differenceInDays(new Date(reservationForm.date_sortie), new Date(reservationForm.date_entree))
    : 0;
  const montantTotalCalcule = dureeReservation > 0 && reservationForm.prix_journalier
    ? dureeReservation * parseFloat(reservationForm.prix_journalier)
    : 0;

  // Calculate duration and total amount for edit form
  const dureeEdit = editForm.date_entree && editForm.date_sortie
    ? differenceInDays(new Date(editForm.date_sortie), new Date(editForm.date_entree))
    : 0;
  const montantTotalEdit = dureeEdit > 0 && editForm.prix_journalier
    ? dureeEdit * parseFloat(editForm.prix_journalier)
    : 0;

  // Calculate extension duration and additional cost
  const dureeExtension = extendingReservation && extendForm.nouvelle_date_sortie
    ? differenceInDays(new Date(extendForm.nouvelle_date_sortie), new Date(extendingReservation.date_sortie))
    : 0;
  const prixExtension = extendForm.prix_journalier_extension 
    ? parseFloat(extendForm.prix_journalier_extension) 
    : (extendingReservation?.prix_journalier || 0);
  const coutSupplementaire = dureeExtension > 0 ? dureeExtension * prixExtension : 0;

  // Calculate reschedule duration
  const dureeReschedule = rescheduleForm.nouvelle_date_entree && rescheduleForm.nouvelle_date_sortie
    ? differenceInDays(new Date(rescheduleForm.nouvelle_date_sortie), new Date(rescheduleForm.nouvelle_date_entree))
    : 0;

  const { data: reservations, isLoading } = useReservations();
  const { data: clients } = useClients();
  const { data: logements } = useLogements();
  const { data: partenaires } = usePartenaires();
  const { data: profile } = useProfile();
  const { permissions } = useRolePermissions();
  const createReservation = useCreateReservation();
  const updateReservation = useUpdateReservation();
  const revertExtension = useRevertExtension();
  const createFacture = useCreateFacture();

  const filteredReservations = useMemo(() => {
    if (!reservations) return [];
    
    return reservations.filter(r => {
      const matchesSearch = (r.clients?.nom?.toLowerCase().includes(search.toLowerCase()) || false) ||
                            (r.logements?.nom?.toLowerCase().includes(search.toLowerCase()) || false);
      const matchesStatus = statusFilter === "all" || r.statut === statusFilter;
      const matchesLogement = logementFilter === "all" || r.logement_id === logementFilter;
      
      // Date range filter
      let matchesDateRange = true;
      if (dateRange?.from) {
        const entryDate = new Date(r.date_entree);
        if (dateRange.to) {
          matchesDateRange = isWithinInterval(entryDate, { start: dateRange.from, end: dateRange.to });
        } else {
          matchesDateRange = entryDate >= dateRange.from;
        }
      }
      
      return matchesSearch && matchesStatus && matchesLogement && matchesDateRange;
    });
  }, [reservations, search, statusFilter, logementFilter, dateRange]);

  const handleCreateReservation = async () => {
    const champsManquants: string[] = [];
    if (!reservationForm.client_id) champsManquants.push("Client");
    if (!reservationForm.logement_id) champsManquants.push("Logement");
    if (!reservationForm.date_entree) champsManquants.push("Date d'entrée");
    if (!reservationForm.date_sortie) champsManquants.push("Date de sortie");
    if (!reservationForm.prix_journalier) champsManquants.push("Prix journalier");

    if (champsManquants.length > 0) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: `Champ(s) obligatoire(s) manquant(s) : ${champsManquants.join(", ")}.`,
      });
      return;
    }

    const prixJournalier = parseFloat(reservationForm.prix_journalier);
    if (isNaN(prixJournalier) || prixJournalier <= 0) {
      toast({ variant: "destructive", title: "Erreur", description: "Le prix journalier doit être un nombre positif." });
      return;
    }

    const montantAvance = reservationForm.montant_avance ? parseFloat(reservationForm.montant_avance) : 0;
    const clientName = clients?.find(c => c.id === reservationForm.client_id)?.nom;

    try {
      await createReservation.mutateAsync({
        client_id: reservationForm.client_id,
        logement_id: reservationForm.logement_id,
        date_entree: reservationForm.date_entree,
        date_sortie: reservationForm.date_sortie,
        partenaire_id: reservationForm.partenaire_id || null,
        montant_total: montantTotalCalcule,
        prix_journalier: prixJournalier,
        montant_avance: montantAvance,
        clientName,
      });
      toast({ title: "Réservation créée", description: "La réservation et l'entrée financière ont été enregistrées." });
      setOpenDialog(false);
      setReservationForm({ client_id: "", logement_id: "", date_entree: "", date_sortie: "", partenaire_id: "", prix_journalier: "", montant_avance: "" });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de créer la réservation." });
    }
  };

  const handleOpenEdit = (reservation: ReservationWithDetails) => {
    setEditingReservation(reservation);
    setEditForm({
      client_id: reservation.client_id || "",
      logement_id: reservation.logement_id || "",
      date_entree: reservation.date_entree,
      date_sortie: reservation.date_sortie,
      partenaire_id: reservation.partenaire_id || "",
      prix_journalier: String(reservation.prix_journalier || 0),
      montant_avance: String((reservation as any).montant_avance || 0),
    });
    setOpenEditDialog(true);
  };

  const handleSaveEdit = async () => {
    if (!editingReservation) return;
    
    if (!editForm.client_id || !editForm.logement_id || !editForm.date_entree || !editForm.date_sortie || !editForm.prix_journalier) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez remplir tous les champs obligatoires." });
      return;
    }

    const prixJournalier = parseFloat(editForm.prix_journalier);
    if (isNaN(prixJournalier) || prixJournalier <= 0) {
      toast({ variant: "destructive", title: "Erreur", description: "Le prix journalier doit être un nombre positif." });
      return;
    }

    const montantAvance = editForm.montant_avance ? parseFloat(editForm.montant_avance) : 0;

    try {
      await updateReservation.mutateAsync({
        id: editingReservation.id,
        client_id: editForm.client_id,
        logement_id: editForm.logement_id,
        date_entree: editForm.date_entree,
        date_sortie: editForm.date_sortie,
        partenaire_id: editForm.partenaire_id || null,
        montant_total: montantTotalEdit,
        prix_journalier: prixJournalier,
        montant_avance: montantAvance,
        clientName: editingReservation.clients?.nom,
        actionType: 'update',
      });
      toast({ title: "Réservation modifiée", description: "La réservation et l'entrée financière ont été mises à jour." });
      setOpenEditDialog(false);
      setEditingReservation(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de modifier la réservation." });
    }
  };

  const handleOpenExtend = (reservation: ReservationWithDetails) => {
    setExtendingReservation(reservation);
    setExtendForm({
      nouvelle_date_sortie: "",
      prix_journalier_extension: String(reservation.prix_journalier || 0),
    });
    setOpenExtendDialog(true);
  };

  const handleExtendReservation = async () => {
    if (!extendingReservation || !extendForm.nouvelle_date_sortie) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez sélectionner une nouvelle date de sortie." });
      return;
    }

    const nouvelleDateSortie = new Date(extendForm.nouvelle_date_sortie);
    const ancienneDateSortie = new Date(extendingReservation.date_sortie);
    
    if (nouvelleDateSortie <= ancienneDateSortie) {
      toast({ variant: "destructive", title: "Erreur", description: "La nouvelle date de sortie doit être postérieure à l'ancienne." });
      return;
    }

    try {
      // Store original dates if this is the first extension
      const dateEntreeInitiale = extendingReservation.date_entree_initiale || extendingReservation.date_entree;
      const dateSortieInitiale = extendingReservation.date_sortie_initiale || extendingReservation.date_sortie;
      const montantTotalInitial = extendingReservation.montant_total_initial || extendingReservation.montant_total;

      const nouveauMontantTotal = (extendingReservation.montant_total || 0) + coutSupplementaire;

      await updateReservation.mutateAsync({
        id: extendingReservation.id,
        date_sortie: extendForm.nouvelle_date_sortie,
        montant_total: nouveauMontantTotal,
        statut: "Prolongée",
        date_entree_initiale: dateEntreeInitiale,
        date_sortie_initiale: dateSortieInitiale,
        montant_total_initial: montantTotalInitial,
        clientName: extendingReservation.clients?.nom,
        actionType: 'extend',
      });
      
      toast({ 
        title: "Séjour prolongé", 
        description: `La réservation a été prolongée jusqu'au ${format(nouvelleDateSortie, "dd/MM/yyyy")}. Coût supplémentaire: ${formatXOF(coutSupplementaire)}` 
      });
      setOpenExtendDialog(false);
      setExtendingReservation(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de prolonger la réservation." });
    }
  };

  const handleOpenReschedule = (reservation: ReservationWithDetails) => {
    setReschedulingReservation(reservation);
    setRescheduleForm({
      nouvelle_date_entree: "",
      nouvelle_date_sortie: "",
    });
    setOpenRescheduleDialog(true);
  };

  const handleRescheduleReservation = async () => {
    if (!reschedulingReservation || !rescheduleForm.nouvelle_date_entree || !rescheduleForm.nouvelle_date_sortie) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez sélectionner les nouvelles dates." });
      return;
    }

    const nouvelleDateEntree = new Date(rescheduleForm.nouvelle_date_entree);
    const nouvelleDateSortie = new Date(rescheduleForm.nouvelle_date_sortie);
    
    if (nouvelleDateSortie <= nouvelleDateEntree) {
      toast({ variant: "destructive", title: "Erreur", description: "La date de sortie doit être postérieure à la date d'entrée." });
      return;
    }

    try {
      // Store original dates if this is the first reschedule
      const dateEntreeInitiale = reschedulingReservation.date_entree_initiale || reschedulingReservation.date_entree;
      const dateSortieInitiale = reschedulingReservation.date_sortie_initiale || reschedulingReservation.date_sortie;
      const montantTotalInitial = reschedulingReservation.montant_total_initial || reschedulingReservation.montant_total;

      // Recalculate total amount based on new duration
      const nouvelleDuree = differenceInDays(nouvelleDateSortie, nouvelleDateEntree);
      const nouveauMontantTotal = nouvelleDuree * (reschedulingReservation.prix_journalier || 0);

      await updateReservation.mutateAsync({
        id: reschedulingReservation.id,
        date_entree: rescheduleForm.nouvelle_date_entree,
        date_sortie: rescheduleForm.nouvelle_date_sortie,
        montant_total: nouveauMontantTotal,
        statut: "Reportée",
        date_entree_initiale: dateEntreeInitiale,
        date_sortie_initiale: dateSortieInitiale,
        montant_total_initial: montantTotalInitial,
        clientName: reschedulingReservation.clients?.nom,
        actionType: 'reschedule',
      });
      
      toast({ 
        title: "Réservation reportée", 
        description: `La réservation a été reportée du ${format(nouvelleDateEntree, "dd/MM/yyyy")} au ${format(nouvelleDateSortie, "dd/MM/yyyy")}.` 
      });
      setOpenRescheduleDialog(false);
      setReschedulingReservation(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de reporter la réservation." });
    }
  };

  const handleAction = async (action: string, reservation: ReservationWithDetails) => {
    let newStatus = reservation.statut;
    if (action === "annulée") newStatus = "Annulée";

    try {
      await updateReservation.mutateAsync({ 
        id: reservation.id, 
        statut: newStatus,
        clientName: reservation.clients?.nom,
        actionType: 'cancel',
      });
      toast({
        title: `Réservation ${action}`,
        description: `La réservation de ${reservation.clients?.nom} a été ${action.toLowerCase()}.`,
      });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de mettre à jour la réservation." });
    }
  };

  const handleRevertExtension = async (reservation: ReservationWithDetails) => {
    try {
      await revertExtension.mutateAsync(reservation.id);
      toast({
        title: "Réservation réinitialisée",
        description: `La réservation de ${reservation.clients?.nom} a été remise à ses dates initiales.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de réinitialiser la réservation.",
      });
    }
  };

  // Calculate extensions summary data
  const extensionsSummary = useMemo(() => {
    if (!reservations) return [];
    
    return reservations
      .filter(r => r.date_sortie_initiale && r.date_sortie_initiale !== r.date_sortie)
      .map(r => {
        const montantInitial = r.montant_total_initial || 0;
        const montantActuel = r.montant_total || 0;
        const coutSupplementaire = montantActuel - montantInitial;
        
        return {
          ...r,
          montantInitial,
          coutSupplementaire,
          dureeInitiale: differenceInDays(new Date(r.date_sortie_initiale!), new Date(r.date_entree_initiale || r.date_entree)),
          dureeActuelle: differenceInDays(new Date(r.date_sortie), new Date(r.date_entree)),
        };
      });
  }, [reservations]);

  const totalCoutSupplementaire = extensionsSummary.reduce((sum, r) => sum + r.coutSupplementaire, 0);

  const handleGeneratePdf = async (reservation: ReservationWithDetails) => {
    try {
      // Create a new invoice number
      const facture = await createFacture.mutateAsync(reservation.id);
      
      // Find the logement to get residence info
      const logement = logements?.find(l => l.id === reservation.logement_id);
      
      // Generate the PDF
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
        title: "Bon de réservation généré",
        description: `Le bon N° ${String(facture.numero_facture).padStart(6, "0")} a été téléchargé.`,
      });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de générer le bon de réservation." });
    }
  };

  const handleEventDrop = async (reservationId: string, newStart: Date, newEnd: Date) => {
    try {
      await updateReservation.mutateAsync({
        id: reservationId,
        date_entree: format(newStart, "yyyy-MM-dd"),
        date_sortie: format(newEnd, "yyyy-MM-dd"),
      });
      toast({
        title: "Réservation déplacée",
        description: `Nouvelles dates : ${format(newStart, "dd/MM/yyyy")} - ${format(newEnd, "dd/MM/yyyy")}`,
      });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de déplacer la réservation." });
    }
  };

  const handleEventClick = (reservation: ReservationWithDetails) => {
    setSelectedReservation(reservation);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalReservations = reservations?.length || 0;
  const confirmedCount = reservations?.filter(r => r.statut === "Confirmée").length || 0;
  const reportedCount = reservations?.filter(r => r.statut === "Reportée").length || 0;
  const cancelledCount = reservations?.filter(r => r.statut === "Annulée").length || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader 
          title="Réservations" 
          description={`Gérez les réservations de vos logements — ${currentMonthDisplay}`}
        >
          <div className="flex items-center gap-2">
            <DateRangePicker
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              placeholder="Filtrer par période"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDateRange({ from: startOfMonth(now), to: endOfMonth(now) })}
              className="whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Mois courant
            </Button>
          </div>
        </PageHeader>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          {permissions.canCreateReservation && (
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle réservation
              </Button>
            </DialogTrigger>
          )}
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer une réservation</DialogTitle>
              <DialogDescription>
                Enregistrez une nouvelle réservation pour un client.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Client *</Label>
                <Select 
                  value={reservationForm.client_id}
                  onValueChange={(value) => setReservationForm((prev) => ({ ...prev, client_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Logement *</Label>
                <Select 
                  value={reservationForm.logement_id}
                  onValueChange={(value) => setReservationForm((prev) => ({ ...prev, logement_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un logement" />
                  </SelectTrigger>
                  <SelectContent>
                    {logements?.map(l => (
                      <SelectItem key={l.id} value={l.id}>{l.nom} ({l.residences?.nom})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="entree">Date d'entrée *</Label>
                  <Input 
                    id="entree" 
                    type="date"
                    value={reservationForm.date_entree}
                    onChange={(e) => setReservationForm((prev) => ({ ...prev, date_entree: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortie">Date de sortie *</Label>
                  <Input 
                    id="sortie" 
                    type="date"
                    value={reservationForm.date_sortie}
                    onChange={(e) => setReservationForm((prev) => ({ ...prev, date_sortie: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Partenaire (optionnel)</Label>
                <Select 
                  value={reservationForm.partenaire_id}
                  onValueChange={(value) => setReservationForm((prev) => ({ ...prev, partenaire_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un partenaire" />
                  </SelectTrigger>
                  <SelectContent>
                    {partenaires?.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prix_journalier">Prix journalier (FCFA) *</Label>
                  <Input 
                    id="prix_journalier" 
                    type="number"
                    min="0"
                    placeholder="Ex: 25000"
                    value={reservationForm.prix_journalier}
                    onChange={(e) => setReservationForm((prev) => ({ ...prev, prix_journalier: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="montant_avance">Avance (FCFA)</Label>
                  <Input 
                    id="montant_avance" 
                    type="number"
                    min="0"
                    placeholder="Ex: 10000"
                    value={reservationForm.montant_avance}
                    onChange={(e) => setReservationForm((prev) => ({ ...prev, montant_avance: e.target.value }))}
                  />
                </div>
              </div>
              {dureeReservation > 0 && reservationForm.prix_journalier && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Durée du séjour</span>
                    <span className="font-medium">{dureeReservation} nuits</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Prix journalier</span>
                    <span className="font-medium">{formatXOF(parseFloat(reservationForm.prix_journalier))}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between">
                    <span className="font-medium">Montant total</span>
                    <span className="font-bold text-primary">{formatXOF(montantTotalCalcule)}</span>
                  </div>
                  {reservationForm.montant_avance && parseFloat(reservationForm.montant_avance) > 0 && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Avance versée</span>
                        <span className="font-medium text-success">{formatXOF(parseFloat(reservationForm.montant_avance))}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Reste à payer</span>
                        <span className="font-medium text-warning">{formatXOF(montantTotalCalcule - parseFloat(reservationForm.montant_avance))}</span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDialog(false)}>
                Annuler
              </Button>
              <Button onClick={handleCreateReservation} disabled={createReservation.isPending}>
                {createReservation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Créer la réservation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par client ou logement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <DateRangePicker
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          placeholder="Période"
        />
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
        <Select value={logementFilter} onValueChange={setLogementFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Logement" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les logements</SelectItem>
            {logements?.map(l => (
              <SelectItem key={l.id} value={l.id}>
                {l.nom} ({l.residences?.nom})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex border border-border rounded-md overflow-hidden">
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            className="rounded-none"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4 mr-1" />
            Liste
          </Button>
          <Button
            variant={viewMode === "calendar" ? "default" : "ghost"}
            size="sm"
            className="rounded-none"
            onClick={() => setViewMode("calendar")}
          >
            <CalendarDays className="h-4 w-4 mr-1" />
            Calendrier
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Calendar className="h-4 w-4" />
            Total
          </div>
          <p className="text-2xl font-semibold">{totalReservations}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-success mb-1">
            <Clock className="h-4 w-4" />
            Confirmées
          </div>
          <p className="text-2xl font-semibold">{confirmedCount}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-warning mb-1">
            <RefreshCw className="h-4 w-4" />
            Reportées
          </div>
          <p className="text-2xl font-semibold">{reportedCount}</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="flex items-center gap-2 text-sm text-destructive mb-1">
            <X className="h-4 w-4" />
            Annulées
          </div>
          <p className="text-2xl font-semibold">{cancelledCount}</p>
        </div>
      </div>

      {/* Extensions Summary */}
      {extensionsSummary.length > 0 && (
        <div className="bg-card rounded-lg border border-border">
          <button
            onClick={() => setShowExtensionsSummary(!showExtensionsSummary)}
            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">Récapitulatif des prolongations</p>
                <p className="text-sm text-muted-foreground">
                  {extensionsSummary.length} réservation{extensionsSummary.length > 1 ? 's' : ''} prolongée{extensionsSummary.length > 1 ? 's' : ''} • 
                  CA supplémentaire: <span className="font-semibold text-success">{formatXOF(totalCoutSupplementaire)}</span>
                </p>
              </div>
            </div>
            {showExtensionsSummary ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            )}
          </button>
          
          {showExtensionsSummary && (
            <div className="border-t border-border">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3 font-medium">Client</th>
                      <th className="text-left p-3 font-medium">Logement</th>
                      <th className="text-left p-3 font-medium">Dates initiales</th>
                      <th className="text-left p-3 font-medium">Nouvelles dates</th>
                      <th className="text-right p-3 font-medium">Durée +</th>
                      <th className="text-right p-3 font-medium">Montant initial</th>
                      <th className="text-right p-3 font-medium">Coût suppl.</th>
                      <th className="text-right p-3 font-medium">Nouveau total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extensionsSummary.map((ext) => (
                      <tr key={ext.id} className="border-t border-border hover:bg-muted/30">
                        <td className="p-3">{ext.clients?.nom || "N/A"}</td>
                        <td className="p-3">{ext.logements?.nom || "N/A"}</td>
                        <td className="p-3 text-muted-foreground">
                          {format(new Date(ext.date_entree_initiale || ext.date_entree), "dd/MM/yy")} → {format(new Date(ext.date_sortie_initiale!), "dd/MM/yy")}
                        </td>
                        <td className="p-3">
                          {format(new Date(ext.date_entree), "dd/MM/yy")} → {format(new Date(ext.date_sortie), "dd/MM/yy")}
                        </td>
                        <td className="p-3 text-right text-primary font-medium">
                          +{ext.dureeActuelle - ext.dureeInitiale} nuit{(ext.dureeActuelle - ext.dureeInitiale) > 1 ? 's' : ''}
                        </td>
                        <td className="p-3 text-right text-muted-foreground">{formatXOF(ext.montantInitial)}</td>
                        <td className="p-3 text-right text-success font-semibold">+{formatXOF(ext.coutSupplementaire)}</td>
                        <td className="p-3 text-right font-bold text-primary">{formatXOF(ext.montant_total || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-muted/50 border-t border-border">
                    <tr>
                      <td colSpan={6} className="p-3 text-right font-medium">Total des coûts supplémentaires:</td>
                      <td className="p-3 text-right font-bold text-success">{formatXOF(totalCoutSupplementaire)}</td>
                      <td className="p-3"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Content View */}
      {viewMode === "calendar" ? (
        <ReservationCalendar
          reservations={filteredReservations}
          onEventDrop={handleEventDrop}
          onEventClick={handleEventClick}
        />
      ) : filteredReservations.length > 0 ? (
        <DataTable
          columns={[
            { 
              key: "client", 
              header: "Client",
              render: (item: ReservationWithDetails) => item.clients?.nom || "N/A"
            },
            { 
              key: "logement", 
              header: "Logement",
              render: (item: ReservationWithDetails) => item.logements?.nom || "N/A"
            },
            { 
              key: "dates", 
              header: "Dates",
              render: (item: ReservationWithDetails) => {
                const hasExtension = (item as any).date_sortie_initiale && (item as any).date_sortie_initiale !== item.date_sortie;
                return (
                  <div className="text-sm">
                    <div className="flex items-center gap-1">
                      <span>{format(new Date(item.date_entree), "dd/MM/yyyy")}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <span>{format(new Date(item.date_sortie), "dd/MM/yyyy")}</span>
                    </div>
                    {hasExtension && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Initial: {format(new Date((item as any).date_entree_initiale || item.date_entree), "dd/MM")} → {format(new Date((item as any).date_sortie_initiale), "dd/MM")}
                      </div>
                    )}
                  </div>
                );
              }
            },
            { 
              key: "duree", 
              header: "Durée",
              render: (item: ReservationWithDetails) => {
                const duree = differenceInDays(new Date(item.date_sortie), new Date(item.date_entree));
                return `${duree} nuit${duree > 1 ? 's' : ''}`;
              }
            },
            { 
              key: "prix_journalier", 
              header: "Prix/nuit",
              render: (item: ReservationWithDetails) => formatXOF(item.prix_journalier || 0)
            },
            { 
              key: "montant_total", 
              header: "Montant total",
              render: (item: ReservationWithDetails) => (
                <span className="font-medium text-primary">{formatXOF(item.montant_total || 0)}</span>
              )
            },
            {
              key: "avance",
              header: "Avance",
              render: (item: ReservationWithDetails) => {
                const avance = (item as any).montant_avance || 0;
                return <span className="text-success">{formatXOF(avance)}</span>;
              }
            },
            {
              key: "reste",
              header: "Reste à payer",
              render: (item: ReservationWithDetails) => {
                const avance = (item as any).montant_avance || 0;
                const reste = (item.montant_total || 0) - avance;
                return (
                  <span className={reste > 0 ? "font-medium text-warning" : "text-success"}>
                    {formatXOF(reste)}
                  </span>
                );
              }
            },
            { 
              key: "statut", 
              header: "Statut",
              render: (item: ReservationWithDetails) => (
                <StatusBadge variant={getStatusVariant(item.statut) as any}>
                  {item.statut}
                </StatusBadge>
              )
            },
            { 
              key: "partenaire", 
              header: "Partenaire",
              render: (item: ReservationWithDetails) => item.partenaires?.nom || "-"
            },
            {
              key: "actions",
              header: "Actions",
              className: "text-right",
              render: (item: ReservationWithDetails) => (
                <div className="flex justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {permissions.canEditReservation && (
                        <DropdownMenuItem 
                          onClick={() => handleOpenEdit(item)}
                          disabled={item.statut === "Annulée"}
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                      )}
                      {permissions.canGeneratePdf && (
                        <DropdownMenuItem 
                          onClick={() => handleGeneratePdf(item)}
                          disabled={createFacture.isPending}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          Générer bon de réservation
                        </DropdownMenuItem>
                      )}
                      {(permissions.canExtendReservation || permissions.canRescheduleReservation) && <DropdownMenuSeparator />}
                      {permissions.canExtendReservation && (
                        <DropdownMenuItem 
                          onClick={() => handleOpenExtend(item)}
                          disabled={item.statut === "Annulée"}
                        >
                          <ArrowRightFromLine className="h-4 w-4 mr-2" />
                          Prolonger
                        </DropdownMenuItem>
                      )}
                      {permissions.canRescheduleReservation && (
                        <DropdownMenuItem 
                          onClick={() => handleOpenReschedule(item)}
                          disabled={item.statut === "Annulée"}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Reporter
                        </DropdownMenuItem>
                      )}
                      {permissions.canEditReservation && (item.date_sortie_initiale || item.date_entree_initiale) && (
                        <DropdownMenuItem 
                          onClick={() => handleRevertExtension(item)}
                          disabled={item.statut === "Annulée"}
                        >
                          <Undo2 className="h-4 w-4 mr-2" />
                          Réinitialiser
                        </DropdownMenuItem>
                      )}
                      {permissions.canCancelReservation && <DropdownMenuSeparator />}
                      {permissions.canCancelReservation && (
                        <DropdownMenuItem 
                          onClick={() => handleAction("annulée", item)}
                          disabled={item.statut === "Annulée"}
                          className="text-destructive focus:text-destructive"
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Annuler
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            },
          ]}
          data={filteredReservations}
        />
      ) : (
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Aucune réservation pour le moment</p>
          <p className="text-sm text-muted-foreground mt-1">Créez votre première réservation pour commencer</p>
        </div>
      )}

      {/* Reservation Detail Dialog */}
      <Dialog open={!!selectedReservation} onOpenChange={() => setSelectedReservation(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Détails de la réservation</DialogTitle>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Client</Label>
                  <p className="font-medium">{selectedReservation.clients?.nom || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Logement</Label>
                  <p className="font-medium">{selectedReservation.logements?.nom || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Date d'entrée</Label>
                  <p className="font-medium">{format(new Date(selectedReservation.date_entree), "dd/MM/yyyy")}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Date de sortie</Label>
                  <p className="font-medium">{format(new Date(selectedReservation.date_sortie), "dd/MM/yyyy")}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Durée</Label>
                  <p className="font-medium">
                    {differenceInDays(new Date(selectedReservation.date_sortie), new Date(selectedReservation.date_entree))} nuits
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Montant total</Label>
                  <p className="font-medium">{formatXOF(selectedReservation.montant_total)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Partenaire</Label>
                  <p className="font-medium">{selectedReservation.partenaires?.nom || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Statut</Label>
                  <StatusBadge variant={getStatusVariant(selectedReservation.statut) as any}>
                    {selectedReservation.statut}
                  </StatusBadge>
                </div>
              </div>
              
              {/* Extension history */}
              {(selectedReservation as any).date_sortie_initiale && (selectedReservation as any).date_sortie_initiale !== selectedReservation.date_sortie && (
                <div className="bg-info/10 border border-info/20 rounded-lg p-4">
                  <p className="text-sm font-medium text-info mb-2">Historique de prolongation</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Dates initiales:</span>{" "}
                      <span className="font-medium">
                        {format(new Date((selectedReservation as any).date_entree_initiale || selectedReservation.date_entree), "dd/MM/yyyy")} → {format(new Date((selectedReservation as any).date_sortie_initiale), "dd/MM/yyyy")}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Montant initial:</span>{" "}
                      <span className="font-medium">{formatXOF((selectedReservation as any).montant_total_initial || 0)}</span>
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleGeneratePdf(selectedReservation);
                  }}
                  disabled={createFacture.isPending}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Bon de réservation
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleOpenExtend(selectedReservation);
                    setSelectedReservation(null);
                  }}
                  disabled={selectedReservation.statut === "Annulée"}
                >
                  Prolonger
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleOpenReschedule(selectedReservation);
                    setSelectedReservation(null);
                  }}
                  disabled={selectedReservation.statut === "Annulée"}
                >
                  Reporter
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    handleAction("annulée", selectedReservation);
                    setSelectedReservation(null);
                  }}
                  disabled={selectedReservation.statut === "Annulée"}
                >
                  Annuler
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Reservation Dialog */}
      <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier la réservation</DialogTitle>
            <DialogDescription>
              Modifiez les informations de la réservation. L'entrée financière associée sera automatiquement mise à jour.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Client *</Label>
              <Select 
                value={editForm.client_id}
                onValueChange={(value) => setEditForm({ ...editForm, client_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un client" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Logement *</Label>
              <Select 
                value={editForm.logement_id}
                onValueChange={(value) => setEditForm({ ...editForm, logement_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un logement" />
                </SelectTrigger>
                <SelectContent>
                  {logements?.map(l => (
                    <SelectItem key={l.id} value={l.id}>{l.nom} ({l.residences?.nom})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_entree">Date d'entrée *</Label>
                <Input 
                  id="edit_entree" 
                  type="date"
                  value={editForm.date_entree}
                  onChange={(e) => setEditForm({ ...editForm, date_entree: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_sortie">Date de sortie *</Label>
                <Input 
                  id="edit_sortie" 
                  type="date"
                  value={editForm.date_sortie}
                  onChange={(e) => setEditForm({ ...editForm, date_sortie: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Partenaire (optionnel)</Label>
              <Select 
                value={editForm.partenaire_id}
                onValueChange={(value) => setEditForm({ ...editForm, partenaire_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un partenaire" />
                </SelectTrigger>
                <SelectContent>
                  {partenaires?.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_prix_journalier">Prix journalier (FCFA) *</Label>
                <Input 
                  id="edit_prix_journalier" 
                  type="number"
                  min="0"
                  placeholder="Ex: 25000"
                  value={editForm.prix_journalier}
                  onChange={(e) => setEditForm({ ...editForm, prix_journalier: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_montant_avance">Avance (FCFA)</Label>
                <Input 
                  id="edit_montant_avance" 
                  type="number"
                  min="0"
                  placeholder="Ex: 10000"
                  value={editForm.montant_avance}
                  onChange={(e) => setEditForm({ ...editForm, montant_avance: e.target.value })}
                />
              </div>
            </div>
            {dureeEdit > 0 && editForm.prix_journalier && (
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Durée du séjour</span>
                  <span className="font-medium">{dureeEdit} nuits</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Prix journalier</span>
                  <span className="font-medium">{formatXOF(parseFloat(editForm.prix_journalier))}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between">
                  <span className="font-medium">Montant total</span>
                  <span className="font-bold text-primary">{formatXOF(montantTotalEdit)}</span>
                </div>
                {editForm.montant_avance && parseFloat(editForm.montant_avance) > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Avance versée</span>
                      <span className="font-medium text-success">{formatXOF(parseFloat(editForm.montant_avance))}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reste à payer</span>
                      <span className="font-medium text-warning">{formatXOF(montantTotalEdit - parseFloat(editForm.montant_avance))}</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleSaveEdit} disabled={updateReservation.isPending}>
              {updateReservation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extension Dialog */}
      <Dialog open={openExtendDialog} onOpenChange={setOpenExtendDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Prolonger le séjour</DialogTitle>
            <DialogDescription>
              Étendez la durée de la réservation de {extendingReservation?.clients?.nom}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Current reservation info */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">Réservation actuelle</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Entrée:</span>{" "}
                  <span className="font-medium">
                    {extendingReservation && format(new Date(extendingReservation.date_entree), "dd/MM/yyyy")}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Sortie:</span>{" "}
                  <span className="font-medium">
                    {extendingReservation && format(new Date(extendingReservation.date_sortie), "dd/MM/yyyy")}
                  </span>
                </div>
              </div>
              {/* Show original dates if already extended */}
              {extendingReservation && (extendingReservation as any).date_sortie_initiale && (
                <div className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                  Dates initiales: {format(new Date((extendingReservation as any).date_entree_initiale || extendingReservation.date_entree), "dd/MM/yyyy")} → {format(new Date((extendingReservation as any).date_sortie_initiale), "dd/MM/yyyy")}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nouvelle_date_sortie">Nouvelle date de sortie *</Label>
              <Input 
                id="nouvelle_date_sortie" 
                type="date"
                min={extendingReservation ? format(new Date(new Date(extendingReservation.date_sortie).getTime() + 86400000), "yyyy-MM-dd") : ""}
                value={extendForm.nouvelle_date_sortie}
                onChange={(e) => setExtendForm({ ...extendForm, nouvelle_date_sortie: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prix_extension">Prix journalier pour la prolongation (FCFA)</Label>
              <Input 
                id="prix_extension" 
                type="number"
                min="0"
                placeholder="Utilise le prix initial si vide"
                value={extendForm.prix_journalier_extension}
                onChange={(e) => setExtendForm({ ...extendForm, prix_journalier_extension: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Prix initial: {formatXOF(extendingReservation?.prix_journalier || 0)}
              </p>
            </div>

            {/* Cost calculation */}
            {dureeExtension > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Durée de la prolongation</span>
                  <span className="font-medium">{dureeExtension} nuit{dureeExtension > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Prix par nuit</span>
                  <span className="font-medium">{formatXOF(prixExtension)}</span>
                </div>
                <div className="border-t border-primary/20 pt-2 flex justify-between">
                  <span className="font-medium">Coût supplémentaire</span>
                  <span className="font-bold text-primary">{formatXOF(coutSupplementaire)}</span>
                </div>
                <div className="border-t border-primary/20 pt-2 flex justify-between">
                  <span className="font-medium">Nouveau total</span>
                  <span className="font-bold text-primary">
                    {formatXOF((extendingReservation?.montant_total || 0) + coutSupplementaire)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenExtendDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleExtendReservation} 
              disabled={updateReservation.isPending || !extendForm.nouvelle_date_sortie || dureeExtension <= 0}
            >
              {updateReservation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Prolonger le séjour
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={openRescheduleDialog} onOpenChange={setOpenRescheduleDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reporter la réservation</DialogTitle>
            <DialogDescription>
              Modifiez les dates de la réservation de {reschedulingReservation?.clients?.nom}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Current reservation info */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">Réservation actuelle</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Entrée:</span>{" "}
                  <span className="font-medium">
                    {reschedulingReservation && format(new Date(reschedulingReservation.date_entree), "dd/MM/yyyy")}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Sortie:</span>{" "}
                  <span className="font-medium">
                    {reschedulingReservation && format(new Date(reschedulingReservation.date_sortie), "dd/MM/yyyy")}
                  </span>
                </div>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Durée actuelle:</span>{" "}
                <span className="font-medium">
                  {reschedulingReservation && differenceInDays(new Date(reschedulingReservation.date_sortie), new Date(reschedulingReservation.date_entree))} nuits
                </span>
              </div>
              {/* Show original dates if already rescheduled */}
              {reschedulingReservation && (reschedulingReservation as any).date_sortie_initiale && (
                <div className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                  Dates initiales: {format(new Date((reschedulingReservation as any).date_entree_initiale || reschedulingReservation.date_entree), "dd/MM/yyyy")} → {format(new Date((reschedulingReservation as any).date_sortie_initiale), "dd/MM/yyyy")}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reschedule_date_entree">Nouvelle date d'entrée *</Label>
                <Input 
                  id="reschedule_date_entree" 
                  type="date"
                  value={rescheduleForm.nouvelle_date_entree}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, nouvelle_date_entree: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reschedule_date_sortie">Nouvelle date de sortie *</Label>
                <Input 
                  id="reschedule_date_sortie" 
                  type="date"
                  min={rescheduleForm.nouvelle_date_entree || ""}
                  value={rescheduleForm.nouvelle_date_sortie}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, nouvelle_date_sortie: e.target.value })}
                />
              </div>
            </div>

            {/* New duration calculation */}
            {dureeReschedule > 0 && (
              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nouvelle durée</span>
                  <span className="font-medium">{dureeReschedule} nuit{dureeReschedule > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Prix par nuit</span>
                  <span className="font-medium">{formatXOF(reschedulingReservation?.prix_journalier || 0)}</span>
                </div>
                <div className="border-t border-warning/20 pt-2 flex justify-between">
                  <span className="font-medium">Nouveau montant total</span>
                  <span className="font-bold text-warning">
                    {formatXOF(dureeReschedule * (reschedulingReservation?.prix_journalier || 0))}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenRescheduleDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleRescheduleReservation} 
              disabled={updateReservation.isPending || !rescheduleForm.nouvelle_date_entree || !rescheduleForm.nouvelle_date_sortie || dureeReschedule <= 0}
            >
              {updateReservation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Reporter la réservation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
