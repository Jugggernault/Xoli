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

const templates = [
  {
    id: 1,
    name: "Bienvenue",
    content: "Bonjour ! Bienvenue chez [Nom de l'entreprise]. Comment puis-je vous aider aujourd'hui ?",
    category: "Accueil",
    status: "Approuvé",
    lastUsed: "2024-03-15",
    usageCount: 1234,
  },
  {
    id: 2,
    name: "Confirmation Rendez-vous",
    content: "Votre rendez-vous a été confirmé pour le [date] à [heure]. Nous vous remercions de votre confiance !",
    category: "Rendez-vous",
    status: "En attente",
    lastUsed: "2024-03-10",
    usageCount: 567,
  },
  {
    id: 3,
    name: "Suivi Livraison",
    content: "Votre commande #12345 est en cours de livraison. Le livreur arrivera dans environ 30 minutes.",
    category: "Livraison",
    status: "Approuvé",
    lastUsed: "2024-03-14",
    usageCount: 890,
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
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    category: "",
    content: "",
  })

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Modèles de Messages</h1>
            <p className="text-gray-600">Gérez vos modèles de messages prédéfinis</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Exporter</span>
            </Button>
            <Dialog open={isNewTemplateDialogOpen} onOpenChange={setIsNewTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2a5c8c] flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Nouveau Modèle</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un Nouveau Modèle</DialogTitle>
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
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsNewTemplateDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-[#2a5c8c]"
                    onClick={() => {
                      // Handle new template creation
                      setIsNewTemplateDialogOpen(false)
                    }}
                  >
                    Créer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Modèles Totaux</Text>
                <Title className="mt-2">24</Title>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <MessageSquare className="h-6 w-6 text-[#2a5c8c]" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Utilisations Totales</Text>
                <Title className="mt-2">1,847</Title>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <Send className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Modèles Actifs</Text>
                <Title className="mt-2">18</Title>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Modèles Archivés</Text>
                <Title className="mt-2">6</Title>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg">
                <Archive className="h-6 w-6 text-gray-600" />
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

        {/* Templates Table */}
        <Card className="bg-white shadow-sm">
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
      </div>
    </DashboardLayout>
  )
} 