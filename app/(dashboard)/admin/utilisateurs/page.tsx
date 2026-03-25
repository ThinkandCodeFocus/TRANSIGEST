"use client"

import { useState } from "react"
import {
  Users,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  UserCog,
  Key,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { PageHeader } from "@/components/page-header"
import { toast } from "sonner"

interface User {
  id: string
  nom: string
  prenom: string
  email: string
  telephone: string
  role: "admin" | "gestionnaire" | "chauffeur" | "comptable"
  statut: "actif" | "inactif" | "suspendu"
  dateCreation: string
  derniereConnexion: string
  avatar?: string
  permissions: string[]
}

const mockUsers: User[] = [
  {
    id: "USR001",
    nom: "Diallo",
    prenom: "Mamadou",
    email: "m.diallo@fleetmanager.com",
    telephone: "+221 77 123 45 67",
    role: "admin",
    statut: "actif",
    dateCreation: "2024-01-15",
    derniereConnexion: "2024-01-20 14:30",
    permissions: ["all"],
  },
  {
    id: "USR002",
    nom: "Ndiaye",
    prenom: "Fatou",
    email: "f.ndiaye@fleetmanager.com",
    telephone: "+221 78 234 56 78",
    role: "gestionnaire",
    statut: "actif",
    dateCreation: "2024-02-10",
    derniereConnexion: "2024-01-20 10:15",
    permissions: ["vehicules", "maintenance", "recettes"],
  },
  {
    id: "USR003",
    nom: "Sow",
    prenom: "Ibrahima",
    email: "i.sow@fleetmanager.com",
    telephone: "+221 76 345 67 89",
    role: "chauffeur",
    statut: "actif",
    dateCreation: "2024-03-05",
    derniereConnexion: "2024-01-19 18:45",
    permissions: ["recettes:create"],
  },
  {
    id: "USR004",
    nom: "Ba",
    prenom: "Aminata",
    email: "a.ba@fleetmanager.com",
    telephone: "+221 77 456 78 90",
    role: "comptable",
    statut: "actif",
    dateCreation: "2024-03-20",
    derniereConnexion: "2024-01-20 09:00",
    permissions: ["recettes", "dettes", "rapports"],
  },
  {
    id: "USR005",
    nom: "Fall",
    prenom: "Ousmane",
    email: "o.fall@fleetmanager.com",
    telephone: "+221 78 567 89 01",
    role: "chauffeur",
    statut: "suspendu",
    dateCreation: "2024-04-01",
    derniereConnexion: "2024-01-10 16:30",
    permissions: ["recettes:create"],
  },
  {
    id: "USR006",
    nom: "Gueye",
    prenom: "Mariama",
    email: "m.gueye@fleetmanager.com",
    telephone: "+221 76 678 90 12",
    role: "gestionnaire",
    statut: "inactif",
    dateCreation: "2024-04-15",
    derniereConnexion: "2024-01-05 11:20",
    permissions: ["vehicules", "maintenance"],
  },
]

const roleConfig = {
  admin: {
    label: "Administrateur",
    icon: ShieldAlert,
    color: "bg-destructive/10 text-destructive border-destructive/20",
  },
  gestionnaire: {
    label: "Gestionnaire",
    icon: ShieldCheck,
    color: "bg-primary/10 text-primary border-primary/20",
  },
  chauffeur: {
    label: "Chauffeur",
    icon: Shield,
    color: "bg-accent/10 text-accent border-accent/20",
  },
  comptable: {
    label: "Comptable",
    icon: UserCog,
    color: "bg-success/10 text-success border-success/20",
  },
}

const statutConfig = {
  actif: {
    label: "Actif",
    icon: CheckCircle2,
    color: "bg-success/10 text-success border-success/20",
  },
  inactif: {
    label: "Inactif",
    icon: XCircle,
    color: "bg-muted text-muted-foreground border-muted-foreground/20",
  },
  suspendu: {
    label: "Suspendu",
    icon: XCircle,
    color: "bg-destructive/10 text-destructive border-destructive/20",
  },
}

export default function UtilisateursPage() {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [statutFilter, setStatutFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [showPassword, setShowPassword] = useState(false)

  const [newUser, setNewUser] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    role: "chauffeur" as User["role"],
    password: "",
    sendInvitation: true,
  })

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesStatut = statutFilter === "all" || user.statut === statutFilter
    return matchesSearch && matchesRole && matchesStatut
  })

  const stats = {
    total: users.length,
    actifs: users.filter((u) => u.statut === "actif").length,
    admins: users.filter((u) => u.role === "admin").length,
    gestionnaires: users.filter((u) => u.role === "gestionnaire").length,
  }

  const handleAddUser = () => {
    const user: User = {
      id: `USR${String(users.length + 1).padStart(3, "0")}`,
      ...newUser,
      statut: "actif",
      dateCreation: new Date().toISOString().split("T")[0],
      derniereConnexion: "-",
      permissions: newUser.role === "admin" ? ["all"] : [],
    }
    setUsers([...users, user])
    setIsAddDialogOpen(false)
    setNewUser({
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      role: "chauffeur",
      password: "",
      sendInvitation: true,
    })
    toast.success("Utilisateur ajouté", {
      description: `${user.prenom} ${user.nom} a été ajouté avec succès.`,
    })
  }

  const handleDeleteUser = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    setUsers(users.filter((u) => u.id !== userId))
    toast.success("Utilisateur supprimé", {
      description: `${user?.prenom} ${user?.nom} a été supprimé.`,
    })
  }

  const handleToggleStatut = (userId: string) => {
    setUsers(
      users.map((u) => {
        if (u.id === userId) {
          const newStatut = u.statut === "actif" ? "suspendu" : "actif"
          toast.success(
            newStatut === "actif" ? "Utilisateur activé" : "Utilisateur suspendu",
            {
              description: `${u.prenom} ${u.nom} est maintenant ${newStatut}.`,
            }
          )
          return { ...u, statut: newStatut }
        }
        return u
      })
    )
  }

  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(filteredUsers.map((u) => u.id))
    }
  }

  const toggleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6 animate-fade-in">
      <PageHeader
        title="Gestion des Utilisateurs"
        description="Gérez les comptes utilisateurs et leurs permissions"
        breadcrumbs={[
          { label: "Administration", href: "/admin" },
          { label: "Utilisateurs" },
        ]}
      >
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvel utilisateur
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Ajouter un utilisateur</DialogTitle>
              <DialogDescription>
                Créez un nouveau compte utilisateur pour accéder au système.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input
                    id="prenom"
                    value={newUser.prenom}
                    onChange={(e) =>
                      setNewUser({ ...newUser, prenom: e.target.value })
                    }
                    placeholder="Prénom"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom</Label>
                  <Input
                    id="nom"
                    value={newUser.nom}
                    onChange={(e) =>
                      setNewUser({ ...newUser, nom: e.target.value })
                    }
                    placeholder="Nom"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  value={newUser.telephone}
                  onChange={(e) =>
                    setNewUser({ ...newUser, telephone: e.target.value })
                  }
                  placeholder="+221 77 000 00 00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(value: User["role"]) =>
                    setNewUser({ ...newUser, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="gestionnaire">Gestionnaire</SelectItem>
                    <SelectItem value="comptable">Comptable</SelectItem>
                    <SelectItem value="chauffeur">Chauffeur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe temporaire</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    placeholder="••••••••"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border p-3 bg-muted/50">
                <Switch
                  id="sendInvitation"
                  checked={newUser.sendInvitation}
                  onCheckedChange={(checked) =>
                    setNewUser({ ...newUser, sendInvitation: checked })
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="sendInvitation" className="cursor-pointer">
                    Envoyer une invitation par email
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    L&apos;utilisateur recevra un email avec ses identifiants.
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Annuler
              </Button>
              <Button onClick={handleAddUser}>Créer le compte</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total utilisateurs
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Utilisateurs actifs
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.actifs}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Administrateurs
            </CardTitle>
            <ShieldAlert className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.admins}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gestionnaires
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.gestionnaires}</div>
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
                  placeholder="Rechercher un utilisateur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les rôles</SelectItem>
                  <SelectItem value="admin">Administrateur</SelectItem>
                  <SelectItem value="gestionnaire">Gestionnaire</SelectItem>
                  <SelectItem value="comptable">Comptable</SelectItem>
                  <SelectItem value="chauffeur">Chauffeur</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statutFilter} onValueChange={setStatutFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="actif">Actif</SelectItem>
                  <SelectItem value="inactif">Inactif</SelectItem>
                  <SelectItem value="suspendu">Suspendu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {selectedUsers.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {selectedUsers.length} sélectionné(s)
                </span>
                <Button variant="outline" size="sm">
                  Actions groupées
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="glass-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      selectedUsers.length === filteredUsers.length &&
                      filteredUsers.length > 0
                    }
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Dernière connexion</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => {
                const RoleIcon = roleConfig[user.role].icon
                const StatutIcon = statutConfig[user.statut].icon
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedUsers.includes(user.id)}
                        onCheckedChange={() => toggleSelectUser(user.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {user.prenom[0]}
                            {user.nom[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {user.prenom} {user.nom}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {user.id}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          {user.telephone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`gap-1.5 ${roleConfig[user.role].color}`}
                      >
                        <RoleIcon className="h-3.5 w-3.5" />
                        {roleConfig[user.role].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`gap-1.5 ${statutConfig[user.statut].color}`}
                      >
                        <StatutIcon className="h-3.5 w-3.5" />
                        {statutConfig[user.statut].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {user.derniereConnexion}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Key className="mr-2 h-4 w-4" />
                            Réinitialiser mot de passe
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleStatut(user.id)}
                          >
                            {user.statut === "actif" ? (
                              <>
                                <XCircle className="mr-2 h-4 w-4" />
                                Suspendre
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
