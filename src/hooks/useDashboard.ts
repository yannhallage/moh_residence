import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      // Fetch reservations
      const { data: reservations } = await supabase
        .from("reservations")
        .select("*, clients(nom), logements(nom)")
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

      // Calculate stats
      const totalReservations = reservations?.length || 0;
      const confirmedReservations = reservations?.filter(r => r.statut === "Confirmée").length || 0;
      const totalLogements = logements?.length || 0;
      const occupiedLogements = logements?.filter(l => l.statut === "Occupé").length || 0;
      const occupancyRate = totalLogements > 0 ? Math.round((occupiedLogements / totalLogements) * 100) : 0;

      const totalRevenue = entrees?.reduce((sum, e) => sum + Number(e.montant), 0) || 0;
      const totalExpenses = depenses?.reduce((sum, d) => sum + Number(d.montant), 0) || 0;
      const netResult = totalRevenue - totalExpenses;

      // Top partners by reservations
      const partnerStats = partenaires?.map(p => {
        const partnerReservations = reservations?.filter(r => r.partenaire_id === p.id) || [];
        const ca = partnerReservations.reduce((sum, r) => sum + Number(r.montant_total), 0);
        return {
          id: p.id,
          nom: p.nom,
          reservations: partnerReservations.length,
          ca,
        };
      }).sort((a, b) => b.ca - a.ca).slice(0, 3) || [];

      // Recent reservations
      const recentReservations = reservations?.slice(0, 5).map(r => ({
        id: r.id,
        client: r.clients?.nom || "N/A",
        logement: r.logements?.nom || "N/A",
        entree: new Date(r.date_entree).toLocaleDateString("fr-FR"),
        sortie: new Date(r.date_sortie).toLocaleDateString("fr-FR"),
        statut: r.statut,
      })) || [];

      // Revenue by month (last 6 months)
      const now = new Date();
      const monthlyRevenue = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleDateString("fr-FR", { month: "short" });
        const monthEntrees = entrees?.filter(e => {
          const eDate = new Date(e.date);
          return eDate.getMonth() === date.getMonth() && eDate.getFullYear() === date.getFullYear();
        }) || [];
        const monthTotal = monthEntrees.reduce((sum, e) => sum + Number(e.montant), 0);
        monthlyRevenue.push({ mois: monthName.charAt(0).toUpperCase() + monthName.slice(1), ca: monthTotal });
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
      };
    },
  });
}
