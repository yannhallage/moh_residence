import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  startOfMonth,
  endOfMonth,
  eachMonthOfInterval,
  subMonths,
  format,
  isWithinInterval,
  differenceInDays,
  startOfDay,
  endOfDay,
} from "date-fns";
import { fr } from "date-fns/locale";
import type { DateRange } from "react-day-picker";

export function useDashboardStats(dateRange?: DateRange) {
  return useQuery({
    queryKey: [
      "dashboard-stats",
      {
        from: dateRange?.from ? dateRange.from.toISOString() : null,
        to: dateRange?.to ? dateRange.to.toISOString() : null,
      },
    ],
    queryFn: async () => {
      // Fetch reservations
      const { data: reservations } = await supabase
        .from("reservations")
        .select("*, clients(nom), logements(nom, residence_id)")
        .order("created_at", { ascending: false });

      // Fetch entrees (income)
      const { data: entrees } = await supabase
        .from("entrees")
        .select("montant, date");

      // Fetch depenses (expenses)
      const { data: depenses } = await supabase
        .from("depenses")
        .select("montant, date");

      // Fetch logements for occupancy
      const { data: logements } = await supabase
        .from("logements")
        .select("id, statut");

      // Fetch partenaires with reservation counts
      const { data: partenaires } = await supabase
        .from("partenaires")
        .select("id, nom");

      // Période de référence (par défaut : mois courant, sinon période personnalisée)
      const now = new Date();
      const defaultStart = startOfMonth(now);
      const defaultEnd = endOfMonth(now);

      const periodStart = dateRange?.from
        ? startOfDay(dateRange.from)
        : defaultStart;
      const periodEnd = dateRange?.to
        ? endOfDay(dateRange.to)
        : dateRange?.from
        ? endOfDay(dateRange.from)
        : defaultEnd;

      const daysInPeriod = differenceInDays(periodEnd, periodStart) + 1;

      // Filter reservations for selected period (par date d'entrée)
      const currentMonthReservations = reservations?.filter(r => {
        const entree = new Date(r.date_entree);
        return isWithinInterval(entree, { start: periodStart, end: periodEnd });
      }) || [];

      // Calculate stats for current month
      const totalReservations = currentMonthReservations.length;
      const confirmedReservations = currentMonthReservations.filter(r => r.statut === "Confirmée" || r.statut === "Prolongée").length;
      const totalLogements = logements?.length || 0;
      
      // Calculate occupancy rate based on actual reservations for selected period
      let occupiedDays = 0;
      reservations?.forEach(r => {
        if (r.statut === "Annulée") return;
        const entree = new Date(r.date_entree);
        const sortie = new Date(r.date_sortie);
        
        // Check if reservation overlaps with selected period
        if (entree <= periodEnd && sortie >= periodStart) {
          const overlapStart = entree < periodStart ? periodStart : entree;
          const overlapEnd = sortie > periodEnd ? periodEnd : sortie;
          occupiedDays += differenceInDays(overlapEnd, overlapStart);
        }
      });
      
      const maxOccupiedDays = totalLogements * daysInPeriod;
      const occupancyRate = maxOccupiedDays > 0 ? Math.round((occupiedDays / maxOccupiedDays) * 100) : 0;

      // Filter entrees and depenses for selected period
      const currentMonthEntrees = entrees?.filter(e => {
        const eDate = new Date(e.date);
        return isWithinInterval(eDate, { start: periodStart, end: periodEnd });
      }) || [];

      const currentMonthDepenses = depenses?.filter(d => {
        const dDate = new Date(d.date);
        return isWithinInterval(dDate, { start: periodStart, end: periodEnd });
      }) || [];

      const totalRevenue = currentMonthEntrees.reduce((sum, e) => sum + Number(e.montant), 0);
      const totalExpenses = currentMonthDepenses.reduce((sum, d) => sum + Number(d.montant), 0);
      const netResult = totalRevenue - totalExpenses;

      // Top partners by reservations (current month)
      const partnerStats = partenaires?.map(p => {
        const partnerReservations = currentMonthReservations.filter(r => r.partenaire_id === p.id);
        const ca = partnerReservations.reduce((sum, r) => sum + Number(r.montant_total), 0);
        return {
          id: p.id,
          nom: p.nom,
          reservations: partnerReservations.length,
          ca,
        };
      }).filter(p => p.reservations > 0).sort((a, b) => b.ca - a.ca).slice(0, 3) || [];

      // Recent reservations (most recent 5 regardless of month)
      const recentReservations = reservations?.slice(0, 5).map(r => ({
        id: r.id,
        client: r.clients?.nom || "N/A",
        logement: r.logements?.nom || "N/A",
        entree: new Date(r.date_entree).toLocaleDateString("fr-FR"),
        sortie: new Date(r.date_sortie).toLocaleDateString("fr-FR"),
        statut: r.statut,
      })) || [];

      // Revenue by month (last 12 months)
      const last12Months = eachMonthOfInterval({
        start: subMonths(now, 11),
        end: now,
      });

      const monthlyRevenue = last12Months.map(monthDate => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const monthName = format(monthDate, "MMM", { locale: fr });
        
        const monthEntrees = entrees?.filter(e => {
          const eDate = new Date(e.date);
          return isWithinInterval(eDate, { start: monthStart, end: monthEnd });
        }) || [];
        
        const monthTotal = monthEntrees.reduce((sum, e) => sum + Number(e.montant), 0);
        
        return { 
          mois: monthName.charAt(0).toUpperCase() + monthName.slice(1), 
          ca: monthTotal,
          fullDate: format(monthDate, "MMMM yyyy", { locale: fr }),
        };
      });

      // Monthly occupancy rate (last 12 months)
      const monthlyOccupancy = last12Months.map(monthDate => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const daysInThisMonth = differenceInDays(monthEnd, monthStart) + 1;
        const monthName = format(monthDate, "MMM", { locale: fr });
        
        let monthOccupiedDays = 0;
        reservations?.forEach(r => {
          if (r.statut === "Annulée") return;
          const entree = new Date(r.date_entree);
          const sortie = new Date(r.date_sortie);
          
          if (entree <= monthEnd && sortie >= monthStart) {
            const overlapStart = entree < monthStart ? monthStart : entree;
            const overlapEnd = sortie > monthEnd ? monthEnd : sortie;
            monthOccupiedDays += differenceInDays(overlapEnd, overlapStart);
          }
        });
        
        const maxDays = totalLogements * daysInThisMonth;
        const rate = maxDays > 0 ? Math.round((monthOccupiedDays / maxDays) * 100) : 0;
        
        return {
          mois: monthName.charAt(0).toUpperCase() + monthName.slice(1),
          taux: rate,
          fullDate: format(monthDate, "MMMM yyyy", { locale: fr }),
        };
      });

      // Monthly reservations count (last 12 months)
      const monthlyReservations = last12Months.map(monthDate => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const monthName = format(monthDate, "MMM", { locale: fr });
        
        const monthReservations = reservations?.filter(r => {
          const entree = new Date(r.date_entree);
          return isWithinInterval(entree, { start: monthStart, end: monthEnd });
        }) || [];
        
        const confirmed = monthReservations.filter(r => r.statut === "Confirmée" || r.statut === "Prolongée").length;
        const cancelled = monthReservations.filter(r => r.statut === "Annulée").length;
        
        return {
          mois: monthName.charAt(0).toUpperCase() + monthName.slice(1),
          total: monthReservations.length,
          confirmees: confirmed,
          annulees: cancelled,
          fullDate: format(monthDate, "MMMM yyyy", { locale: fr }),
        };
      });

      // Monthly revenue vs expenses (last 12 months)
      const monthlyFinances = last12Months.map(monthDate => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const monthName = format(monthDate, "MMM", { locale: fr });
        
        const monthEntrees = entrees?.filter(e => {
          const eDate = new Date(e.date);
          return isWithinInterval(eDate, { start: monthStart, end: monthEnd });
        }) || [];
        
        const monthDepenses = depenses?.filter(d => {
          const dDate = new Date(d.date);
          return isWithinInterval(dDate, { start: monthStart, end: monthEnd });
        }) || [];
        
        const revenus = monthEntrees.reduce((sum, e) => sum + Number(e.montant), 0);
        const expenses = monthDepenses.reduce((sum, d) => sum + Number(d.montant), 0);
        
        return {
          mois: monthName.charAt(0).toUpperCase() + monthName.slice(1),
          revenus,
          depenses: expenses,
          resultat: revenus - expenses,
          fullDate: format(monthDate, "MMMM yyyy", { locale: fr }),
        };
      });

      // Libellé de la période pour l'affichage
      let currentMonthLabel: string;
      if (dateRange?.from && dateRange?.to) {
        const fromLabel = format(dateRange.from, "dd MMM yyyy", { locale: fr });
        const toLabel = format(dateRange.to, "dd MMM yyyy", { locale: fr });
        currentMonthLabel = `${fromLabel} - ${toLabel}`;
      } else if (dateRange?.from) {
        currentMonthLabel = format(dateRange.from, "dd MMM yyyy", { locale: fr });
      } else {
        currentMonthLabel = format(now, "MMMM yyyy", { locale: fr });
      }

      return {
        totalReservations,
        confirmedReservations,
        occupancyRate,
        totalRevenue,
        totalExpenses,
        netResult,
        topPartenaires: partnerStats,
        recentReservations,
        revenueData: monthlyRevenue,
        occupancyData: monthlyOccupancy,
        reservationsData: monthlyReservations,
        financesData: monthlyFinances,
        currentMonthLabel,
      };
    },
  });
}