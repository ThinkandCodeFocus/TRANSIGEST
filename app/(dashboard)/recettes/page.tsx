"use client"

import { Suspense, useState, useMemo, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
  Receipt,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  X,
  Calendar,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Switch } from "@/components/ui/switch"
import { Empty } from "@/components/ui/empty"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { Spinner } from "@/components/ui/spinner"

interface Recette {
  id: number
  date: string
  vehiculeId: number
  vehiculeMatricule: string
  chauffeur: string
  montant: number
  partChauffeur: number
  partEntreprise: number
  partClient: number
  statut: "Normal" | "Pluie" | "Panne" | "Malade" | "Garé" | "Réunion"
  objectif: number
  detteGeneree: boolean
}

const vehicules = [
  { id: 1, matricule: "AB-123-CD", chauffeur: "Mamadou Diallo", objectif: 50000, partChauffeur: 40, partEntreprise: 35, partClient: 25 },
  { id: 2, matricule: "EF-456-GH", chauffeur: "Ibrahima Sow", objectif: 50000, partChauffeur: 40, partEntreprise: 35, partClient: 25 },
  { id: 3, matricule: "IJ-789-KL", chauffeur: "Ousmane Ba", objectif: 80000, partChauffeur: 35, partEntreprise: 40, partClient: 25 },
  { id: 4, matricule: "MN-012-OP", chauffeur: "Aliou Ndiaye", objectif: 50000, partChauffeur: 40, partEntreprise: 35, partClient: 25 },
  { id: 5, matricule: "QR-345-ST", chauffeur: "Moussa Diop", objectif: 100000, partChauffeur: 35, partEntreprise: 40, partClient: 25 },
]

const recettesData: Recette[] = [
  { id: 1, date: "2026-03-25", vehiculeId: 1, vehiculeMatricule: "AB-123-CD", chauffeur: "Mamadou Diallo", montant: 48000, partChauffeur: 19200, partEntreprise: 16800, partClient: 12000, statut: "Normal", objectif: 50000, detteGeneree: true },
  { id: 2, date: "2026-03-25", vehiculeId: 2, vehiculeMatricule: "EF-456-GH", chauffeur: "Ibrahima Sow", montant: 53000, partChauffeur: 21200, partEntreprise: 18550, partClient: 13250, statut: "Normal", objectif: 50000, detteGeneree: false },
  { id: 3, date: "2026-03-25", vehiculeId: 3, vehiculeMatricule: "IJ-789-KL", chauffeur: "Ousmane Ba", montant: 85000, partChauffeur: 29750, partEntreprise: 34000, partClient: 21250, statut: "Normal", objectif: 80000, detteGeneree: false },
  { id: 4, date: "2026-03-24", vehiculeId: 4, vehiculeMatricule: "MN-012-OP", chauffeur: "Aliou Ndiaye", montant: 32000, partChauffeur: 12800, partEntreprise: 11200, partClient: 8000, statut: "Pluie", objectif: 50000, detteGeneree: true },
  { id: 5, date: "2026-03-24", vehiculeId: 5, vehiculeMatricule: "QR-345-ST", chauffeur: "Moussa Diop", montant: 0, partChauffeur: 0, partEntreprise: 0, partClient: 0, statut: "Panne", objectif: 100000, detteGeneree: false },
  { id: 6, date: "2026-03-23", vehiculeId: 1, vehiculeMatricule: "AB-123-CD", chauffeur: "Mamadou Diallo", montant: 52000, partChauffeur: 20800, partEntreprise: 18200, partClient: 13000, statut: "Normal", objectif: 50000, detteGeneree: false },
  { id: 7, date: "2026-03-23", vehiculeId: 2, vehiculeMatricule: "EF-456-GH", chauffeur: "Ibrahima Sow", montant: 48500, partChauffeur: 19400, partEntreprise: 16975, partClient: 12125, statut: "Normal", objectif: 50000, detteGeneree: true },
  { id: 8, date: "2026-03-22", vehiculeId: 3, vehiculeMatricule: "IJ-789-KL", chauffeur: "Ousmane Ba", montant: 78000, partChauffeur: 27300, partEntreprise: 31200, partClient: 19500, statut: "Malade", objectif: 80000, detteGeneree: true },
]

const statutOptions = ["Normal", "Pluie", "Panne", "Malade", "Garé", "Réunion"] as const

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

function getStatusBadge(statut: Recette["statut"]) {
  const styles: Record<Recette["statut"], string> = {
    "Normal": "bg-success/20 text-success border-success/30",
    "Pluie": "bg-primary/20 text-primary border-primary/30",
    "Panne": "bg-destructive/20 text-destructive border-destructive/30",
    "Malade": "bg-warning/20 text-warning-foreground border-warning/30",
    "Garé": "bg-muted text-muted-foreground border-border",
    "Réunion": "bg-accent/20 text-accent-foreground border-accent/30",
  }
  return <Badge className={styles[statut]}>{statut}</Badge>
}

function RecettesPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [recettes, setRecettes] = useState<Recette[]>(recettesData)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterVehicule, setFilterVehicule] = useState<string>("all")
  const [filterChauffeur, setFilterChauffeur] = useState<string>("all")
  const [filterStatut, setFilterStatut] = useState<string>("all")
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
      router.replace("/recettes", { scroll: false })
    }
  }, [searchParams, router])

  // Form state
  const today = new Date().toISOString().split('T')[0]
  const [formData, setFormData] = useState({
    date: today,
    vehiculeId: "",
    montant: 0,
    statut: "Normal" as Recette["statut"],
  })

  // Calculate parts based on selected vehicle
  const selectedVehicule = vehicules.find(v => v.id.toString() === formData.vehiculeId)
  const partChauffeur = selectedVehicule ? Math.round(formData.montant * selectedVehicule.partChauffeur / 100) : 0
  const partEntreprise = selectedVehicule ? Math.round(formData.montant * selectedVehicule.partEntreprise / 100) : 0
  const partClient = selectedVehicule ? Math.round(formData.montant * selectedVehicule.partClient / 100) : 0
  const isUnderObjectif = selectedVehicule && formData.montant < selectedVehicule.objectif && formData.statut === "Normal"

  // Get unique chauffeurs
  const chauffeurs = [...new Set(vehicules.map(v => v.chauffeur))]

  // Filter recettes
  const filteredRecettes = recettes.filter((r) => {
    const matchesSearch = r.vehiculeMatricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.chauffeur.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesVehicule = filterVehicule === "all" || r.vehiculeMatricule === filterVehicule
    const matchesChauffeur = filterChauffeur === "all" || r.chauffeur === filterChauffeur
    const matchesStatut = filterStatut === "all" || r.statut === filterStatut
    const matchesDateDebut = !filterDateDebut || r.date >= filterDateDebut
    const matchesDateFin = !filterDateFin || r.date <= filterDateFin
    return matchesSearch && matchesVehicule && matchesChauffeur && matchesStatut && matchesDateDebut && matchesDateFin
  })

  // Pagination
  const totalPages = Math.ceil(filteredRecettes.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRecettes = filteredRecettes.slice(startIndex, startIndex + itemsPerPage)

  const resetForm = () => {
    setFormData({
      date: today,
      vehiculeId: "",
      montant: 0,
      statut: "Normal",
    })
  }

  const handleSubmit = async () => {
    if (!formData.vehiculeId || !formData.date) {
      toast.error("Veuillez sélectionner un véhicule et une date")
      return
    }

    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))

    const vehicule = vehicules.find(v => v.id.toString() === formData.vehiculeId)!
    const newRecette: Recette = {
      id: Math.max(...recettes.map(r => r.id)) + 1,
      date: formData.date,
      vehiculeId: vehicule.id,
      vehiculeMatricule: vehicule.matricule,
      chauffeur: vehicule.chauffeur,
      montant: formData.montant,
      partChauffeur,
      partEntreprise,
      partClient,
      statut: formData.statut,
      objectif: vehicule.objectif,
      detteGeneree: isUnderObjectif || false,
    }

    setRecettes([newRecette, ...recettes])
    setIsAddDialogOpen(false)
    resetForm()
    setIsSubmitting(false)
    
    if (isUnderObjectif) {
      toast.warning(`Dette de ${formatCurrency(vehicule.objectif - formData.montant)} générée automatiquement`)
    } else {
      toast.success("Recette enregistrée avec succès")
    }
  }

  const handleDelete = (id: number) => {
    setRecettes(recettes.filter(r => r.id !== id))
    toast.success("Recette supprimée")
  }

  const exportCSV = () => {
    const headers = ["Date", "Véhicule", "Chauffeur", "Montant", "Part Chauffeur", "Part Entreprise", "Part Client", "Statut"]
    const rows = filteredRecettes.map(r => [
      r.date,
      r.vehiculeMatricule,
      r.chauffeur,
      r.montant,
      r.partChauffeur,
      r.partEntreprise,
      r.partClient,
      r.statut
    ])
    
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `recettes-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    toast.success("Export CSV téléchargé")
  }

  const hasActiveFilters = filterVehicule !== "all" || filterChauffeur !== "all" || filterStatut !== "all" || filterDateDebut || filterDateFin

  const clearFilters = () => {
    setFilterVehicule("all")
    setFilterChauffeur("all")
    setFilterStatut("all")
    setFilterDateDebut("")
    setFilterDateFin("")
    setSearchQuery("")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Recettes"
        description="Saisie et historique des recettes journalières"
        breadcrumbs={[{ label: "Recettes" }]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-1" />
              Export CSV
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Saisir recette
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Saisie recette journalière</DialogTitle>
                  <DialogDescription>
                    Enregistrez la recette du jour pour un véhicule
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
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
                              {v.matricule} - {v.chauffeur}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="montant">Montant saisi (FCFA) *</Label>
                    <Input
                      id="montant"
                      type="number"
                      min={0}
                      value={formData.montant || ""}
                      onChange={(e) => setFormData({ ...formData, montant: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                    {selectedVehicule && (
                      <p className="text-xs text-muted-foreground">
                        Objectif journalier: {formatCurrency(selectedVehicule.objectif)}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Statut spécial</Label>
                    <Select
                      value={formData.statut}
                      onValueChange={(value) => setFormData({ ...formData, statut: value as Recette["statut"] })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statutOptions.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedVehicule && formData.montant > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-3">
                        <Label className="text-muted-foreground">Répartition automatique</Label>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="rounded-lg bg-primary/10 p-3 text-center">
                            <p className="text-xs text-muted-foreground">Part chauffeur ({selectedVehicule.partChauffeur}%)</p>
                            <p className="text-sm font-semibold text-primary">{formatCurrency(partChauffeur)}</p>
                          </div>
                          <div className="rounded-lg bg-accent/10 p-3 text-center">
                            <p className="text-xs text-muted-foreground">Part entreprise ({selectedVehicule.partEntreprise}%)</p>
                            <p className="text-sm font-semibold text-accent">{formatCurrency(partEntreprise)}</p>
                          </div>
                          <div className="rounded-lg bg-muted p-3 text-center">
                            <p className="text-xs text-muted-foreground">Part client ({selectedVehicule.partClient}%)</p>
                            <p className="text-sm font-semibold">{formatCurrency(partClient)}</p>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {isUnderObjectif && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Montant inférieur à l&apos;objectif</AlertTitle>
                      <AlertDescription>
                        Une dette de {formatCurrency(selectedVehicule!.objectif - formData.montant)} sera automatiquement générée.
                      </AlertDescription>
                    </Alert>
                  )}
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
          </div>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        {/* Filters */}
        <Card className="glass-card glass-card-dark">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par véhicule ou chauffeur..."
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
                      placeholder="Du"
                    />
                    <span className="text-muted-foreground">-</span>
                    <Input
                      type="date"
                      className="w-[140px]"
                      value={filterDateFin}
                      onChange={(e) => setFilterDateFin(e.target.value)}
                      placeholder="Au"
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
                <Select value={filterChauffeur} onValueChange={setFilterChauffeur}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Chauffeur" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous chauffeurs</SelectItem>
                    {chauffeurs.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterStatut} onValueChange={setFilterStatut}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous statuts</SelectItem>
                    {statutOptions.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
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
            {filteredRecettes.length === 0 ? (
              <Empty
                icon={Receipt}
                title="Aucune recette trouvée"
                description={searchQuery || hasActiveFilters 
                  ? "Essayez de modifier vos filtres de recherche"
                  : "Commencez par saisir votre première recette"
                }
              >
                {!searchQuery && !hasActiveFilters && (
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Saisir recette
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
                        <TableHead className="hidden md:table-cell">Chauffeur</TableHead>
                        <TableHead className="text-right">Montant</TableHead>
                        <TableHead className="hidden lg:table-cell text-right">Part chauffeur</TableHead>
                        <TableHead className="hidden lg:table-cell text-right">Part entreprise</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedRecettes.map((recette) => (
                        <TableRow key={recette.id} className="animate-fade-in">
                          <TableCell className="font-medium">{formatDate(recette.date)}</TableCell>
                          <TableCell>{recette.vehiculeMatricule}</TableCell>
                          <TableCell className="hidden md:table-cell">{recette.chauffeur}</TableCell>
                          <TableCell className="text-right font-medium">
                            <span className={recette.detteGeneree ? "text-destructive" : ""}>
                              {formatCurrency(recette.montant)}
                            </span>
                            {recette.detteGeneree && (
                              <AlertTriangle className="inline-block ml-1 h-3 w-3 text-destructive" />
                            )}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-right">
                            {formatCurrency(recette.partChauffeur)}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-right">
                            {formatCurrency(recette.partEntreprise)}
                          </TableCell>
                          <TableCell>{getStatusBadge(recette.statut)}</TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Supprimer la recette</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Êtes-vous sûr de vouloir supprimer cette recette du {formatDate(recette.date)} ? 
                                    Cette action est irréversible.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => handleDelete(recette.id)}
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
                    <span>sur {filteredRecettes.length} résultats</span>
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

export default function RecettesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      }
    >
      <RecettesPageContent />
    </Suspense>
  )
}
