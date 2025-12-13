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
  Building2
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

// Mock data
const revenueData = [
  { mois: "Jan", ca: 12500 },
  { mois: "Fév", ca: 15200 },
  { mois: "Mar", ca: 18400 },
  { mois: "Avr", ca: 16800 },
  { mois: "Mai", ca: 21500 },
  { mois: "Juin", ca: 24200 },
];

const recentReservations = [
  { id: "1", client: "Marie Dupont", logement: "Studio A1", entree: "15/01/2025", sortie: "22/01/2025", statut: "Confirmée" },
  { id: "2", client: "Jean Martin", logement: "Appt B2", entree: "18/01/2025", sortie: "25/01/2025", statut: "Confirmée" },
  { id: "3", client: "Sophie Bernard", logement: "Suite C1", entree: "20/01/2025", sortie: "27/01/2025", statut: "Reportée" },
  { id: "4", client: "Pierre Moreau", logement: "Studio A3", entree: "22/01/2025", sortie: "29/01/2025", statut: "Annulée" },
];

const topPartenaires = [
  { id: "1", nom: "Booking.com", reservations: 45, ca: "32 450 €" },
  { id: "2", nom: "Airbnb", reservations: 38, ca: "28 120 €" },
  { id: "3", nom: "Agence Locale", reservations: 22, ca: "18 600 €" },
];

const topCanaux = [
  { id: "1", nom: "Site direct", reservations: 52, pourcentage: 35 },
  { id: "2", nom: "Booking.com", reservations: 45, pourcentage: 30 },
  { id: "3", nom: "Airbnb", reservations: 38, pourcentage: 25 },
];

const getStatusVariant = (status: string) => {
  switch (status) {
    case "Confirmée": return "success";
    case "Reportée": return "warning";
    case "Annulée": return "destructive";
    default: return "default";
  }
};

export default function Dashboard() {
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
              <SelectItem value="res1">Résidence Lumière</SelectItem>
              <SelectItem value="res2">Résidence Horizon</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Réservations"
          value="148"
          icon={CalendarCheck}
          trend={{ value: 12, isPositive: true }}
        />
        <KpiCard
          title="Taux d'occupation"
          value="87%"
          icon={TrendingUp}
          trend={{ value: 5, isPositive: true }}
        />
        <KpiCard
          title="Chiffre d'affaires"
          value="108 650 €"
          icon={Wallet}
          trend={{ value: 18, isPositive: true }}
        />
        <KpiCard
          title="Dépenses totales"
          value="24 320 €"
          icon={ArrowDownCircle}
          trend={{ value: 3, isPositive: false }}
        />
        <KpiCard
          title="Résultat net"
          value="84 330 €"
          icon={Calculator}
          trend={{ value: 22, isPositive: true }}
        />
      </div>

      {/* Charts and Tables Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <h3 className="text-base font-semibold mb-4">Évolution du chiffre d'affaires</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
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
            {topPartenaires.map((partner, index) => (
              <div key={partner.id} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{partner.nom}</p>
                  <p className="text-sm text-muted-foreground">{partner.reservations} réservations</p>
                </div>
                <p className="font-semibold text-success">{partner.ca}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <h4 className="text-sm font-semibold mb-3 text-muted-foreground">Top 3 canaux d'acquisition</h4>
            <div className="space-y-3">
              {topCanaux.map((canal) => (
                <div key={canal.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>{canal.nom}</span>
                    <span className="font-medium">{canal.pourcentage}%</span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${canal.pourcentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
          data={recentReservations}
        />
      </div>
    </div>
  );
}
