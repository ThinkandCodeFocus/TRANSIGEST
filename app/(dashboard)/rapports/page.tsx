"use client"

import { useState } from "react"
import {
  FileText,
  Download,
  Eye,
  Wrench,
  Database,
  Receipt,
  Car,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"

interface ExportHistory {
  id: number
  nom: string
  type: "Facture" | "Rapport" | "CSV" | "JSON"
  dateGeneration: string
}

const clients = ["Transport Express", "City Cabs", "Public Transport SA", "Logistics Plus"]
const vehicules = [
  { id: 0, matricule: "Tous les véhicules" },
  { id: 1, matricule: "AB-123-CD" },
  { id: 2, matricule: "EF-456-GH" },
  { id: 3, matricule: "IJ-789-KL" },
  { id: 4, matricule: "MN-012-OP" },
  { id: 5, matricule: "QR-345-ST" },
]

const exportHistoryData: ExportHistory[] = [
  { id: 1, nom: "facture-transport-express-mars-2026.pdf", type: "Facture", dateGeneration: "2026-03-24" },
  { id: 2, nom: "rapport-reparations-QR-345-ST.pdf", type: "Rapport", dateGeneration: "2026-03-22" },
  { id: 3, nom: "recettes-2026-03-20.csv", type: "CSV", dateGeneration: "2026-03-20" },
  { id: 4, nom: "maintenances-2026-03-15.csv", type: "CSV", dateGeneration: "2026-03-15" },
  { id: 5, nom: "backup-2026-03-10.json", type: "JSON", dateGeneration: "2026-03-10" },
]

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function getTypeBadge(type: ExportHistory["type"]) {
  const styles: Record<ExportHistory["type"], string> = {
    "Facture": "bg-primary/20 text-primary border-primary/30",
    "Rapport": "bg-accent/20 text-accent-foreground border-accent/30",
    "CSV": "bg-success/20 text-success border-success/30",
    "JSON": "bg-warning/20 text-warning-foreground border-warning/30",
  }
  return <Badge className={styles[type]}>{type}</Badge>
}

export default function RapportsPage() {
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>(exportHistoryData)
  
  // Facture client form
  const [factureClient, setFactureClient] = useState("")
  const [factureDebut, setFactureDebut] = useState("")
  const [factureFin, setFactureFin] = useState("")
  const [isGeneratingFacture, setIsGeneratingFacture] = useState(false)
  
  // Rapport réparations form
  const [rapportVehicule, setRapportVehicule] = useState("0")
  const [rapportPeriode, setRapportPeriode] = useState("month")
  const [isGeneratingRapport, setIsGeneratingRapport] = useState(false)
  
  // Export buttons
  const [isExportingJSON, setIsExportingJSON] = useState(false)
  const [isExportingRecettes, setIsExportingRecettes] = useState(false)
  const [isExportingMaintenances, setIsExportingMaintenances] = useState(false)

  const handleGenerateFacture = async () => {
    if (!factureClient || !factureDebut || !factureFin) {
      toast.error("Veuillez remplir tous les champs")
      return
    }

    setIsGeneratingFacture(true)
    await new Promise(resolve => setTimeout(resolve, 1500))

    const newExport: ExportHistory = {
      id: Math.max(...exportHistory.map(e => e.id)) + 1,
      nom: `facture-${factureClient.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 7)}.pdf`,
      type: "Facture",
      dateGeneration: new Date().toISOString().split('T')[0],
    }

    setExportHistory([newExport, ...exportHistory])
    setIsGeneratingFacture(false)
    toast.success("Facture générée avec succès")
  }

  const handlePreviewFacture = () => {
    if (!factureClient || !factureDebut || !factureFin) {
      toast.error("Veuillez remplir tous les champs pour prévisualiser")
      return
    }
    toast.info("Prévisualisation en cours de développement")
  }

  const handleGenerateRapport = async () => {
    setIsGeneratingRapport(true)
    await new Promise(resolve => setTimeout(resolve, 1500))

    const vehiculeNom = vehicules.find(v => v.id.toString() === rapportVehicule)?.matricule || "tous"
    const newExport: ExportHistory = {
      id: Math.max(...exportHistory.map(e => e.id)) + 1,
      nom: `rapport-reparations-${vehiculeNom}.pdf`,
      type: "Rapport",
      dateGeneration: new Date().toISOString().split('T')[0],
    }

    setExportHistory([newExport, ...exportHistory])
    setIsGeneratingRapport(false)
    toast.success("Rapport généré avec succès")
  }

  const handleExportJSON = async () => {
    setIsExportingJSON(true)
    await new Promise(resolve => setTimeout(resolve, 1000))

    const newExport: ExportHistory = {
      id: Math.max(...exportHistory.map(e => e.id)) + 1,
      nom: `backup-${new Date().toISOString().split('T')[0]}.json`,
      type: "JSON",
      dateGeneration: new Date().toISOString().split('T')[0],
    }

    setExportHistory([newExport, ...exportHistory])
    setIsExportingJSON(false)
    toast.success("Backup JSON téléchargé")
  }

  const handleExportRecettes = async () => {
    setIsExportingRecettes(true)
    await new Promise(resolve => setTimeout(resolve, 1000))

    const newExport: ExportHistory = {
      id: Math.max(...exportHistory.map(e => e.id)) + 1,
      nom: `recettes-${new Date().toISOString().split('T')[0]}.csv`,
      type: "CSV",
      dateGeneration: new Date().toISOString().split('T')[0],
    }

    setExportHistory([newExport, ...exportHistory])
    setIsExportingRecettes(false)
    toast.success("Export CSV des recettes téléchargé")
  }

  const handleExportMaintenances = async () => {
    setIsExportingMaintenances(true)
    await new Promise(resolve => setTimeout(resolve, 1000))

    const newExport: ExportHistory = {
      id: Math.max(...exportHistory.map(e => e.id)) + 1,
      nom: `maintenances-${new Date().toISOString().split('T')[0]}.csv`,
      type: "CSV",
      dateGeneration: new Date().toISOString().split('T')[0],
    }

    setExportHistory([newExport, ...exportHistory])
    setIsExportingMaintenances(false)
    toast.success("Export CSV des maintenances téléchargé")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Factures & Rapports"
        description="Génération de documents et export de données"
        breadcrumbs={[{ label: "Rapports" }]}
      />

      <div className="flex-1 p-4 md:p-6 space-y-6">
        {/* Generation Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Facture Client */}
          <Card className="glass-card glass-card-dark">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Générer une facture client</CardTitle>
                  <CardDescription>Créez une facture PDF pour un client</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="client">Client</Label>
                <Select value={factureClient} onValueChange={setFactureClient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date-debut">Date début</Label>
                  <Input
                    id="date-debut"
                    type="date"
                    value={factureDebut}
                    onChange={(e) => setFactureDebut(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-fin">Date fin</Label>
                  <Input
                    id="date-fin"
                    type="date"
                    value={factureFin}
                    onChange={(e) => setFactureFin(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={handlePreviewFacture}>
                  <Eye className="h-4 w-4 mr-2" />
                  Prévisualiser
                </Button>
                <Button className="flex-1" onClick={handleGenerateFacture} disabled={isGeneratingFacture}>
                  {isGeneratingFacture ? (
                    <Spinner className="h-4 w-4 mr-2" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Télécharger PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Rapport Réparations */}
          <Card className="glass-card glass-card-dark">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-foreground">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Rapport de réparations</CardTitle>
                  <CardDescription>Générez un rapport détaillé des maintenances</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vehicule">Véhicule</Label>
                <Select value={rapportVehicule} onValueChange={setRapportVehicule}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicules.map((v) => (
                      <SelectItem key={v.id} value={v.id.toString()}>{v.matricule}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="periode">Période</Label>
                <Select value={rapportPeriode} onValueChange={setRapportPeriode}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Cette semaine</SelectItem>
                    <SelectItem value="month">Ce mois</SelectItem>
                    <SelectItem value="quarter">Ce trimestre</SelectItem>
                    <SelectItem value="year">Cette année</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="pt-2">
                <Button className="w-full" onClick={handleGenerateRapport} disabled={isGeneratingRapport}>
                  {isGeneratingRapport ? (
                    <Spinner className="h-4 w-4 mr-2" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Télécharger PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Backup / Export */}
        <Card className="glass-card glass-card-dark">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Backup / Export données</CardTitle>
                <CardDescription>Exportez vos données pour sauvegarde ou analyse</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <Button 
                variant="outline" 
                className="h-auto py-4 flex-col gap-2"
                onClick={handleExportJSON}
                disabled={isExportingJSON}
              >
                {isExportingJSON ? (
                  <Spinner className="h-5 w-5" />
                ) : (
                  <Database className="h-5 w-5 text-warning" />
                )}
                <span>Export JSON</span>
                <span className="text-xs text-muted-foreground">Backup complet</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-auto py-4 flex-col gap-2"
                onClick={handleExportRecettes}
                disabled={isExportingRecettes}
              >
                {isExportingRecettes ? (
                  <Spinner className="h-5 w-5" />
                ) : (
                  <Receipt className="h-5 w-5 text-success" />
                )}
                <span>Export CSV</span>
                <span className="text-xs text-muted-foreground">Recettes</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-auto py-4 flex-col gap-2"
                onClick={handleExportMaintenances}
                disabled={isExportingMaintenances}
              >
                {isExportingMaintenances ? (
                  <Spinner className="h-5 w-5" />
                ) : (
                  <Wrench className="h-5 w-5 text-primary" />
                )}
                <span>Export CSV</span>
                <span className="text-xs text-muted-foreground">Maintenances</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Exports Table */}
        <Card className="glass-card glass-card-dark">
          <CardHeader>
            <CardTitle className="text-lg">Exports récents</CardTitle>
            <CardDescription>Historique des fichiers générés</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom du fichier</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date génération</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exportHistory.map((item) => (
                  <TableRow key={item.id} className="animate-fade-in">
                    <TableCell className="font-medium">{item.nom}</TableCell>
                    <TableCell>{getTypeBadge(item.type)}</TableCell>
                    <TableCell>{formatDate(item.dateGeneration)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        Télécharger
                      </Button>
                    </TableCell>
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
