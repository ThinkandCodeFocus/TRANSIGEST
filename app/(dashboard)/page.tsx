"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Car,
  Receipt,
  CreditCard,
  Wrench,
  Plus,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  X,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { KPICard } from "@/components/kpi-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts"

// Données de démonstration
const revenueData = [
  { date: "01 Mar", taxi1: 45000, taxi2: 52000, bus1: 85000 },
  { date: "05 Mar", taxi1: 48000, taxi2: 49000, bus1: 82000 },
  { date: "10 Mar", taxi1: 42000, taxi2: 55000, bus1: 88000 },
  { date: "15 Mar", taxi1: 51000, taxi2: 48000, bus1: 91000 },
  { date: "20 Mar", taxi1: 49000, taxi2: 53000, bus1: 86000 },
  { date: "25 Mar", taxi1: 47000, taxi2: 51000, bus1: 89000 },
]

const distributionData = [
  { name: "Chauffeur", value: 40, fill: "var(--color-chart-1)" },
  { name: "Entreprise", value: 35, fill: "var(--color-chart-2)" },
  { name: "Client", value: 25, fill: "var(--color-chart-3)" },
]

const objectifData = [
  { vehicule: "AB-123-CD", objectif: 50000, reel: 48000 },
  { vehicule: "EF-456-GH", objectif: 50000, reel: 53000 },
  { vehicule: "IJ-789-KL", objectif: 80000, reel: 85000 },
  { vehicule: "MN-012-OP", objectif: 50000, reel: 42000 },
]

const recentRecettes = [
  { id: 1, date: "25 Mar 2026", vehicule: "AB-123-CD", chauffeur: "Mamadou Diallo", montant: 48000, statut: "Normal" },
  { id: 2, date: "25 Mar 2026", vehicule: "EF-456-GH", chauffeur: "Ibrahima Sow", montant: 53000, statut: "Normal" },
  { id: 3, date: "25 Mar 2026", vehicule: "IJ-789-KL", chauffeur: "Ousmane Ba", montant: 85000, statut: "Normal" },
  { id: 4, date: "24 Mar 2026", vehicule: "MN-012-OP", chauffeur: "Aliou Ndiaye", montant: 32000, statut: "Pluie" },
  { id: 5, date: "24 Mar 2026", vehicule: "QR-345-ST", chauffeur: "Moussa Diop", montant: 0, statut: "Panne" },
]

const alerts = [
  { id: 1, type: "warning", title: "Véhicule en panne", message: "QR-345-ST est immobilisé depuis 2 jours" },
  { id: 2, type: "destructive", title: "Dette critique", message: "Aliou Ndiaye a accumulé 150,000 FCFA de dette" },
]

const chartConfig: ChartConfig = {
  taxi1: {
    label: "Taxi AB-123-CD",
    color: "var(--chart-1)",
  },
  taxi2: {
    label: "Taxi EF-456-GH",
    color: "var(--chart-2)",
  },
  bus1: {
    label: "Bus IJ-789-KL",
    color: "var(--chart-3)",
  },
}

const barChartConfig: ChartConfig = {
  objectif: {
    label: "Objectif",
    color: "var(--chart-1)",
  },
  reel: {
    label: "Réel",
    color: "var(--chart-2)",
  },
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value) + ' FCFA'
}

