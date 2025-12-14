import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ClientReceivable {
  id: string;
  nom: string;
  telephone: string | null;
  email: string | null;
  totalDue: number;
  totalPaid: number;
  remainingBalance: number;
  reservationsCount: number;
}

export function useClientReceivables() {
  return useQuery({
    queryKey: ["client-receivables"],
    queryFn: async () => {
      // Fetch all clients
      const { data: clients, error: clientsError } = await supabase
        .from("clients")
        .select("id, nom, telephone, email");
      
      if (clientsError) throw clientsError;

      // Fetch all reservations with their payment info (excluding cancelled)
      const { data: reservations, error: reservationsError } = await supabase
        .from("reservations")
        .select("id, client_id, montant_total, montant_avance, statut")
        .neq("statut", "Annulée");
      
      if (reservationsError) throw reservationsError;

      // Calculate receivables per client
      const receivables: ClientReceivable[] = (clients || []).map(client => {
        const clientReservations = reservations?.filter(r => r.client_id === client.id) || [];
        
        const totalDue = clientReservations.reduce((sum, r) => sum + Number(r.montant_total), 0);
        const totalPaid = clientReservations.reduce((sum, r) => sum + Number(r.montant_avance), 0);
        const remainingBalance = totalDue - totalPaid;
        
        return {
          id: client.id,
          nom: client.nom,
          telephone: client.telephone,
          email: client.email,
          totalDue,
          totalPaid,
          remainingBalance,
          reservationsCount: clientReservations.length,
        };
      }).filter(c => c.remainingBalance > 0) // Only clients with outstanding balance
        .sort((a, b) => b.remainingBalance - a.remainingBalance); // Sort by highest balance

      // Calculate totals
      const totalReceivables = receivables.reduce((sum, c) => sum + c.remainingBalance, 0);
      const totalClientsWithDebt = receivables.length;

      return {
        receivables,
        totalReceivables,
        totalClientsWithDebt,
      };
    },
  });
}
