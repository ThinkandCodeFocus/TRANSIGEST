"use client"

import { useState, useMemo } from "react"
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  AlertTriangle,
  DollarSign,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Empty } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"

interface Dette {
  id: number
  dateCreation: string
  debiteurType: "Chauffeur" | "Entreprise" | "Client"
  debiteurNom: string
  motif: string
  montant: number
  statut: "En cours" | "Payée" | "Annulée"
  dateEcheance?: string
  datePaiement?: string
  isAuto: boolean
}

const chauffeurs = ["Mamadou Diallo", "Ibrahima Sow", "Ousmane Ba", "Aliou Ndiaye", "Moussa Diop", "Cheikh Fall"]
const entreprises = ["Transport Express", "City Cabs", "Public Transport SA", "Logistics Plus"]
const clients = ["Transport Express", "City Cabs", "Public Transport SA", "Logistics Plus"]

const dettesData: Dette[] = [
  { id: 1, dateCreation: "2026-03-25", debiteurType: "Chauffeur", debiteurNom: "Mamadou Diallo", motif: "Recette inférieure à l'objectif (48 000 FCFA < 50 000 FCFA)", montant: 2000, statut: "En cours", dateEcheance: "2026-03-30", isAuto: true },
  { id: 2, dateCreation: "2026-03-24", debiteurType: "Chauffeur", debiteurNom: "Aliou Ndiaye", motif: "Recette inférieure à l'objectif - Pluie (32 000 FCFA < 50 000 FCFA)", montant: 18000, statut: "En cours", dateEcheance: "2026-03-31", isAuto: true },
  { id: 3, dateCreation: "2026-03-23", debiteurType: "Chauffeur", debiteurNom: "Ibrahima Sow", motif: "Recette inférieure à l'objectif (48 500 FCFA < 50 000 FCFA)", montant: 1500, statut: "Payée", datePaiement: "2026-03-24", isAuto: true },
  { id: 4, dateCreation: "2026-03-22", debiteurType: "Chauffeur", debiteurNom: "Ousmane Ba", motif: "Recette inférieure à l'objectif - Malade (78 000 FCFA < 80 000 FCFA)", montant: 2000, statut: "En cours", dateEcheance: "2026-03-28", isAuto: true },
  { id: 5, dateCreation: "2026-03-20", debiteurType: "Chauffeur", debiteurNom: "Aliou Ndiaye", motif: "Avance sur salaire", montant: 100000, statut: "En cours", dateEcheance: "2026-04-15", isAuto: false },
  { id: 6, dateCreation: "2026-03-15", debiteurType: "Client", debiteurNom: "Transport Express", motif: "Facture impayée - Mars 2026", montant: 350000, statut: "En cours", dateEcheance: "2026-04-01", isAuto: false },
  { id: 7, dateCreation: "2026-03-10", debiteurType: "Chauffeur", debiteurNom: "Moussa Diop", motif: "Réparation véhicule à déduire", montant: 50000, statut: "Annulée", isAuto: false },
  { id: 8, dateCreation: "2026-03-05", debiteurType: "Entreprise", debiteurNom: "City Cabs", motif: "Commission de gestion", montant: 75000, statut: "Payée", datePaiement: "2026-03-20", isAuto: false },
]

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

function getStatusBadge(statut: Dette["statut"]) {
  const styles: Record<Dette["statut"], string> = {
    "En cours": "bg-warning/20 text-warning-foreground border-warning/30",
    "Payée": "bg-success/20 text-success border-success/30",
    "Annulée": "bg-muted text-muted-foreground border-border",
  }
  return <Badge className={styles[statut]}>{statut}</Badge>
}

function getDebiteurBadge(type: Dette["debiteurType"]) {
  const styles: Record<Dette["debiteurType"], string> = {
    "Chauffeur": "bg-primary/20 text-primary border-primary/30",
    "Entreprise": "bg-accent/20 text-accent-foreground border-accent/30",
    "Client": "bg-muted text-muted-foreground border-border",
  }
  return <Badge className={styles[type]}>{type}</Badge>
}

