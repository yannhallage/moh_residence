import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfMonth, endOfMonth, eachMonthOfInterval, subMonths, format, isWithinInterval, differenceInDays } from "date-fns";
import { fr } from "date-fns/locale";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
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

      // Current month boundaries
      const now = new Date();
      const currentMonthStart = startOfMonth(now);
      const currentMonthEnd = endOfMonth(now);
      const daysInMonth = differenceInDays(currentMonthEnd, currentMonthStart) + 1;

      // Filter reservations for current month (by entry date)
      const currentMonthReservations = reservations?.filter(r => {
        const entree = new Date(r.date_entree);
        return isWithinInterval(entree, { start: currentMonthStart, end: currentMonthEnd });
      }) || [];

      // Calculate stats for current month
      const totalReservations = currentMonthReservations.length;
      const confirmedReservations = currentMonthReservations.filter(r => r.statut === "Confirmée" || r.statut === "Prolongée").length;
      const totalLogements = logements?.length || 0;
      
      // Calculate occupancy rate based on actual reservations for current month
      let occupiedDays = 0;
      reservations?.forEach(r => {
        if (r.statut === "Annulée") return;
        const entree = new Date(r.date_entree);
        const sortie = new Date(r.date_sortie);
        
        // Check if reservation overlaps with current month
        if (entree <= currentMonthEnd && sortie >= currentMonthStart) {
          const overlapStart = entree < currentMonthStart ? currentMonthStart : entree;
          const overlapEnd = sortie > currentMonthEnd ? currentMonthEnd : sortie;
          occupiedDays += differenceInDays(overlapEnd, overlapStart);
        }
      });
      
      const maxOccupiedDays = totalLogements * daysInMonth;
      const occupancyRate = maxOccupiedDays > 0 ? Math.round((occupiedDays / maxOccupiedDays) * 100) : 0;

      // Filter entrees and depenses for current month
      const currentMonthEntrees = entrees?.filter(e => {
        const eDate = new Date(e.date);
        return isWithinInterval(eDate, { start: currentMonthStart, end: currentMonthEnd });
      }) || [];

      const currentMonthDepenses = depenses?.filter(d => {
        const dDate = new Date(d.date);
        return isWithinInterval(dDate, { start: currentMonthStart, end: currentMonthEnd });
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

      // Current month label for display
      const currentMonthLabel = format(now, "MMMM yyyy", { locale: fr });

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