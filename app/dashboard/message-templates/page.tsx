"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, Title, Text, Badge } from "@tremor/react"
import {
  Plus,
  Send,
  Search,
  CheckCircle2,
  Clock,
  Filter,
  Download,
  MoreHorizontal,
  Edit2,
  Trash2,
  Copy,
  MessageSquare,
  Archive,
  Eye,
  ChevronRight,
  Home,
} from "lucide-react"
import { Input } from "@/components/ui/input"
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import Link from "next/link"

const templates = [
  {
    id: 1,
    name: "Bienvenue",
    content: "Bonjour ! Bienvenue chez [Nom de l'entreprise]. Comment puis-je vous aider aujourd'hui ?",
    category: "Accueil",
    status: "Approuvé",
    lastUsed: "2024-03-15",
    usageCount: 1234,
    linkedActions: ["reservation", "support"],
  },
  {
    id: 2,
    name: "Confirmation Rendez-vous",
    content: "Votre rendez-vous a été confirmé pour le [date] à [heure]. Nous vous remercions de votre confiance !",
    category: "Rendez-vous",
    status: "En attente",
    lastUsed: "2024-03-10",
    usageCount: 567,
    linkedActions: ["reservation"],
  },
  {
    id: 3,
    name: "Suivi Livraison",
    content: "Votre commande #12345 est en cours de livraison. Le livreur arrivera dans environ 30 minutes.",
    category: "Livraison",
    status: "Approuvé",
    lastUsed: "2024-03-14",
    usageCount: 890,
    linkedActions: ["livraison"],
  },
  {
    id: 4,
    name: "Approbation Standard",
    content: "Votre demande a été approuvée. Nous vous contacterons bientôt pour les détails.",
    category: "Approbation",
    status: "Approuvé",
    lastUsed: "2024-03-12",
    usageCount: 234,
    linkedActions: ["reservation", "livraison", "support"],
  },
  {
    id: 5,
    name: "Rejet Standard",
    content: "Nous regrettons de ne pas pouvoir approuver votre demande pour le moment.",
    category: "Rejet",
    status: "Approuvé",
    lastUsed: "2024-03-11",
    usageCount: 89,
    linkedActions: ["reservation", "livraison", "support"],
  },
]

const statusColors = {
  Approuvé: "bg-green-100 text-green-800",
  "En attente": "bg-yellow-100 text-yellow-800",
  Rejeté: "bg-red-100 text-red-800",
}

