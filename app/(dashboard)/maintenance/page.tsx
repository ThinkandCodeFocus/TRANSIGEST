"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Wrench,
  ChevronLeft,
  ChevronRight,
  FileText,
  X,
  Calendar,
  ExternalLink,
  DollarSign,
  Car,
  Hash,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { KPICard } from "@/components/kpi-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Empty } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"

interface Maintenance {
  id: number
  date: string
  vehiculeId: number
  vehiculeMatricule: string
  type: "Révision" | "Réparation" | "Pneu" | "Carrosserie" | "Autre"
  description: string
  prixPieces: number
  mainOeuvre: number
  total: number
  prestataire: string
  lienFacture?: string
}

const vehicules = [
  { id: 1, matricule: "AB-123-CD" },
  { id: 2, matricule: "EF-456-GH" },
  { id: 3, matricule: "IJ-789-KL" },
  { id: 4, matricule: "MN-012-OP" },
  { id: 5, matricule: "QR-345-ST" },
]

const maintenanceData: Maintenance[] = [
  { id: 1, date: "2026-03-20", vehiculeId: 1, vehiculeMatricule: "AB-123-CD", type: "Révision", description: "Vidange + filtres + contrôle général", prixPieces: 35000, mainOeuvre: 15000, total: 50000, prestataire: "Garage Central", lienFacture: "https://example.com/facture1.pdf" },
  { id: 2, date: "2026-03-18", vehiculeId: 5, vehiculeMatricule: "QR-345-ST", type: "Réparation", description: "Remplacement alternateur", prixPieces: 120000, mainOeuvre: 45000, total: 165000, prestataire: "Auto Mécanique Plus" },
  { id: 3, date: "2026-03-15", vehiculeId: 2, vehiculeMatricule: "EF-456-GH", type: "Pneu", description: "Remplacement 4 pneus + équilibrage", prixPieces: 180000, mainOeuvre: 20000, total: 200000, prestataire: "Pneu Express", lienFacture: "https://example.com/facture3.pdf" },
  { id: 4, date: "2026-03-12", vehiculeId: 3, vehiculeMatricule: "IJ-789-KL", type: "Carrosserie", description: "Réparation aile arrière droite", prixPieces: 45000, mainOeuvre: 60000, total: 105000, prestataire: "Carrosserie Moderne" },
  { id: 5, date: "2026-03-10", vehiculeId: 5, vehiculeMatricule: "QR-345-ST", type: "Réparation", description: "Diagnostic moteur + nettoyage injecteurs", prixPieces: 25000, mainOeuvre: 35000, total: 60000, prestataire: "Auto Mécanique Plus" },
  { id: 6, date: "2026-03-05", vehiculeId: 4, vehiculeMatricule: "MN-012-OP", type: "Révision", description: "Révision 50 000 km", prixPieces: 65000, mainOeuvre: 25000, total: 90000, prestataire: "Garage Central", lienFacture: "https://example.com/facture6.pdf" },
]

const typeOptions = ["Révision", "Réparation", "Pneu", "Carrosserie", "Autre"] as const

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA'
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function getTypeBadge(type: Maintenance["type"]) {
  const styles: Record<Maintenance["type"], string> = {
    "Révision": "bg-primary/20 text-primary border-primary/30",
    "Réparation": "bg-destructive/20 text-destructive border-destructive/30",
    "Pneu": "bg-accent/20 text-accent-foreground border-accent/30",
    "Carrosserie": "bg-warning/20 text-warning-foreground border-warning/30",
    "Autre": "bg-muted text-muted-foreground border-border",
  }
  return <Badge className={styles[type]}>{type}</Badge>
}

function MaintenancePageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [maintenances, setMaintenances] = useState<Maintenance[]>(maintenanceData)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterVehicule, setFilterVehicule] = useState<string>("all")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterDateDebut, setFilterDateDebut] = useState("")
  const [filterDateFin, setFilterDateFin] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Open dialog if action=nouveau is in URL
  useEffect(() => {
    if (searchParams.get("action") === "nouveau") {
      setIsAddDialogOpen(true)
      router.replace("/maintenance", { scroll: false })
    }
  }, [searchParams, router])

  // Form state
  const today = new Date().toISOString().split('T')[0]
  const [formData, setFormData] = useState({
    date: today,
    vehiculeId: "",
    type: "Révision" as Maintenance["type"],
    description: "",
    prixPieces: 0,
    mainOeuvre: 0,
    prestataire: "",
    lienFacture: "",
  })

  // Calculate totals
  const totalThisMonth = maintenances
    .filter(m => m.date.startsWith("2026-03"))
    .reduce((sum, m) => sum + m.total, 0)
  
  const operationsThisMonth = maintenances.filter(m => m.date.startsWith("2026-03")).length

  const vehiculeMostExpensive = maintenances.reduce((acc, m) => {
    acc[m.vehiculeMatricule] = (acc[m.vehiculeMatricule] || 0) + m.total
    return acc
  }, {} as Record<string, number>)
  
  const mostExpensiveVehicule = Object.entries(vehiculeMostExpensive)
    .sort((a, b) => b[1] - a[1])[0]

  // Filter maintenances
  const filteredMaintenances = maintenances.filter((m) => {
    const matchesSearch = m.vehiculeMatricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.prestataire.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesVehicule = filterVehicule === "all" || m.vehiculeMatricule === filterVehicule
    const matchesType = filterType === "all" || m.type === filterType
    const matchesDateDebut = !filterDateDebut || m.date >= filterDateDebut
    const matchesDateFin = !filterDateFin || m.date <= filterDateFin
    return matchesSearch && matchesVehicule && matchesType && matchesDateDebut && matchesDateFin
  })

  // Pagination
  const totalPages = Math.ceil(filteredMaintenances.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedMaintenances = filteredMaintenances.slice(startIndex, startIndex + itemsPerPage)

  const resetForm = () => {
    setFormData({
      date: today,
      vehiculeId: "",
      type: "Révision",
      description: "",
      prixPieces: 0,
      mainOeuvre: 0,
      prestataire: "",
      lienFacture: "",
    })
  }

  const handleSubmit = async () => {
    if (!formData.vehiculeId || !formData.date || !formData.description || !formData.prestataire) {
      toast.error("Veuillez remplir tous les champs obligatoires")
      return
    }

    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 800))

    const vehicule = vehicules.find(v => v.id.toString() === formData.vehiculeId)!
    const newMaintenance: Maintenance = {
      id: Math.max(...maintenances.map(m => m.id)) + 1,
      date: formData.date,
      vehiculeId: vehicule.id,
      vehiculeMatricule: vehicule.matricule,
      type: formData.type,
      description: formData.description,
      prixPieces: formData.prixPieces,
      mainOeuvre: formData.mainOeuvre,
      total: formData.prixPieces + formData.mainOeuvre,
      prestataire: formData.prestataire,
      lienFacture: formData.lienFacture || undefined,
    }

    setMaintenances([newMaintenance, ...maintenances])
    setIsAddDialogOpen(false)
    resetForm()
    setIsSubmitting(false)
    toast.success("Opération de maintenance enregistrée")
  }

  const handleDelete = (id: number) => {
    setMaintenances(maintenances.filter(m => m.id !== id))
    toast.success("Opération supprimée")
  }

  const hasActiveFilters = filterVehicule !== "all" || filterType !== "all" || filterDateDebut || filterDateFin

  const clearFilters = () => {
    setFilterVehicule("all")
    setFilterType("all")
    setFilterDateDebut("")
    setFilterDateFin("")
    setSearchQuery("")
  }

  const formTotal = formData.prixPieces + formData.mainOeuvre

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Maintenance"
        description="Suivi des opérations de maintenance et réparations"
        breadcrumbs={[{ label: "Maintenance" }]}
        actions={
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Nouvelle opération
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Nouvelle opération de maintenance</DialogTitle>
                <DialogDescription>
                  Enregistrez une nouvelle opération de maintenance ou réparation
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicule">Véhicule *</Label>
                    <Select
                      value={formData.vehiculeId}
                      onValueChange={(value) => setFormData({ ...formData, vehiculeId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicules.map((v) => (
                          <SelectItem key={v.id} value={v.id.toString()}>
                            {v.matricule}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type d&apos;opération *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as Maintenance["type"] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Décrivez l'opération effectuée..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="prixPieces">Prix pièces (FCFA)</Label>
                    <Input
                      id="prixPieces"
                      type="number"
                      min={0}
                      value={formData.prixPieces || ""}
                      onChange={(e) => setFormData({ ...formData, prixPieces: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mainOeuvre">Main d&apos;oeuvre (FCFA)</Label>
                    <Input
                      id="mainOeuvre"
                      type="number"
                      min={0}
                      value={formData.mainOeuvre || ""}
                      onChange={(e) => setFormData({ ...formData, mainOeuvre: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="text-lg font-bold text-foreground">{formatCurrency(formTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prestataire">Prestataire *</Label>
                  <Input
                    id="prestataire"
                    placeholder="Nom du garage ou prestataire"
                    value={formData.prestataire}
                    onChange={(e) => setFormData({ ...formData, prestataire: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lienFacture">Lien facture PDF (optionnel)</Label>
                  <Input
                    id="lienFacture"
                    type="url"
                    placeholder="https://..."
                    value={formData.lienFacture}
                    onChange={(e) => setFormData({ ...formData, lienFacture: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm(); }}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                  Enregistrer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        {/* KPI Cards */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <KPICard
            title="Total dépensé ce mois"
            value={formatCurrency(totalThisMonth)}
            icon={DollarSign}
            variant="primary"
          />
          <KPICard
            title="Nombre d'opérations"
            value={operationsThisMonth.toString()}
            description="ce mois"
            icon={Hash}
          />
          <KPICard
            title="Véhicule le plus coûteux"
            value={mostExpensiveVehicule?.[0] || "-"}
            description={mostExpensiveVehicule ? formatCurrency(mostExpensiveVehicule[1]) : ""}
            icon={Car}
            variant="warning"
          />
        </div>

        {/* Filters */}
        <Card className="glass-card glass-card-dark">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par véhicule, description ou prestataire..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      className="w-[140px]"
                      value={filterDateDebut}
                      onChange={(e) => setFilterDateDebut(e.target.value)}
                    />
                    <span className="text-muted-foreground">-</span>
                    <Input
                      type="date"
                      className="w-[140px]"
                      value={filterDateFin}
                      onChange={(e) => setFilterDateFin(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={filterVehicule} onValueChange={setFilterVehicule}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Véhicule" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous véhicules</SelectItem>
                    {vehicules.map((v) => (
                      <SelectItem key={v.id} value={v.matricule}>{v.matricule}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous types</SelectItem>
                    {typeOptions.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-1" />
                    Effacer
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="glass-card glass-card-dark">
          <CardContent className="p-0">
            {filteredMaintenances.length === 0 ? (
              <Empty
                icon={Wrench}
                title="Aucune opération trouvée"
                description={searchQuery || hasActiveFilters 
                  ? "Essayez de modifier vos filtres de recherche"
                  : "Commencez par ajouter votre première opération de maintenance"
                }
              >
                {!searchQuery && !hasActiveFilters && (
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Nouvelle opération
                  </Button>
                )}
              </Empty>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Véhicule</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="hidden md:table-cell">Description</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="hidden lg:table-cell">Prestataire</TableHead>
                        <TableHead className="hidden lg:table-cell">Facture</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedMaintenances.map((maintenance) => (
                        <TableRow key={maintenance.id} className="animate-fade-in">
                          <TableCell className="font-medium">{formatDate(maintenance.date)}</TableCell>
                          <TableCell>{maintenance.vehiculeMatricule}</TableCell>
                          <TableCell>{getTypeBadge(maintenance.type)}</TableCell>
                          <TableCell className="hidden md:table-cell max-w-[200px] truncate">
                            {maintenance.description}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(maintenance.total)}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">{maintenance.prestataire}</TableCell>
                          <TableCell className="hidden lg:table-cell">
                            {maintenance.lienFacture ? (
                              <a
                                href={maintenance.lienFacture}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary hover:underline"
                              >
                                <FileText className="h-4 w-4" />
                                <span className="sr-only">Voir facture</span>
                              </a>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Supprimer l&apos;opération</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Êtes-vous sûr de vouloir supprimer cette opération de maintenance ? 
                                    Cette action est irréversible.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => handleDelete(maintenance.id)}
                                  >
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-4 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Afficher</span>
                    <Select value={itemsPerPage.toString()} onValueChange={(v) => { setItemsPerPage(parseInt(v)); setCurrentPage(1); }}>
                      <SelectTrigger className="w-[70px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                    <span>sur {filteredMaintenances.length} résultats</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Page {currentPage} sur {totalPages || 1}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function MaintenancePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      }
    >
      <MaintenancePageContent />
    </Suspense>
  )
}
