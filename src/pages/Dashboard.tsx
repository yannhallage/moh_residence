import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { KpiCard } from "@/components/ui/kpi-card";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { ClientReceivablesTable } from "@/components/dashboard/ClientReceivablesTable";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { Badge } from "@/components/ui/badge";
import { 
  CalendarCheck, 
  TrendingUp, 
  Wallet, 
  ArrowDownCircle, 
  Calculator,
  Filter,
  Building2,
  Loader2,
  CreditCard,
  Shield,
  Eye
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  Legend,
  LineChart,
} from "recharts";
import { useDashboardStats } from "@/hooks/useDashboard";
import { useResidences } from "@/hooks/useResidences";
import { formatXOF, formatXOFShort } from "@/lib/currency";
import { DateRange } from "react-day-picker";
import { ROLE_LABELS } from "@/hooks/useUserManagement";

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
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [residenceFilter, setResidenceFilter] = useState("all");
  
  const { data: stats, isLoading } = useDashboardStats(dateRange);
  const { data: residences } = useResidences();
  const { role, permissions, isLoading: isLoadingRole } = useRolePermissions();

  // Format current month label with first letter capitalized
  const currentMonthDisplay = stats?.currentMonthLabel 
    ? stats.currentMonthLabel.charAt(0).toUpperCase() + stats.currentMonthLabel.slice(1)
    : "";

  if (isLoading || isLoadingRole) {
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
        description={`Vue d'ensemble de votre activité — ${currentMonthDisplay}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Role indicator */}
          {role && (
            <Badge variant="outline" className="flex items-center gap-1">
              {role === 'admin' ? <Shield className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              {ROLE_LABELS[role]}
            </Badge>
          )}
          <DateRangePicker
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            placeholder="Période personnalisée"
          />
          <Select value={residenceFilter} onValueChange={setResidenceFilter}>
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

      {/* KPI Cards - Visible to all roles */}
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
        {/* Financial KPIs - Only for Admin and Gestionnaire */}
        {permissions.canViewFinances && (
          <>
            <KpiCard
              title="Chiffre d'affaires"
              value={formatXOF(stats?.totalRevenue || 0)}
              icon={Wallet}
            />
            <KpiCard
              title="Dépenses totales"
              value={formatXOF(stats?.totalExpenses || 0)}
              icon={ArrowDownCircle}
            />
            <KpiCard
              title="Résultat net"
              value={formatXOF(stats?.netResult || 0)}
              icon={Calculator}
            />
          </>
        )}
      </div>

      {/* Charts Row 1 - Revenue and Occupancy */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart - Only for users with finance access */}
        {permissions.canViewFinances ? (
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-base font-semibold mb-4">Évolution du chiffre d'affaires (12 mois)</h3>
            <div className="h-72">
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
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                    tickFormatter={(value) => formatXOFShort(value)}
                    width={50}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatXOF(value), "Chiffre d'affaires"]}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0]) {
                        return payload[0].payload.fullDate;
                      }
                      return label;
                    }}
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
        ) : (
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-base font-semibold mb-4">Évolution des réservations (12 mois)</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.reservationsData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                  <XAxis dataKey="mois" axisLine={false} tickLine={false} tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }} width={30} />
                  <Tooltip />
                  <Bar dataKey="total" fill="hsl(222, 47%, 35%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Occupancy Rate Chart - Visible to all */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-base font-semibold mb-4">Évolution du taux d'occupation (12 mois)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={stats?.occupancyData || []}>
                <defs>
                  <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(222, 47%, 35%)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(222, 47%, 35%)" stopOpacity={0.3}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis 
                  dataKey="mois" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                  tickFormatter={(value) => `${value}%`}
                  domain={[0, 100]}
                  width={45}
                />
                <Tooltip 
                  formatter={(value: number) => [`${value}%`, "Taux d'occupation"]}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.fullDate;
                    }
                    return label;
                  }}
                  contentStyle={{
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    border: '1px solid hsl(214, 32%, 91%)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar 
                  dataKey="taux" 
                  fill="url(#colorOccupancy)"
                  radius={[4, 4, 0, 0]}
                />
                <Line 
                  type="monotone" 
                  dataKey="taux" 
                  stroke="hsl(167, 76%, 38%)" 
                  strokeWidth={2}
                  dot={{ fill: 'hsl(167, 76%, 38%)', strokeWidth: 0, r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 - Reservations and Finances */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Reservations Evolution Chart */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-base font-semibold mb-4">Évolution des réservations (12 mois)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.reservationsData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis 
                  dataKey="mois" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                  width={30}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      confirmees: "Confirmées",
                      annulees: "Annulées",
                      total: "Total",
                    };
                    return [value, labels[name] || name];
                  }}
                  labelFormatter={(label, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.fullDate;
                    }
                    return label;
                  }}
                  contentStyle={{
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    border: '1px solid hsl(214, 32%, 91%)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend 
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      confirmees: "Confirmées",
                      annulees: "Annulées",
                    };
                    return labels[value] || value;
                  }}
                />
                <Bar 
                  dataKey="confirmees" 
                  stackId="a"
                  fill="hsl(167, 76%, 38%)"
                  radius={[0, 0, 0, 0]}
                />
                <Bar 
                  dataKey="annulees" 
                  stackId="a"
                  fill="hsl(0, 84%, 60%)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue vs Expenses Chart - Only for users with finance access */}
        {permissions.canViewFinances && (
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-base font-semibold mb-4">Revenus vs Dépenses (12 mois)</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.financesData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                  <XAxis 
                    dataKey="mois" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 47%)', fontSize: 11 }}
                    tickFormatter={(value) => formatXOFShort(value)}
                    width={50}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = {
                        revenus: "Revenus",
                        depenses: "Dépenses",
                        resultat: "Résultat net",
                      };
                      return [formatXOF(value), labels[name] || name];
                    }}
                    labelFormatter={(label, payload) => {
                      if (payload && payload[0]) {
                        return payload[0].payload.fullDate;
                      }
                      return label;
                    }}
                    contentStyle={{
                      backgroundColor: 'hsl(0, 0%, 100%)',
                      border: '1px solid hsl(214, 32%, 91%)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Legend 
                    formatter={(value) => {
                      const labels: Record<string, string> = {
                        revenus: "Revenus",
                        depenses: "Dépenses",
                        resultat: "Résultat net",
                      };
                      return labels[value] || value;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenus" 
                    stroke="hsl(167, 76%, 38%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(167, 76%, 38%)', strokeWidth: 0, r: 3 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="depenses" 
                    stroke="hsl(0, 84%, 60%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(0, 84%, 60%)', strokeWidth: 0, r: 3 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="resultat" 
                    stroke="hsl(222, 47%, 35%)" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ fill: 'hsl(222, 47%, 35%)', strokeWidth: 0, r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Client Receivables Summary - Only for users with finance access */}
      {permissions.canViewFinances && (
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold">Synthèse des créances clients</h3>
          </div>
          <ClientReceivablesTable />
        </div>
      )}

      {/* Top Partners and Recent Reservations */}
      <div className="grid gap-6 lg:grid-cols-3">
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
                  <p className="font-semibold text-success text-sm">{formatXOF(partner.ca)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucun partenaire pour le moment</p>
            )}
          </div>
        </div>

        {/* Recent Reservations */}
        <div className="lg:col-span-2">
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
    </div>
  );
}
