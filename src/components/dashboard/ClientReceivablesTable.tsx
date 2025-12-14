import { useClientReceivables } from "@/hooks/useClientReceivables";
import { DataTable } from "@/components/ui/data-table";
import { formatXOF } from "@/lib/currency";
import { Loader2, AlertTriangle, Users } from "lucide-react";

export function ClientReceivablesTable() {
  const { data, isLoading } = useClientReceivables();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!data?.receivables || data.receivables.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-8 text-center">
        <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-muted-foreground">Aucune créance en cours</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-destructive/10 rounded-lg p-4 border border-destructive/20">
          <div className="flex items-center gap-2 text-destructive mb-1">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm font-medium">Total créances</span>
          </div>
          <p className="text-xl font-bold text-destructive">
            {formatXOF(data.totalReceivables)}
          </p>
        </div>
        <div className="bg-warning/10 rounded-lg p-4 border border-warning/20">
          <div className="flex items-center gap-2 text-warning mb-1">
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">Clients concernés</span>
          </div>
          <p className="text-xl font-bold text-warning">
            {data.totalClientsWithDebt}
          </p>
        </div>
      </div>

      {/* Receivables Table */}
      <DataTable
        columns={[
          { 
            key: "nom", 
            header: "Client",
            render: (item) => (
              <div>
                <p className="font-medium">{item.nom}</p>
                {item.telephone && (
                  <p className="text-xs text-muted-foreground">{item.telephone}</p>
                )}
              </div>
            )
          },
          { 
            key: "reservationsCount", 
            header: "Réservations",
            className: "text-center",
            render: (item) => (
              <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-sm font-medium">
                {item.reservationsCount}
              </span>
            )
          },
          { 
            key: "totalDue", 
            header: "Total dû",
            render: (item) => (
              <span className="text-muted-foreground">{formatXOF(item.totalDue)}</span>
            )
          },
          { 
            key: "totalPaid", 
            header: "Payé",
            render: (item) => (
              <span className="text-success">{formatXOF(item.totalPaid)}</span>
            )
          },
          { 
            key: "remainingBalance", 
            header: "Reste à payer",
            render: (item) => (
              <span className="font-semibold text-destructive">{formatXOF(item.remainingBalance)}</span>
            )
          },
        ]}
        data={data.receivables}
        emptyMessage="Aucune créance en cours"
      />
    </div>
  );
}
