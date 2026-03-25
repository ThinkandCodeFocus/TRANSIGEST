"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Car,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Empty } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"

interface Vehicule {
  id: number
  matricule: string
  type: "Taxi" | "Bus" | "Camion"
  chauffeur: string
  client: string
  dateDebut: string
  objectifJournalier: number
  amortissement: number
  statut: "Actif" | "Inactif" | "En panne"
}

const vehiculesData: Vehicule[] = [
  { id: 1, matricule: "AB-123-CD", type: "Taxi", chauffeur: "Mamadou Diallo", client: "Transport Express", dateDebut: "2024-01-15", objectifJournalier: 50000, amortissement: 150000, statut: "Actif" },
  { id: 2, matricule: "EF-456-GH", type: "Taxi", chauffeur: "Ibrahima Sow", client: "City Cabs", dateDebut: "2024-02-01", objectifJournalier: 50000, amortissement: 150000, statut: "Actif" },
  { id: 3, matricule: "IJ-789-KL", type: "Bus", chauffeur: "Ousmane Ba", client: "Public Transport SA", dateDebut: "2023-11-20", objectifJournalier: 80000, amortissement: 300000, statut: "Actif" },
  { id: 4, matricule: "MN-012-OP", type: "Taxi", chauffeur: "Aliou Ndiaye", client: "Transport Express", dateDebut: "2024-03-10", objectifJournalier: 50000, amortissement: 150000, statut: "Actif" },
  { id: 5, matricule: "QR-345-ST", type: "Camion", chauffeur: "Moussa Diop", client: "Logistics Plus", dateDebut: "2023-09-05", objectifJournalier: 100000, amortissement: 400000, statut: "En panne" },
  { id: 6, matricule: "UV-678-WX", type: "Taxi", chauffeur: "Cheikh Fall", client: "City Cabs", dateDebut: "2024-04-01", objectifJournalier: 50000, amortissement: 150000, statut: "Actif" },
  { id: 7, matricule: "YZ-901-AB", type: "Bus", chauffeur: "Abdoulaye Gueye", client: "Public Transport SA", dateDebut: "2023-08-15", objectifJournalier: 80000, amortissement: 300000, statut: "Actif" },
  { id: 8, matricule: "CD-234-EF", type: "Taxi", chauffeur: "Modou Sarr", client: "Transport Express", dateDebut: "2024-05-20", objectifJournalier: 50000, amortissement: 150000, statut: "Inactif" },
]

const chauffeurs = ["Mamadou Diallo", "Ibrahima Sow", "Ousmane Ba", "Aliou Ndiaye", "Moussa Diop", "Cheikh Fall", "Abdoulaye Gueye", "Modou Sarr"]
const clients = ["Transport Express", "City Cabs", "Public Transport SA", "Logistics Plus"]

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

function getStatusBadge(statut: Vehicule["statut"]) {
  switch (statut) {
    case "Actif":
      return <Badge className="bg-success/20 text-success border-success/30">Actif</Badge>
    case "Inactif":
      return <Badge className="bg-muted text-muted-foreground border-border">Inactif</Badge>
    case "En panne":
      return <Badge className="bg-destructive/20 text-destructive border-destructive/30">En panne</Badge>
    default:
      return <Badge variant="secondary">{statut}</Badge>
  }
}

function VehiculesPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [vehicules, setVehicules] = useState<Vehicule[]>(vehiculesData)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatut, setFilterStatut] = useState<string>("all")
  const [filterChauffeur, setFilterChauffeur] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingVehicule, setEditingVehicule] = useState<Vehicule | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Open dialog if action=nouveau is in URL
  useEffect(() => {
    if (searchParams.get("action") === "nouveau") {
      setIsAddDialogOpen(true)
      router.replace("/vehicules", { scroll: false })
    }
  }, [searchParams, router])

  // Form state
  const [formData, setFormData] = useState({
    matricule: "",
    type: "Taxi" as "Taxi" | "Bus" | "Camion",
    chauffeur: "",
    client: "",
    dateDebut: "",
    objectifJournalier: 50000,
    amortissement: 150000,
    statut: "Actif" as "Actif" | "Inactif" | "En panne",
  })

  // Filter vehicules
  const filteredVehicules = vehicules.filter((v) => {
    const matchesSearch = v.matricule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.chauffeur.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.client.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === "all" || v.type === filterType
    const matchesStatut = filterStatut === "all" || v.statut === filterStatut
    const matchesChauffeur = filterChauffeur === "all" || v.chauffeur === filterChauffeur
    return matchesSearch && matchesType && matchesStatut && matchesChauffeur
  })

  // Pagination
  const totalPages = Math.ceil(filteredVehicules.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedVehicules = filteredVehicules.slice(startIndex, startIndex + itemsPerPage)

  const resetForm = () => {
    setFormData({
      matricule: "",
      type: "Taxi",
      chauffeur: "",
      client: "",
      dateDebut: "",
      objectifJournalier: 50000,
      amortissement: 150000,
      statut: "Actif",
    })
  }

  const handleAdd = () => {
    if (!formData.matricule || !formData.chauffeur || !formData.client || !formData.dateDebut) {
      toast.error("Veuillez remplir tous les champs obligatoires")
      return
    }

    const newVehicule: Vehicule = {
      id: Math.max(...vehicules.map(v => v.id)) + 1,
      ...formData,
    }

    setVehicules([...vehicules, newVehicule])
    setIsAddDialogOpen(false)
    resetForm()
    toast.success("Véhicule ajouté avec succès")
  }

  const handleEdit = () => {
    if (!editingVehicule) return

    setVehicules(vehicules.map(v => 
      v.id === editingVehicule.id ? { ...editingVehicule, ...formData } : v
    ))
    setEditingVehicule(null)
    resetForm()
    toast.success("Véhicule modifié avec succès")
  }

  const handleDelete = (id: number) => {
    setVehicules(vehicules.filter(v => v.id !== id))
    toast.success("Véhicule supprimé avec succès")
  }

  const openEditDialog = (vehicule: Vehicule) => {
    setFormData({
      matricule: vehicule.matricule,
      type: vehicule.type,
      chauffeur: vehicule.chauffeur,
      client: vehicule.client,
      dateDebut: vehicule.dateDebut,
      objectifJournalier: vehicule.objectifJournalier,
      amortissement: vehicule.amortissement,
      statut: vehicule.statut,
    })
    setEditingVehicule(vehicule)
  }

  const hasActiveFilters = filterType !== "all" || filterStatut !== "all" || filterChauffeur !== "all"

  const clearFilters = () => {
    setFilterType("all")
    setFilterStatut("all")
    setFilterChauffeur("all")
    setSearchQuery("")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Véhicules"
        description="Gérez votre flotte de véhicules"
        breadcrumbs={[{ label: "Véhicules" }]}
        actions={
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Ajouter un véhicule
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Ajouter un véhicule</DialogTitle>
                <DialogDescription>
                  Remplissez les informations du nouveau véhicule
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="matricule">Matricule *</Label>
                    <Input
                      id="matricule"
                      placeholder="AB-123-CD"
                      value={formData.matricule}
                      onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type *</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value as "Taxi" | "Bus" | "Camion" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Taxi">Taxi</SelectItem>
                        <SelectItem value="Bus">Bus</SelectItem>
                        <SelectItem value="Camion">Camion</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="chauffeur">Chauffeur *</Label>
                    <Select
                      value={formData.chauffeur}
                      onValueChange={(value) => setFormData({ ...formData, chauffeur: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {chauffeurs.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="client">Client *</Label>
                    <Select
                      value={formData.client}
                      onValueChange={(value) => setFormData({ ...formData, client: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateDebut">Date début *</Label>
                  <Input
                    id="dateDebut"
                    type="date"
                    value={formData.dateDebut}
                    onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="objectif">Objectif journalier (FCFA)</Label>
                    <Input
                      id="objectif"
                      type="number"
                      value={formData.objectifJournalier}
                      onChange={(e) => setFormData({ ...formData, objectifJournalier: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amortissement">Amortissement mensuel (FCFA)</Label>
                    <Input
                      id="amortissement"
                      type="number"
                      value={formData.amortissement}
                      onChange={(e) => setFormData({ ...formData, amortissement: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(value) => setFormData({ ...formData, statut: value as "Actif" | "Inactif" | "En panne" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Actif">Actif</SelectItem>
                      <SelectItem value="Inactif">Inactif</SelectItem>
                      <SelectItem value="En panne">En panne</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm(); }}>
                  Annuler
                </Button>
                <Button onClick={handleAdd}>Ajouter</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        {/* Filters */}
        <Card className="glass-card glass-card-dark">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par matricule, chauffeur ou client..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous types</SelectItem>
                    <SelectItem value="Taxi">Taxi</SelectItem>
                    <SelectItem value="Bus">Bus</SelectItem>
                    <SelectItem value="Camion">Camion</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatut} onValueChange={setFilterStatut}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous statuts</SelectItem>
                    <SelectItem value="Actif">Actif</SelectItem>
                    <SelectItem value="Inactif">Inactif</SelectItem>
                    <SelectItem value="En panne">En panne</SelectItem>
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
            {filteredVehicules.length === 0 ? (
              <Empty
                icon={Car}
                title="Aucun véhicule trouvé"
                description={searchQuery || hasActiveFilters 
                  ? "Essayez de modifier vos filtres de recherche"
                  : "Commencez par ajouter votre premier véhicule"
                }
              >
                {!searchQuery && !hasActiveFilters && (
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter un véhicule
                  </Button>
                )}
              </Empty>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Matricule</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Chauffeur</TableHead>
                        <TableHead className="hidden lg:table-cell">Client</TableHead>
                        <TableHead className="hidden md:table-cell">Date début</TableHead>
                        <TableHead className="hidden lg:table-cell text-right">Amortissement</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedVehicules.map((vehicule) => (
                        <TableRow key={vehicule.id} className="animate-fade-in">
                          <TableCell className="font-medium">{vehicule.matricule}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{vehicule.type}</Badge>
                          </TableCell>
                          <TableCell>{vehicule.chauffeur}</TableCell>
                          <TableCell className="hidden lg:table-cell">{vehicule.client}</TableCell>
                          <TableCell className="hidden md:table-cell">{formatDate(vehicule.dateDebut)}</TableCell>
                          <TableCell className="hidden lg:table-cell text-right">
                            {formatCurrency(vehicule.amortissement)}
                          </TableCell>
                          <TableCell>{getStatusBadge(vehicule.statut)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Dialog open={editingVehicule?.id === vehicule.id} onOpenChange={(open) => !open && setEditingVehicule(null)}>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8"
                                    onClick={() => openEditDialog(vehicule)}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px]">
                                  <DialogHeader>
                                    <DialogTitle>Modifier le véhicule</DialogTitle>
                                    <DialogDescription>
                                      Modifiez les informations du véhicule {vehicule.matricule}
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-matricule">Matricule *</Label>
                                        <Input
                                          id="edit-matricule"
                                          value={formData.matricule}
                                          onChange={(e) => setFormData({ ...formData, matricule: e.target.value })}
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-type">Type *</Label>
                                        <Select
                                          value={formData.type}
                                          onValueChange={(value) => setFormData({ ...formData, type: value as "Taxi" | "Bus" | "Camion" })}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="Taxi">Taxi</SelectItem>
                                            <SelectItem value="Bus">Bus</SelectItem>
                                            <SelectItem value="Camion">Camion</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-chauffeur">Chauffeur *</Label>
                                        <Select
                                          value={formData.chauffeur}
                                          onValueChange={(value) => setFormData({ ...formData, chauffeur: value })}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {chauffeurs.map((c) => (
                                              <SelectItem key={c} value={c}>{c}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-client">Client *</Label>
                                        <Select
                                          value={formData.client}
                                          onValueChange={(value) => setFormData({ ...formData, client: value })}
                                        >
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {clients.map((c) => (
                                              <SelectItem key={c} value={c}>{c}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-dateDebut">Date début *</Label>
                                      <Input
                                        id="edit-dateDebut"
                                        type="date"
                                        value={formData.dateDebut}
                                        onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-objectif">Objectif journalier (FCFA)</Label>
                                        <Input
                                          id="edit-objectif"
                                          type="number"
                                          value={formData.objectifJournalier}
                                          onChange={(e) => setFormData({ ...formData, objectifJournalier: parseInt(e.target.value) })}
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="edit-amortissement">Amortissement mensuel (FCFA)</Label>
                                        <Input
                                          id="edit-amortissement"
                                          type="number"
                                          value={formData.amortissement}
                                          onChange={(e) => setFormData({ ...formData, amortissement: parseInt(e.target.value) })}
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-statut">Statut</Label>
                                      <Select
                                        value={formData.statut}
                                        onValueChange={(value) => setFormData({ ...formData, statut: value as "Actif" | "Inactif" | "En panne" })}
                                      >
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="Actif">Actif</SelectItem>
                                          <SelectItem value="Inactif">Inactif</SelectItem>
                                          <SelectItem value="En panne">En panne</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                  <DialogFooter>
                                    <Button variant="outline" onClick={() => { setEditingVehicule(null); resetForm(); }}>
                                      Annuler
                                    </Button>
                                    <Button onClick={handleEdit}>Enregistrer</Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Supprimer le véhicule</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Êtes-vous sûr de vouloir supprimer le véhicule {vehicule.matricule} ? 
                                      Cette action est irréversible.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      onClick={() => handleDelete(vehicule.id)}
                                    >
                                      Supprimer
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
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
                    <span>sur {filteredVehicules.length} résultats</span>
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

export default function VehiculesPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Chargement...</div>}>
      <VehiculesPageContent />
    </Suspense>
  )
}