function getStatusBadge(statut: string) {
  switch (statut) {
    case "Normal":
      return <Badge className="bg-success/20 text-success border-success/30">Normal</Badge>
    case "Pluie":
      return <Badge className="bg-primary/20 text-primary border-primary/30">Pluie</Badge>
    case "Panne":
      return <Badge className="bg-destructive/20 text-destructive border-destructive/30">Panne</Badge>
    case "Malade":
      return <Badge className="bg-warning/20 text-warning-foreground border-warning/30">Malade</Badge>
    default:
      return <Badge variant="secondary">{statut}</Badge>
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([])

  const visibleAlerts = alerts.filter(alert => !dismissedAlerts.includes(alert.id))

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de votre flotte de véhicules"
        actions={
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => router.push("/vehicules?action=nouveau")}
            >
              <Plus className="h-4 w-4 mr-1" />
              Véhicule
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => router.push("/maintenance?action=nouveau")}
            >
              <Wrench className="h-4 w-4 mr-1" />
              Maintenance
            </Button>
            <Button 
              size="sm"
              onClick={() => router.push("/recettes?action=nouveau")}
            >
              <Plus className="h-4 w-4 mr-1" />
              Recette
            </Button>
          </div>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-6">
        {/* Alertes */}
        {visibleAlerts.length > 0 && (
          <div className="space-y-2">
            {visibleAlerts.map((alert) => (
              <Alert 
                key={alert.id} 
                variant={alert.type as "default" | "destructive"}
                className="animate-fade-in relative"
              >
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{alert.title}</AlertTitle>
                <AlertDescription>{alert.message}</AlertDescription>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 h-6 w-6"
                  onClick={() => setDismissedAlerts(prev => [...prev, alert.id])}
                >
                  <X className="h-4 w-4" />
                </Button>
              </Alert>
            ))}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Total véhicules"
            value="12"
            description="10 actifs, 2 en panne"
            icon={Car}
            variant="primary"
          />
          <KPICard
            title="Recettes du jour"
            value={formatCurrency(218000)}
            trend={{ value: 12.5, isPositive: true }}
            description="vs hier"
            icon={Receipt}
            variant="success"
          />
          <KPICard
            title="Dettes en cours"
            value={formatCurrency(450000)}
            trend={{ value: 5.2, isPositive: false }}
            description="cette semaine"
            icon={CreditCard}
            variant="destructive"
          />
          <KPICard
            title="Maintenances ce mois"
            value="8"
            description="Total: 1,250,000 FCFA"
            icon={Wrench}
            variant="warning"
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Line Chart - Revenue */}
          <Card className="glass-card glass-card-dark">
            <CardHeader>
              <CardTitle className="text-lg">Recettes 30 derniers jours</CardTitle>
              <CardDescription>Par véhicule</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fill: 'var(--muted-foreground)' }} />
                  <YAxis 
                    className="text-xs" 
                    tick={{ fill: 'var(--muted-foreground)' }}
                    tickFormatter={(value) => `${(value / 1000)}k`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="taxi1" 
                    stroke="var(--color-chart-1)" 
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="taxi2" 
                    stroke="var(--color-chart-2)" 
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bus1" 
                    stroke="var(--color-chart-3)" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Donut Chart - Distribution */}
          <Card className="glass-card glass-card-dark">
            <CardHeader>
              <CardTitle className="text-lg">Répartition des recettes</CardTitle>
              <CardDescription>Chauffeur / Entreprise / Client</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                    labelLine={false}
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Bar Chart - Objectif vs Réel */}
        <Card className="glass-card glass-card-dark">
          <CardHeader>
            <CardTitle className="text-lg">Objectif vs Recette réelle</CardTitle>
            <CardDescription>Comparaison par véhicule cette semaine</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={barChartConfig} className="h-[300px] w-full">
              <BarChart data={objectifData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="vehicule" className="text-xs" tick={{ fill: 'var(--muted-foreground)' }} />
                <YAxis 
                  className="text-xs" 
                  tick={{ fill: 'var(--muted-foreground)' }}
                  tickFormatter={(value) => `${(value / 1000)}k`}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="objectif" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reel" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Recettes Table */}
        <Card className="glass-card glass-card-dark">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">5 dernières recettes</CardTitle>
              <CardDescription>Historique récent des saisies</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/recettes">Voir tout</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Véhicule</TableHead>
                  <TableHead className="hidden md:table-cell">Chauffeur</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRecettes.map((recette) => (
                  <TableRow key={recette.id} className="animate-fade-in">
                    <TableCell className="font-medium">{recette.date}</TableCell>
                    <TableCell>{recette.vehicule}</TableCell>
                    <TableCell className="hidden md:table-cell">{recette.chauffeur}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(recette.montant)}
                    </TableCell>
                    <TableCell>{getStatusBadge(recette.statut)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