export default function DettesPage() {
  const [dettes, setDettes] = useState<Dette[]>(dettesData)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const today = new Date().toISOString().split('T')[0]
  const [formData, setFormData] = useState({
    debiteurType: "Chauffeur" as Dette["debiteurType"],
    debiteurNom: "",
    motif: "",
    montant: 0,
    statut: "En cours" as Dette["statut"],
    dateEcheance: "",
  })

  // KPI calculations
  const dettesEnCours = dettes.filter(d => d.statut === "En cours")
  const totalEnCours = dettesEnCours.reduce((sum, d) => sum + d.montant, 0)
  const dettesAuto = dettesEnCours.filter(d => d.isAuto)
  const dettesManual = dettesEnCours.filter(d => !d.isAuto)
  const totalAuto = dettesAuto.reduce((sum, d) => sum + d.montant, 0)
  const totalManual = dettesManual.reduce((sum, d) => sum + d.montant, 0)

  // Get debiteurs list based on type
  const getDebiteursList = () => {
    switch (formData.debiteurType) {
      case "Chauffeur":
        return chauffeurs
      case "Entreprise":
        return entreprises
      case "Client":
        return clients
      default:
        return []
    }
  }

  // Filter dettes
  const filteredDettes = useMemo(() => {
    return dettes.filter((d) => {
      const matchesSearch = d.debiteurNom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.motif.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTab = 
        activeTab === "all" ||
        (activeTab === "en-cours" && d.statut === "En cours") ||
        (activeTab === "payees" && d.statut === "Payée") ||
        (activeTab === "annulees" && d.statut === "Annulée")
      return matchesSearch && matchesTab
    })
  }, [dettes, searchQuery, activeTab])

  // Pagination
  const totalPages = Math.ceil(filteredDettes.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedDettes = filteredDettes.slice(startIndex, startIndex + itemsPerPage)

  const resetForm = () => {
    setFormData({
      debiteurType: "Chauffeur",
      debiteurNom: "",
      motif: "",
      montant: 0,
      statut: "En cours",
      dateEcheance: "",
    })
  }

  const handleSubmit = async () => {
    if (!formData.debiteurNom || !formData.motif || formData.montant <= 0) {
      toast.error("Veuillez remplir tous les champs obligatoires")
      return
    }

    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 800))

    const newDette: Dette = {
      id: Math.max(...dettes.map(d => d.id)) + 1,
      dateCreation: today,
      debiteurType: formData.debiteurType,
      debiteurNom: formData.debiteurNom,
      motif: formData.motif,
      montant: formData.montant,
      statut: formData.statut,
      dateEcheance: formData.dateEcheance || undefined,
      isAuto: false,
    }

    setDettes([newDette, ...dettes])
    setIsAddDialogOpen(false)
    resetForm()
    setIsSubmitting(false)
    toast.success("Dette créée avec succès")
  }

  const handleMarkAsPaid = (id: number) => {
    setDettes(dettes.map(d => 
      d.id === id 
        ? { ...d, statut: "Payée" as const, datePaiement: today } 
        : d
    ))
    toast.success("Dette marquée comme payée")
  }

  const handleDelete = (id: number) => {
    setDettes(dettes.filter(d => d.id !== id))
    toast.success("Dette supprimée")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Dettes"
        description="Suivi des dettes et créances"
        breadcrumbs={[{ label: "Dettes" }]}
        actions={
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Nouvelle dette
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Nouvelle dette</DialogTitle>
                <DialogDescription>
                  Enregistrez une nouvelle dette manuellement
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-3">
                  <Label>Type de débiteur *</Label>
                  <RadioGroup
                    value={formData.debiteurType}
                    onValueChange={(value) => setFormData({ ...formData, debiteurType: value as Dette["debiteurType"], debiteurNom: "" })}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Chauffeur" id="chauffeur" />
                      <Label htmlFor="chauffeur" className="font-normal">Chauffeur</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Entreprise" id="entreprise" />
                      <Label htmlFor="entreprise" className="font-normal">Entreprise</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Client" id="client" />
                      <Label htmlFor="client" className="font-normal">Client</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="debiteur">Nom du débiteur *</Label>
                  <Select
                    value={formData.debiteurNom}
                    onValueChange={(value) => setFormData({ ...formData, debiteurNom: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {getDebiteursList().map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="motif">Motif *</Label>
                  <Textarea
                    id="motif"
                    placeholder="Décrivez le motif de la dette..."
                    value={formData.motif}
                    onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="montant">Montant (FCFA) *</Label>
                    <Input
                      id="montant"
                      type="number"
                      min={0}
                      value={formData.montant || ""}
                      onChange={(e) => setFormData({ ...formData, montant: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateEcheance">Date échéance</Label>
                    <Input
                      id="dateEcheance"
                      type="date"
                      value={formData.dateEcheance}
                      onChange={(e) => setFormData({ ...formData, dateEcheance: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select
                    value={formData.statut}
                    onValueChange={(value) => setFormData({ ...formData, statut: value as Dette["statut"] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="En cours">En cours</SelectItem>
                      <SelectItem value="Payée">Payée</SelectItem>
                      <SelectItem value="Annulée">Annulée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm(); }}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                  Créer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        {/* KPI Cards */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Dettes en cours"
            value={dettesEnCours.length.toString()}
            icon={Hash}
            variant="primary"
          />
          <KPICard
            title="Montant total"
            value={formatCurrency(totalEnCours)}
            icon={DollarSign}
            variant="warning"
          />
          <KPICard
            title="Dettes auto"
            value={formatCurrency(totalAuto)}
            description={`${dettesAuto.length} dettes`}
            icon={AlertTriangle}
            variant="destructive"
          />
          <KPICard
            title="Dettes manuelles"
            value={formatCurrency(totalManual)}
            description={`${dettesManual.length} dettes`}
            icon={CreditCard}
            variant="default"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setCurrentPage(1); }}>
          <TabsList className="glass-card">
            <TabsTrigger value="all">Toutes ({dettes.length})</TabsTrigger>
            <TabsTrigger value="en-cours">En cours ({dettes.filter(d => d.statut === "En cours").length})</TabsTrigger>
            <TabsTrigger value="payees">Payées ({dettes.filter(d => d.statut === "Payée").length})</TabsTrigger>
            <TabsTrigger value="annulees">Annulées ({dettes.filter(d => d.statut === "Annulée").length})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4 space-y-4">
            {/* Search */}
            <Card className="glass-card glass-card-dark">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom ou motif..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Table */}
            <Card className="glass-card glass-card-dark">
              <CardContent className="p-0">
                {filteredDettes.length === 0 ? (
                  <Empty
                    icon={CreditCard}
                    title="Aucune dette trouvée"
                    description={searchQuery 
                      ? "Essayez de modifier votre recherche"
                      : "Aucune dette dans cette catégorie"
                    }
                  />
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Débiteur</TableHead>
                            <TableHead className="hidden md:table-cell">Type</TableHead>
                            <TableHead className="hidden lg:table-cell">Motif</TableHead>
                            <TableHead className="text-right">Montant</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead className="hidden md:table-cell">Paiement</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedDettes.map((dette) => (
                            <TableRow key={dette.id} className="animate-fade-in">
                              <TableCell className="font-medium">
                                {formatDate(dette.dateCreation)}
                                {dette.isAuto && (
                                  <Badge variant="outline" className="ml-2 text-[10px] px-1 py-0 border-destructive/50 text-destructive">
                                    Auto
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>{dette.debiteurNom}</TableCell>
                              <TableCell className="hidden md:table-cell">
                                {getDebiteurBadge(dette.debiteurType)}
                              </TableCell>
                              <TableCell className="hidden lg:table-cell max-w-[200px] truncate">
                                {dette.motif}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(dette.montant)}
                              </TableCell>
                              <TableCell>{getStatusBadge(dette.statut)}</TableCell>
                              <TableCell className="hidden md:table-cell text-muted-foreground">
                                {dette.datePaiement ? formatDate(dette.datePaiement) : dette.dateEcheance ? `Échéance: ${formatDate(dette.dateEcheance)}` : "-"}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1">
                                  {dette.statut === "En cours" && (
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8 text-success hover:text-success"
                                      onClick={() => handleMarkAsPaid(dette.id)}
                                    >
                                      <Check className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Supprimer la dette</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Êtes-vous sûr de vouloir supprimer cette dette de {formatCurrency(dette.montant)} ? 
                                          Cette action est irréversible.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                                        <AlertDialogAction
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                          onClick={() => handleDelete(dette.id)}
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
                        <span>sur {filteredDettes.length} résultats</span>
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
