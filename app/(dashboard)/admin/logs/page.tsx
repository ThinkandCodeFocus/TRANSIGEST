"use client"

import { useState } from "react"
import {
  FileText,
  Search,
  Filter,
  Download,
  Calendar,
  User,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/page-header"

interface LogEntry {
  id: string
  timestamp: string
  type: "info" | "success" | "warning" | "error"
  action: string
  description: string
  user: string
  ip: string
  module: string
}

const mockLogs: LogEntry[] = [
  {
    id: "LOG001",
    timestamp: "2024-01-20 14:32:15",
    type: "success",
    action: "LOGIN",
    description: "Connexion réussie",
    user: "Mamadou Diallo",
    ip: "192.168.1.100",
    module: "Auth",
  },
  {
    id: "LOG002",
    timestamp: "2024-01-20 14:30:45",
    type: "info",
    action: "CREATE",
    description: "Nouveau véhicule ajouté: DK-1234-AA",
    user: "Fatou Ndiaye",
    ip: "192.168.1.101",
    module: "Véhicules",
  },
  {
    id: "LOG003",
    timestamp: "2024-01-20 14:28:30",
    type: "warning",
    action: "UPDATE",
    description: "Tentative de modification d'un enregistrement verrouillé",
    user: "Ibrahima Sow",
    ip: "192.168.1.102",
    module: "Recettes",
  },
  {
    id: "LOG004",
    timestamp: "2024-01-20 14:25:00",
    type: "error",
    action: "DELETE",
    description: "Échec de suppression: permissions insuffisantes",
    user: "Ousmane Fall",
    ip: "192.168.1.103",
    module: "Maintenance",
  },
  {
    id: "LOG005",
    timestamp: "2024-01-20 14:20:15",
    type: "success",
    action: "EXPORT",
    description: "Export PDF généré avec succès",
    user: "Aminata Ba",
    ip: "192.168.1.104",
    module: "Rapports",
  },
  {
    id: "LOG006",
    timestamp: "2024-01-20 14:15:00",
    type: "info",
    action: "VIEW",
    description: "Consultation du tableau de bord",
    user: "Mamadou Diallo",
    ip: "192.168.1.100",
    module: "Dashboard",
  },
  {
    id: "LOG007",
    timestamp: "2024-01-20 14:10:30",
    type: "success",
    action: "CREATE",
    description: "Nouvelle recette enregistrée: 45,000 FCFA",
    user: "Ibrahima Sow",
    ip: "192.168.1.102",
    module: "Recettes",
  },
  {
    id: "LOG008",
    timestamp: "2024-01-20 14:05:00",
    type: "warning",
    action: "ALERT",
    description: "Maintenance préventive requise: VH003",
    user: "Système",
    ip: "-",
    module: "Maintenance",
  },
  {
    id: "LOG009",
    timestamp: "2024-01-20 14:00:00",
    type: "info",
    action: "UPDATE",
    description: "Mise à jour du statut véhicule: VH002 → En maintenance",
    user: "Fatou Ndiaye",
    ip: "192.168.1.101",
    module: "Véhicules",
  },
  {
    id: "LOG010",
    timestamp: "2024-01-20 13:55:45",
    type: "error",
    action: "LOGIN",
    description: "Tentative de connexion échouée (3ème essai)",
    user: "Inconnu",
    ip: "192.168.1.200",
    module: "Auth",
  },
]

const typeConfig = {
  info: {
    label: "Info",
    icon: Info,
    color: "bg-primary/10 text-primary border-primary/20",
  },
  success: {
    label: "Succès",
    icon: CheckCircle2,
    color: "bg-success/10 text-success border-success/20",
  },
  warning: {
    label: "Attention",
    icon: AlertTriangle,
    color: "bg-warning/10 text-warning-foreground border-warning/20",
  },
  error: {
    label: "Erreur",
    icon: XCircle,
    color: "bg-destructive/10 text-destructive border-destructive/20",
  },
}

export default function LogsPage() {
  const [logs] = useState<LogEntry[]>(mockLogs)
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [moduleFilter, setModuleFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const logsPerPage = 10

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === "all" || log.type === typeFilter
    const matchesModule = moduleFilter === "all" || log.module === moduleFilter
    return matchesSearch && matchesType && matchesModule
  })

  const totalPages = Math.ceil(filteredLogs.length / logsPerPage)
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * logsPerPage,
    currentPage * logsPerPage
  )

  const modules = [...new Set(logs.map((l) => l.module))]

  const stats = {
    total: logs.length,
    errors: logs.filter((l) => l.type === "error").length,
    warnings: logs.filter((l) => l.type === "warning").length,
    today: logs.filter((l) => l.timestamp.startsWith("2024-01-20")).length,
  }

  return (
    <div className="flex flex-col gap-6 p-6 animate-fade-in">
      <PageHeader
        title="Journal d'Activité"
        description="Consultez l'historique des actions et événements système"
        breadcrumbs={[
          { label: "Administration", href: "/admin" },
          { label: "Logs" },
        ]}
      >
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total entrées
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Aujourd&apos;hui
            </CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.today}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avertissements
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning-foreground">
              {stats.warnings}
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Erreurs
            </CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {stats.errors}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="glass-card">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher dans les logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="success">Succès</SelectItem>
                  <SelectItem value="warning">Attention</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                </SelectContent>
              </Select>
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Module" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les modules</SelectItem>
                  {modules.map((module) => (
                    <SelectItem key={module} value={module}>
                      {module}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card className="glass-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Horodatage</TableHead>
                <TableHead className="w-[100px]">Type</TableHead>
                <TableHead className="w-[100px]">Action</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[150px]">Utilisateur</TableHead>
                <TableHead className="w-[120px]">Module</TableHead>
                <TableHead className="w-[120px]">IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLogs.map((log) => {
                const TypeIcon = typeConfig[log.type].icon
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-xs">{log.timestamp}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`gap-1.5 ${typeConfig[log.type].color}`}
                      >
                        <TypeIcon className="h-3 w-3" />
                        {typeConfig[log.type].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs font-medium">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{log.description}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        {log.user}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal">
                        {log.module}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs text-muted-foreground">
                        {log.ip}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Affichage de {(currentPage - 1) * logsPerPage + 1} à{" "}
          {Math.min(currentPage * logsPerPage, filteredLogs.length)} sur{" "}
          {filteredLogs.length} entrées
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {currentPage} sur {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
