import { PageHeader } from "@/components/ui/page-header";
import { KpiCard } from "@/components/ui/kpi-card";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { 
  CalendarCheck, 
  TrendingUp, 
  Wallet, 
  ArrowDownCircle, 
  Calculator,
  Filter,
  Building2,
  Loader2
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useDashboardStats } from "@/hooks/useDashboard";
import { useResidences } from "@/hooks/useResidences";

const getStatusVariant = (status: string) => {
  switch (status) {
    case "Confirmée": return "success";
    case "Reportée": return "warning";
    case "Annulée": return "destructive";
    case "Prolongée": return "info";
    default: return "default";
  }
};

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: residences } = useResidences();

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
        title="Tableau de bord" 
        description="Vue d'ensemble de votre activité"
      >
        <div className="flex items-center gap-2">
          <Select defaultValue="mois">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="jour">Aujourd'hui</SelectItem>
              <SelectItem value="semaine">Cette semaine</SelectItem>
              <SelectItem value="mois">Ce mois</SelectItem>
              <SelectItem value="annee">Cette année</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-44">
              <Building2 className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Résidence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les résidences</SelectItem>
              {residences?.map(r => (
                <SelectItem key={r.id} value={r.id}>{r.nom}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Réservations"
          value={stats?.totalReservations.toString() || "0"}
          icon={CalendarCheck}
        />
        <KpiCard
          title="Taux d'occupation"
          value={`${stats?.occupancyRate || 0}%`}
          icon={TrendingUp}
        />
        <KpiCard
          title="Chiffre d'affaires"
          value={`${(stats?.totalRevenue || 0).toLocaleString()} €`}
          icon={Wallet}
        />
        <KpiCard
          title="Dépenses totales"
          value={`${(stats?.totalExpenses || 0).toLocaleString()} €`}
          icon={ArrowDownCircle}
        />
        <KpiCard
          title="Résultat net"
          value={`${(stats?.netResult || 0).toLocaleString()} €`}
          icon={Calculator}
        />
      </div>

      {/* Charts and Tables Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <h3 className="text-base font-semibold mb-4">Évolution du chiffre d'affaires</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.revenueData || []}>
                <defs>
                  <linearGradient id="colorCa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(167, 76%, 38%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(167, 76%, 38%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis 
                  dataKey="mois" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} €`, "Chiffre d'affaires"]}
                  contentStyle={{
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    border: '1px solid hsl(214, 32%, 91%)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="ca" 
                  stroke="hsl(167, 76%, 38%)" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorCa)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Partners */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-base font-semibold mb-4">Top 3 partenaires</h3>
          <div className="space-y-4">
            {stats?.topPartenaires && stats.topPartenaires.length > 0 ? (
              stats.topPartenaires.map((partner, index) => (
                <div key={partner.id} className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{partner.nom}</p>
                    <p className="text-sm text-muted-foreground">{partner.reservations} réservations</p>
                  </div>
                  <p className="font-semibold text-success">{partner.ca.toLocaleString()} €</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucun partenaire pour le moment</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reservations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">Réservations récentes</h3>
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <Filter className="h-4 w-4 mr-2" />
            Filtrer
          </Button>
        </div>
        {stats?.recentReservations && stats.recentReservations.length > 0 ? (
          <DataTable
            columns={[
              { key: "client", header: "Client" },
              { key: "logement", header: "Logement" },
              { key: "entree", header: "Entrée" },
              { key: "sortie", header: "Sortie" },
              { 
                key: "statut", 
                header: "Statut",
                render: (item) => (
                  <StatusBadge variant={getStatusVariant(item.statut)}>
                    {item.statut}
                  </StatusBadge>
                )
              },
            ]}
            data={stats.recentReservations}
          />
        ) : (
          <div className="bg-card rounded-xl border border-border p-8 text-center">
            <p className="text-muted-foreground">Aucune réservation pour le moment</p>
          </div>
        )}
      </div>
    </div>
  );
}
