import { useState, useMemo } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { KpiCard } from "@/components/ui/kpi-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Calculator,
  Loader2,
  RotateCcw,
  Trash2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useEntrees, useDepenses, useCreateEntree, useCreateDepense, useUpdateEntree, useDeleteEntree, useCategoriesDepenses, EntreeWithReservation, DepenseWithResidence } from "@/hooks/useFinances";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { useReservations } from "@/hooks/useReservations";
import { useResidences } from "@/hooks/useResidences";
import { format, isWithinInterval, startOfMonth, endOfMonth } from "date-fns";
import { fr } from "date-fns/locale";
import { formatXOF } from "@/lib/currency";
import { DateRange } from "react-day-picker";
import { useRolePermissions } from "@/hooks/useRolePermissions";
const modesPayment = [
  "Carte bancaire",
  "Virement",
  "Espèces",
  "Chèque",
  "Mobile Money",
  "Orange Money",
  "Wave"
];

export default function Finances() {
  const now = new Date();
  const [searchEntree, setSearchEntree] = useState("");
  const [searchDepense, setSearchDepense] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(now),
    to: endOfMonth(now),
  });
  const [openEntreeDialog, setOpenEntreeDialog] = useState(false);
  const [openDepenseDialog, setOpenDepenseDialog] = useState(false);
  const [openDeleteEntreeDialog, setOpenDeleteEntreeDialog] = useState(false);
  const [entreeToDelete, setEntreeToDelete] = useState<EntreeWithReservation | null>(null);

  // Current month label for display
  const currentMonthLabel = format(now, "MMMM yyyy", { locale: fr });
  const currentMonthDisplay = currentMonthLabel.charAt(0).toUpperCase() + currentMonthLabel.slice(1);
  
  const [entreeForm, setEntreeForm] = useState({
    reservation_id: "",
    montant: "",
    date: new Date().toISOString().split("T")[0],
    mode_paiement: "",
    commentaire: "",
  });
  
  const [depenseForm, setDepenseForm] = useState({
    type_depense: "non_liee",
    categorie: "",
    montant: "",
    date: new Date().toISOString().split("T")[0],
    residence_id: "",
    commentaire: "",
  });

  const { data: entrees, isLoading: loadingEntrees } = useEntrees();
  const { data: depenses, isLoading: loadingDepenses } = useDepenses();
  const { data: reservations } = useReservations();
  const { data: residences } = useResidences();
  const { data: categories } = useCategoriesDepenses();
  const createEntree = useCreateEntree();
  const createDepense = useCreateDepense();
  const updateEntree = useUpdateEntree();
  const deleteEntree = useDeleteEntree();
  const { permissions } = useRolePermissions();

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case "soldee": return "Soldée";
      case "partiellement_payee": return "Partiellement payée";
      case "non_payee": 
      default: return "Non payée";
    }
  };

  const getPaymentStatusVariant = (status: string) => {
    switch (status) {
      case "soldee": return "success";
      case "partiellement_payee": return "warning";
      case "non_payee": 
      default: return "destructive";
    }
  };

  const handleUpdatePaymentStatus = async (entreeId: string, status: string) => {
    try {
      await updateEntree.mutateAsync({ id: entreeId, statut_paiement: status });
      toast({ title: "Statut mis à jour", description: `Le paiement a été marqué comme "${getPaymentStatusLabel(status)}".` });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de mettre à jour le statut." });
    }
  };

  const handleDeleteEntree = async (entree: EntreeWithReservation) => {
    const clientName = entree.reservations?.clients?.nom || undefined;
    try {
      await deleteEntree.mutateAsync({ id: entree.id, clientName });
      toast({ title: "Entrée supprimée", description: "L'entrée a été supprimée avec succès." });
      setOpenDeleteEntreeDialog(false);
      setEntreeToDelete(null);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de supprimer l'entrée." });
    }
  };

  const handleConfirmDeleteEntree = async () => {
    if (!entreeToDelete) return;
    await handleDeleteEntree(entreeToDelete);
  };
  // Filter by date range
  const filterByDateRange = <T extends { date: string }>(items: T[] | undefined): T[] => {
    if (!items) return [];
    if (!dateRange?.from) return items;
    
    return items.filter(item => {
      const itemDate = new Date(item.date);
      if (dateRange.to) {
        return isWithinInterval(itemDate, { start: dateRange.from!, end: dateRange.to });
      }
      return itemDate >= dateRange.from!;
    });
  };

  const filteredEntrees = useMemo(() => {
    const dateFiltered = filterByDateRange(entrees);
    return dateFiltered.filter(e => {
      const clientName = e.reservations?.clients?.nom || "";
      const logementName = e.reservations?.logements?.nom || "";
      const matchesSearch = clientName.toLowerCase().includes(searchEntree.toLowerCase()) ||
             logementName.toLowerCase().includes(searchEntree.toLowerCase());
      const matchesStatus = paymentStatusFilter === "all" || (e as any).statut_paiement === paymentStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [entrees, dateRange, searchEntree, paymentStatusFilter]);

  const filteredDepenses = useMemo(() => {
    if (!depenses) return [];

    return depenses.filter(d =>
      d.categorie.toLowerCase().includes(searchDepense.toLowerCase()) ||
      (d.residences?.nom?.toLowerCase().includes(searchDepense.toLowerCase()) || false)
    );
  }, [depenses, dateRange, searchDepense]);

  const totalEntrees = filteredEntrees.reduce((sum, e) => sum + Number(e.montant), 0);
  const totalDepenses = filteredDepenses.reduce((sum, d) => sum + Number(d.montant), 0);
  const resultatNet = totalEntrees - totalDepenses;

  const handleAddEntree = async () => {
    console.log(entreeForm.montant)
    if (!entreeForm.montant || !entreeForm.date) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez remplir les champs obligatoires." });
      return;
    }
    try {
      await createEntree.mutateAsync({
        reservation_id: entreeForm.reservation_id || null,
        montant: parseFloat(entreeForm.montant),
        date: entreeForm.date,
        mode_paiement: entreeForm.mode_paiement || null,
        commentaire: entreeForm.commentaire || null,
      });
      toast({ title: "Entrée enregistrée", description: "Le paiement a été ajouté avec succès." });
      setOpenEntreeDialog(false);
      setEntreeForm({ reservation_id: "", montant: "", date: new Date().toISOString().split("T")[0], mode_paiement: "", commentaire: "" });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter l'entrée." });
    }
  };

  const handleAddDepense = async () => {
    if (!depenseForm.categorie || !depenseForm.montant || !depenseForm.date) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez remplir les champs obligatoires." });
      return;
    }
    try {
      await createDepense.mutateAsync({
        type_depense: depenseForm.type_depense,
        categorie: depenseForm.categorie,
        montant: parseFloat(depenseForm.montant),
        date: depenseForm.date,
        residence_id: depenseForm.residence_id || null,
        commentaire: depenseForm.commentaire || null,
      });
      toast({ title: "Dépense enregistrée", description: "La dépense a été ajoutée avec succès." });
      setOpenDepenseDialog(false);
      setDepenseForm({ type_depense: "non_liee", categorie: "", montant: "", date: new Date().toISOString().split("T")[0], residence_id: "", commentaire: "" });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter la dépense." });
    }
  };

  if (loadingEntrees || loadingDepenses) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Finances" 
        description={`Suivez vos entrées et dépenses — ${currentMonthDisplay}`}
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

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          title="Total des entrées"
          value={formatXOF(totalEntrees)}
          icon={ArrowUpCircle}
        />
        <KpiCard
          title="Total des dépenses"
          value={formatXOF(totalDepenses)}
          icon={ArrowDownCircle}
        />
        <KpiCard
          title="Résultat net"
          value={formatXOF(resultatNet)}
          icon={Calculator}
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
          <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une entrée..."
                value={searchEntree}
                onChange={(e) => setSearchEntree(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Statut de paiement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="soldee">Soldée</SelectItem>
                <SelectItem value="partiellement_payee">Partiellement payée</SelectItem>
                <SelectItem value="non_payee">Non payée</SelectItem>
              </SelectContent>
            </Select>
            {permissions.canCreateEntree && (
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
                    <Select 
                      value={entreeForm.reservation_id}
                      onValueChange={(value) => setEntreeForm({ ...entreeForm, reservation_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une réservation" />
                      </SelectTrigger>
                      <SelectContent>
                        {reservations?.map(r => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.clients?.nom} - {r.logements?.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="montant">Montant (FCFA) *</Label>
                      <Input 
                        id="montant" 
                        type="number" 
                        placeholder="0"
                        value={entreeForm.montant}
                        onChange={(e) => setEntreeForm({ ...entreeForm, montant: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input 
                        id="date" 
                        type="date"
                        value={entreeForm.date}
                        onChange={(e) => setEntreeForm({ ...entreeForm, date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Mode de paiement</Label>
                    <Select 
                      value={entreeForm.mode_paiement}
                      onValueChange={(value) => setEntreeForm({ ...entreeForm, mode_paiement: value })}
                    >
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
                    <Textarea 
                      id="commentaire" 
                      placeholder="Notes additionnelles..."
                      value={entreeForm.commentaire}
                      onChange={(e) => setEntreeForm({ ...entreeForm, commentaire: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenEntreeDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddEntree} disabled={createEntree.isPending}>
                    {createEntree.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            )}
          </div>

          {filteredEntrees.length > 0 ? (
            <DataTable
              columns={[
                { 
                  key: "reservation", 
                  header: "Réservation",
                  render: (item: EntreeWithReservation) => {
                    if (item.reservations) {
                      return `${item.reservations.clients?.nom || "N/A"} - ${item.reservations.logements?.nom || "N/A"}`;
                    }
                    return "-";
                  }
                },
                { 
                  key: "date", 
                  header: "Date",
                  render: (item: EntreeWithReservation) => format(new Date(item.date), "dd/MM/yyyy")
                },
                { 
                  key: "montant", 
                  header: "Montant",
                  render: (item: EntreeWithReservation) => <span className="font-semibold text-success">{formatXOF(Number(item.montant))}</span>
                },
                { 
                  key: "mode_paiement", 
                  header: "Mode de paiement",
                  render: (item: EntreeWithReservation) => item.mode_paiement || "-"
                },
                {
                  key: "statut_paiement",
                  header: "Statut",
                  render: (item: EntreeWithReservation) => (
                    <StatusBadge 
                      variant={getPaymentStatusVariant((item as any).statut_paiement || "non_payee") as any}
                    >
                      {getPaymentStatusLabel((item as any).statut_paiement || "non_payee")}
                    </StatusBadge>
                  )
                },
                {
                  key: "actions",
                  header: "Actions",
                  render: (item: EntreeWithReservation) => (
                    permissions.canUpdatePaymentStatus ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleUpdatePaymentStatus(item.id, "soldee")}>
                            <CheckCircle className="h-4 w-4 mr-2 text-success" />
                            Marquer comme Soldée
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdatePaymentStatus(item.id, "partiellement_payee")}>
                            <Clock className="h-4 w-4 mr-2 text-warning" />
                            Marquer Partiellement payée
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdatePaymentStatus(item.id, "non_payee")}>
                            <AlertCircle className="h-4 w-4 mr-2 text-destructive" />
                            Marquer Non payée
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setEntreeToDelete(item);
                              setOpenDeleteEntreeDialog(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null
                  )
                },
              ]}
              data={filteredEntrees}
            />
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <ArrowUpCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucune entrée pour le moment</p>
            </div>
          )}

          <Dialog
            open={openDeleteEntreeDialog}
            onOpenChange={(open) => {
              setOpenDeleteEntreeDialog(open);
              if (!open) setEntreeToDelete(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirmer la suppression</DialogTitle>
                <DialogDescription>
                  Êtes-vous sûr de vouloir supprimer cette entrée&nbsp;?
                  Cette action est irréversible.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-2 text-sm">
                {entreeToDelete && (
                  <>
                    <p>
                      <span className="font-semibold">Client :</span>{" "}
                      {entreeToDelete.reservations?.clients?.nom || "N/A"}
                    </p>
                    <p>
                      <span className="font-semibold">Logement :</span>{" "}
                      {entreeToDelete.reservations?.logements?.nom || "N/A"}
                    </p>
                    <p>
                      <span className="font-semibold">Date :</span>{" "}
                      {format(new Date(entreeToDelete.date), "dd/MM/yyyy")}
                    </p>
                    <p>
                      <span className="font-semibold">Montant :</span>{" "}
                      {formatXOF(Number(entreeToDelete.montant))}
                    </p>
                  </>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setOpenDeleteEntreeDialog(false)}
                  disabled={deleteEntree.isPending}
                >
                  Annuler
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleConfirmDeleteEntree}
                  disabled={deleteEntree.isPending}
                >
                  {deleteEntree.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Supprimer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
            {permissions.canCreateDepense && (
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
                    <Label>Type de dépense *</Label>
                    <Select 
                      value={depenseForm.type_depense}
                      onValueChange={(value) => setDepenseForm({ ...depenseForm, type_depense: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="liee_sejour">Liée à un séjour</SelectItem>
                        <SelectItem value="non_liee">Non liée à un séjour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Catégorie *</Label>
                    <Select 
                      value={depenseForm.categorie}
                      onValueChange={(value) => setDepenseForm({ ...depenseForm, categorie: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map(cat => (
                          <SelectItem key={cat.id} value={cat.nom}>{cat.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="montantDep">Montant (FCFA) *</Label>
                      <Input 
                        id="montantDep" 
                        type="number" 
                        placeholder="0"
                        value={depenseForm.montant}
                        onChange={(e) => setDepenseForm({ ...depenseForm, montant: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateDep">Date *</Label>
                      <Input 
                        id="dateDep" 
                        type="date"
                        value={depenseForm.date}
                        onChange={(e) => setDepenseForm({ ...depenseForm, date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Résidence (si applicable)</Label>
                    <Select 
                      value={depenseForm.residence_id}
                      onValueChange={(value) => setDepenseForm({ ...depenseForm, residence_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {residences?.map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commentaireDep">Commentaire (optionnel)</Label>
                    <Textarea 
                      id="commentaireDep" 
                      placeholder="Notes additionnelles..."
                      value={depenseForm.commentaire}
                      onChange={(e) => setDepenseForm({ ...depenseForm, commentaire: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenDepenseDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddDepense} disabled={createDepense.isPending}>
                    {createDepense.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            )}
          </div>

          {filteredDepenses.length > 0 ? (
            <DataTable
              columns={[
                { key: "categorie", header: "Catégorie" },
                { 
                  key: "type_depense", 
                  header: "Type",
                  render: (item: DepenseWithResidence) => item.type_depense === "liee_sejour" ? "Liée à un séjour" : "Non liée"
                },
                { 
                  key: "residence", 
                  header: "Résidence",
                  render: (item: DepenseWithResidence) => item.residences?.nom || "-"
                },
                { 
                  key: "date", 
                  header: "Date",
                  render: (item: DepenseWithResidence) => format(new Date(item.date), "dd/MM/yyyy")
                },
                { 
                  key: "montant", 
                  header: "Montant",
                  render: (item: DepenseWithResidence) => <span className="font-semibold text-destructive">-{formatXOF(Number(item.montant))}</span>
                },
                { 
                  key: "commentaire", 
                  header: "Commentaire",
                  render: (item: DepenseWithResidence) => item.commentaire || "-"
                },
              ]}
              data={filteredDepenses}
            />
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <ArrowDownCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucune dépense pour le moment</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