export default function MessageTemplatesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isNewTemplateDialogOpen, setIsNewTemplateDialogOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    category: "",
    content: "",
    linkedActions: [] as string[],
  })

  // Détecter si on est sur mobile
  if (typeof window !== 'undefined' && window.innerWidth < 768 && !isMobileView) {
    setIsMobileView(true)
  }

  const handleCreateTemplate = () => {
    console.log("Nouveau template créé:", newTemplate)
    setIsNewTemplateDialogOpen(false)
    setNewTemplate({
      name: "",
      category: "",
      content: "",
      linkedActions: [],
    })
  }

  const handleViewTemplate = (template: any) => {
    setSelectedTemplate(template)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/dashboard" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">Modèles de Messages</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Modèles de Messages</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez vos modèles de messages prédéfinis</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Exporter</span>
            </Button>
            <Dialog open={isNewTemplateDialogOpen} onOpenChange={setIsNewTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2a5c8c] flex items-center space-x-2" size="sm">
                  <Plus className="h-4 w-4" />
                  <span>Nouveau Modèle</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[500px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Créer un Nouveau Modèle</DialogTitle>
                  <DialogDescription>
                    Créez un nouveau modèle de message réutilisable
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom du Modèle</Label>
                    <Input
                      id="name"
                      value={newTemplate.name}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, name: e.target.value })
                      }
                      placeholder="Entrez le nom du modèle"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Catégorie</Label>
                    <Select
                      value={newTemplate.category}
                      onValueChange={(value) =>
                        setNewTemplate({ ...newTemplate, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="accueil">Accueil</SelectItem>
                        <SelectItem value="service">Service Client</SelectItem>
                        <SelectItem value="vente">Vente</SelectItem>
                        <SelectItem value="support">Support</SelectItem>
                        <SelectItem value="approbation">Approbation</SelectItem>
                        <SelectItem value="rejet">Rejet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Contenu</Label>
                    <Textarea
                      id="content"
                      value={newTemplate.content}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, content: e.target.value })
                      }
                      placeholder="Entrez le contenu du modèle"
                      rows={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Actions liées (optionnel)</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { value: "reservation", label: "Réservation" },
                        { value: "livraison", label: "Livraison" },
                        { value: "support", label: "Support" },
                        { value: "vente", label: "Vente" },
                      ].map((action) => (
                        <label key={action.value} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={newTemplate.linkedActions.includes(action.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewTemplate({
                                  ...newTemplate,
                                  linkedActions: [...newTemplate.linkedActions, action.value],
                                })
                              } else {
                                setNewTemplate({
                                  ...newTemplate,
                                  linkedActions: newTemplate.linkedActions.filter(
                                    (a) => a !== action.value
                                  ),
                                })
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-sm">{action.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsNewTemplateDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-[#2a5c8c]"
                    onClick={handleCreateTemplate}
                  >
                    Créer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Modèles Totaux</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">24</Title>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-[#2a5c8c]" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Utilisations Totales</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">1,847</Title>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <Send className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Modèles Actifs</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">18</Title>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Modèles Archivés</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">6</Title>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg">
                <Archive className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-white shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Rechercher un modèle..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrer par catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  <SelectItem value="accueil">Accueil</SelectItem>
                  <SelectItem value="service">Service Client</SelectItem>
                  <SelectItem value="vente">Vente</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Templates - Mobile View */}
        <div className="block sm:hidden">
          <div className="space-y-4">
            {templates.map((template) => (
              <Card key={template.id} className="bg-white shadow-sm">
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {template.content}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewTemplate(template)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Voir
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit2 className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="h-4 w-4 mr-2" />
                          Dupliquer
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      color={
                        template.category === "accueil"
                          ? "blue"
                          : template.category === "service"
                          ? "green"
                          : template.category === "vente"
                          ? "yellow"
                          : "purple"
                      }
                      size="sm"
                    >
                      {template.category}
                    </Badge>
                    <Badge
                      color={statusColors[template.status as keyof typeof statusColors]}
                      size="sm"
                      className="flex items-center space-x-1"
                    >
                      {template.status === "Approuvé" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                      <span>{template.status}</span>
                    </Badge>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Send className="h-4 w-4" />
                      <span>{template.usageCount}</span>
                    </div>
                  </div>
                  {template.linkedActions && template.linkedActions.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {template.linkedActions.map((action) => (
                        <Badge key={action} size="sm" className="text-xs bg-gray-100">
                          {action === "reservation" ? "Réservation" :
                           action === "livraison" ? "Livraison" :
                           action === "support" ? "Support" :
                           action === "vente" ? "Vente" : action}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Templates - Desktop Table */}
        <Card className="bg-white shadow-sm hidden sm:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Modèle</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Dernière Utilisation</TableHead>
                <TableHead>Utilisations</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((template) => (
                <TableRow key={template.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div>
                      <div className="font-medium">{template.name}</div>
                      <div className="text-sm text-gray-500 line-clamp-2">
                        {template.content}
                      </div>
                      {template.linkedActions && template.linkedActions.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.linkedActions.map((action) => (
                            <Badge key={action} size="sm" className="text-xs bg-gray-100">
                              {action === "reservation" ? "Réservation" :
                               action === "livraison" ? "Livraison" :
                               action === "support" ? "Support" :
                               action === "vente" ? "Vente" : action}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      color={
                        template.category === "accueil"
                          ? "blue"
                          : template.category === "service"
                          ? "green"
                          : template.category === "vente"
                          ? "yellow"
                          : "purple"
                      }
                      size="sm"
                    >
                      {template.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      color={statusColors[template.status as keyof typeof statusColors]}
                      size="sm"
                      className="flex items-center space-x-1"
                    >
                      {template.status === "Approuvé" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                      <span>{template.status}</span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>
                        {new Date(template.lastUsed).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Send className="h-4 w-4 text-gray-500" />
                      <span>{template.usageCount}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center space-x-1"
                      >
                        <Send className="h-4 w-4" />
                        <span>Tester</span>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewTemplate(template)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Voir
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit2 className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Dupliquer
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Template Detail Sheet for Mobile */}
        <Sheet open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <SheetContent side="bottom" className="h-[80vh]">
            <SheetHeader>
              <SheetTitle>{selectedTemplate?.name}</SheetTitle>
              <SheetDescription>
                Détails du modèle de message
              </SheetDescription>
            </SheetHeader>
            {selectedTemplate && (
              <div className="mt-6 space-y-4">
                <div>
                  <Label className="text-sm font-medium">Contenu</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm">{selectedTemplate.content}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Catégorie</Label>
                    <Badge className="mt-1">
                      {selectedTemplate.category}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Statut</Label>
                    <Badge className="mt-1">
                      {selectedTemplate.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Utilisations</Label>
                  <p className="mt-1 text-sm">{selectedTemplate.usageCount}</p>
                </div>
                {selectedTemplate.linkedActions && selectedTemplate.linkedActions.length > 0 && (
                  <div>
                    <Label className="text-sm font-medium">Actions liées</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedTemplate.linkedActions.map((action: string) => (
                        <Badge key={action} className="text-xs bg-gray-100">
                          {action === "reservation" ? "Réservation" :
                           action === "livraison" ? "Livraison" :
                           action === "support" ? "Support" :
                           action === "vente" ? "Vente" : action}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  )
} 