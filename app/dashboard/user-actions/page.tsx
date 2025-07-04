"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, Title, Text, Badge } from "@tremor/react"
import {
  Check,
  X,
  Clock,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Eye,
  MessageSquare,
  History,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Send,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Plus,
  Settings,
  Zap,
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

// Templates de messages pour les actions
const messageTemplates = [
  {
    id: 1,
    name: "Approbation Standard",
    content: "Votre demande a été approuvée. Nous vous contacterons bientôt pour les détails.",
    category: "Approbation",
  },
  {
    id: 2,
    name: "Approbation avec Détails",
    content: "Votre demande a été approuvée. Rendez-vous confirmé pour le [date] à [heure].",
    category: "Approbation",
  },
  {
    id: 3,
    name: "Rejet Standard",
    content: "Nous regrettons de ne pas pouvoir approuver votre demande pour le moment.",
    category: "Rejet",
  },
  {
    id: 4,
    name: "Rejet avec Raison",
    content: "Votre demande ne peut pas être approuvée car [raison]. Veuillez nous contacter pour plus d'informations.",
    category: "Rejet",
  },
  {
    id: 5,
    name: "Demande d'Informations",
    content: "Nous avons besoin d'informations supplémentaires pour traiter votre demande. Pouvez-vous nous fournir [détails] ?",
    category: "Information",
  },
]

// Actions définies par l'entreprise (que les utilisateurs peuvent déclencher)
const companyActions = [
  {
    id: 1,
    name: "Demande de Rendez-vous",
    description: "Permet aux utilisateurs de demander un rendez-vous",
    category: "Réservation",
    status: "Actif",
    priority: "Normal",
    triggerType: "Bouton Chat",
    usageCount: 45,
    lastUsed: "2024-03-15T10:30:00",
    requiresApproval: true,
    autoResponse: true,
    linkedTemplates: [1, 2], // IDs des templates liés
    fields: [
      { name: "date", label: "Date souhaitée", type: "date", required: true },
      { name: "time", label: "Heure souhaitée", type: "time", required: true },
      { name: "reason", label: "Raison de la visite", type: "text", required: false },
    ],
  },
  {
    id: 2,
    name: "Demande de Devis",
    description: "Permet aux utilisateurs de demander un devis personnalisé",
    category: "Vente",
    status: "Actif",
    priority: "Urgent",
    triggerType: "Bouton Chat",
    usageCount: 23,
    lastUsed: "2024-03-14T15:20:00",
    requiresApproval: true,
    autoResponse: true,
    linkedTemplates: [1, 5],
    fields: [
      { name: "service", label: "Service souhaité", type: "select", required: true },
      { name: "budget", label: "Budget estimé", type: "text", required: false },
      { name: "deadline", label: "Délai souhaité", type: "date", required: false },
    ],
  },
  {
    id: 3,
    name: "Support Technique",
    description: "Permet aux utilisateurs de demander une assistance technique",
    category: "Support",
    status: "Actif",
    priority: "Normal",
    triggerType: "Bouton Chat",
    usageCount: 67,
    lastUsed: "2024-03-16T09:15:00",
    requiresApproval: false,
    autoResponse: true,
    linkedTemplates: [5],
    fields: [
      { name: "issue", label: "Description du problème", type: "textarea", required: true },
      { name: "urgency", label: "Niveau d'urgence", type: "select", required: true },
    ],
  },
  {
    id: 4,
    name: "Demande de Livraison",
    description: "Permet aux utilisateurs de demander une livraison",
    category: "Livraison",
    status: "Inactif",
    priority: "Normal",
    triggerType: "Bouton Chat",
    usageCount: 12,
    lastUsed: "2024-03-10T14:30:00",
    requiresApproval: true,
    autoResponse: true,
    linkedTemplates: [1, 2],
    fields: [
      { name: "address", label: "Adresse de livraison", type: "text", required: true },
      { name: "date", label: "Date souhaitée", type: "date", required: true },
      { name: "instructions", label: "Instructions spéciales", type: "textarea", required: false },
    ],
  },
]

// Demandes d'actions soumises par les utilisateurs
const actionRequests = [
  {
    id: 1,
    actionId: 1,
    actionName: "Demande de Rendez-vous",
    user: "Jean Dupont",
    userEmail: "jean.dupont@email.com",
    userPhone: "+33 6 12 34 56 78",
    date: "2024-03-15T10:30:00",
    status: "En attente",
    priority: "Normal",
    data: {
      date: "2024-03-20",
      time: "14:30",
      reason: "Consultation initiale",
    },
  },
  {
    id: 2,
    actionId: 2,
    actionName: "Demande de Devis",
    user: "Marie Martin",
    userEmail: "marie.martin@email.com",
    userPhone: "+33 6 98 76 54 32",
    date: "2024-03-14T15:20:00",
    status: "Approuvé",
    priority: "Urgent",
    data: {
      service: "Solution CRM Premium",
      budget: "5000€",
      deadline: "2024-04-15",
    },
  },
]

const statusColors = {
  "En attente": "bg-yellow-100 text-yellow-800",
  Approuvé: "bg-green-100 text-green-800",
  Rejeté: "bg-red-100 text-red-800",
  Actif: "bg-green-100 text-green-800",
  Inactif: "bg-gray-100 text-gray-800",
}

const priorityColors = {
  Urgent: "bg-red-100 text-red-800",
  Normal: "bg-blue-100 text-blue-800",
  Bas: "bg-gray-100 text-gray-800",
}

export default function UserActionsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [isNewActionDialogOpen, setIsNewActionDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true)
  const [responseMessage, setResponseMessage] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [newAction, setNewAction] = useState({
    name: "",
    description: "",
    category: "",
    priority: "Normal",
    requiresApproval: true,
    autoResponse: true,
    linkedTemplates: [] as number[],
    fields: [] as any[],
  })

  const handleApprove = (request: any) => {
    setSelectedRequest(request)
    setIsApproveDialogOpen(true)
  }

  const handleReject = (request: any) => {
    setSelectedRequest(request)
    setIsRejectDialogOpen(true)
  }

  const handleRequestResponse = (request: any, approved: boolean) => {
    // Traiter la réponse
    console.log(`${approved ? 'Approuvé' : 'Rejeté'}:`, request, responseMessage)
    setIsApproveDialogOpen(false)
    setIsRejectDialogOpen(false)
    setResponseMessage("")
    setSelectedTemplate("")
  }

  const handleCreateAction = () => {
    // Créer une nouvelle action
    const action = {
      id: Date.now(),
      ...newAction,
      status: "Actif",
      usageCount: 0,
      lastUsed: null,
      triggerType: "Bouton Chat",
    }
    console.log("Nouvelle action créée:", action)
    setIsNewActionDialogOpen(false)
    setNewAction({
      name: "",
      description: "",
      category: "",
      priority: "Normal",
      requiresApproval: true,
      autoResponse: true,
      linkedTemplates: [],
      fields: [],
    })
  }

  const handleTemplateSelect = (templateId: string) => {
    if (templateId === "none") {
      setResponseMessage("")
      setSelectedTemplate("")
      return
    }
    const template = messageTemplates.find(t => t.id.toString() === templateId)
    if (template) {
      setResponseMessage(template.content)
    }
    setSelectedTemplate(templateId)
  }

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/dashboard" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">Actions Utilisateur</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Actions Utilisateur</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez les actions disponibles dans le chat et les demandes utilisateurs</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/*<Button
              variant="outline"
              size="icon"
              onClick={() => setIsNotificationsEnabled(!isNotificationsEnabled)}
              className={isNotificationsEnabled ? "text-[#2a5c8c]" : "text-gray-400"}
            >
              {isNotificationsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </Button>*/}
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Historique</span>
            </Button>
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filtres</span>
            </Button>
            <Dialog open={isNewActionDialogOpen} onOpenChange={setIsNewActionDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2a5c8c] flex items-center space-x-2" size="sm">
                  <Plus className="h-4 w-4" />
                  Nouvelle Action
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[500px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Créer une Nouvelle Action</DialogTitle>
                  <DialogDescription>
                    Créez une nouvelle action que les utilisateurs pourront déclencher depuis le chat.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nom de l'action</Label>
                      <Input
                        placeholder="Ex: Demande de Rendez-vous"
                        value={newAction.name}
                        onChange={(e) => setNewAction({ ...newAction, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Catégorie</Label>
                      <Select value={newAction.category} onValueChange={(value: string) => setNewAction({ ...newAction, category: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="reservation">Réservation</SelectItem>
                          <SelectItem value="livraison">Livraison</SelectItem>
                          <SelectItem value="support">Support</SelectItem>
                          <SelectItem value="vente">Vente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Décrivez l'action..."
                      value={newAction.description}
                      onChange={(e) => setNewAction({ ...newAction, description: e.target.value })}
                      rows={3}
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Priorité</Label>
                      <Select value={newAction.priority} onValueChange={(value: string) => setNewAction({ ...newAction, priority: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Urgent">Urgent</SelectItem>
                          <SelectItem value="Normal">Normal</SelectItem>
                          <SelectItem value="Bas">Bas</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Nécessite approbation</Label>
                      <Select 
                        value={newAction.requiresApproval ? "true" : "false"} 
                        onValueChange={(value: string) => setNewAction({ ...newAction, requiresApproval: value === "true" })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Oui</SelectItem>
                          <SelectItem value="false">Non</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter className="flex flex-col sm:flex-row gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsNewActionDialogOpen(false)}
                    className="w-full sm:w-auto"
                  >
                    Annuler
                  </Button>
                  <Button 
                    onClick={handleCreateAction} 
                    className="bg-[#2a5c8c] w-full sm:w-auto"
                  >
                    Créer l'Action
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Actions Disponibles</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">{companyActions.length}</Title>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-[#2a5c8c]" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Demandes en Attente</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">
                  {actionRequests.filter(r => r.status === "En attente").length}
                </Title>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Demandes Approuvées</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">
                  {actionRequests.filter(r => r.status === "Approuvé").length}
                </Title>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Utilisations Totales</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">
                  {companyActions.reduce((sum, action) => sum + action.usageCount, 0)}
                </Title>
              </div>
              <div className="p-2 bg-purple-50 rounded-lg">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Filters */}
          <Card className="bg-white shadow-sm lg:col-span-1 order-2 lg:order-1">
            <div className="space-y-4">
              <Title className="text-lg">Filtres</Title>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Recherche</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      placeholder="Rechercher..."
                      className="pl-8"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Catégorie</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les catégories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les catégories</SelectItem>
                      <SelectItem value="reservation">Réservation</SelectItem>
                      <SelectItem value="livraison">Livraison</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                      <SelectItem value="vente">Vente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Statut</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les statuts" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="actif">Actif</SelectItem>
                      <SelectItem value="inactif">Inactif</SelectItem>
                      <SelectItem value="en_attente">En attente</SelectItem>
                      <SelectItem value="approuve">Approuvé</SelectItem>
                      <SelectItem value="rejete">Rejeté</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </Card>

          {/* Actions List */}
          <Card className="bg-white shadow-sm lg:col-span-2 order-1 lg:order-2">
            <Tabs defaultValue="actions" className="w-full">
              <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
                <TabsTrigger value="actions" className="text-xs sm:text-sm py-2 px-3">Actions Disponibles</TabsTrigger>
                <TabsTrigger value="requests" className="text-xs sm:text-sm py-2 px-3">Demandes Utilisateurs</TabsTrigger>
                <TabsTrigger value="settings" className="text-xs sm:text-sm py-2 px-3">Configuration</TabsTrigger>
              </TabsList>
              
              <TabsContent value="actions" className="mt-4">
                <ScrollArea className="h-[400px] sm:h-[600px]">
                  <div className="space-y-4">
                    {companyActions.map((action) => (
                      <Card key={action.id} className="bg-white border hover:border-[#2a5c8c] transition-colors">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between flex-col sm:flex-row gap-4">
                            <div className="space-y-1 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  color={priorityColors[action.priority as keyof typeof priorityColors]}
                                  size="sm"
                                >
                                  {action.priority}
                                </Badge>
                                <Badge color="blue" size="sm">
                                  {action.category}
                                </Badge>
                                <Badge
                                  color={statusColors[action.status as keyof typeof statusColors]}
                                  size="sm"
                                >
                                  {action.status}
                                </Badge>
                              </div>
                              <Title className="text-base sm:text-lg">{action.name}</Title>
                              <p className="text-sm text-gray-600">{action.description}</p>
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-gray-500">
                                <div className="flex items-center space-x-2">
                                  <Zap className="h-4 w-4" />
                                  <span>{action.usageCount} utilisations</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Settings className="h-4 w-4" />
                                  <span>{action.requiresApproval ? "Approbation requise" : "Automatique"}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 w-full sm:w-auto">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 sm:flex-none"
                              >
                                <Settings className="h-4 w-4 mr-2" />
                                Configurer
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="requests" className="mt-4">
                <ScrollArea className="h-[400px] sm:h-[600px]">
                  <div className="space-y-4">
                    {actionRequests.map((request) => (
                      <Card key={request.id} className="bg-white border hover:border-[#2a5c8c] transition-colors">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between flex-col sm:flex-row gap-4">
                            <div className="space-y-1 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  color={priorityColors[request.priority as keyof typeof priorityColors]}
                                  size="sm"
                                >
                                  {request.priority}
                                </Badge>
                                <Badge color="blue" size="sm">
                                  {request.actionName}
                                </Badge>
                              </div>
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm text-gray-500">
                                <div className="flex items-center space-x-2">
                                  <User className="h-4 w-4" />
                                  <span>{request.user}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Clock className="h-4 w-4" />
                                  <span>
                                    {new Date(request.date).toLocaleDateString("fr-FR", {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                              </div>
                              <div className="text-sm">
                                <strong>Données soumises:</strong>
                                <div className="mt-1 space-y-1">
                                  {Object.entries(request.data).map(([key, value]) => (
                                    <div key={key} className="text-gray-600">
                                      <span className="font-medium">{key}:</span> {value}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            {request.status === "En attente" && (
                              <div className="flex items-center space-x-2 w-full sm:w-auto">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-green-600 hover:text-green-700 flex-1 sm:flex-none"
                                  onClick={() => handleApprove(request)}
                                >
                                  <Check className="h-4 w-4 mr-2" />
                                  Approuver
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 flex-1 sm:flex-none"
                                  onClick={() => handleReject(request)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Rejeter
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="settings" className="mt-4">
                <div className="space-y-4">
                  <Card className="bg-white border">
                    <div className="p-4">
                      <Title className="text-lg mb-4">Configuration Générale</Title>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Text className="font-medium">Notifications automatiques</Text>
                            <Text className="text-sm text-gray-500">Recevoir des notifications pour les nouvelles demandes</Text>
                          </div>
                          <Button
                            variant={isNotificationsEnabled ? "default" : "outline"}
                            size="sm"
                            onClick={() => setIsNotificationsEnabled(!isNotificationsEnabled)}
                            className={isNotificationsEnabled ? "bg-[#2a5c8c]" : ""}
                          >
                            {isNotificationsEnabled ? "Activé" : "Désactivé"}
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Text className="font-medium">Approbation automatique</Text>
                            <Text className="text-sm text-gray-500">Approuver automatiquement certaines demandes</Text>
                          </div>
                          <Button variant="outline" size="sm">
                            Configurer
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>

        {/* Approve Dialog */}
        <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
          <DialogContent className="w-[95vw] max-w-[500px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Approuver la Demande</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point d'approuver cette demande. Sélectionnez un template de message ou personnalisez votre réponse.
              </DialogDescription>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Template de message (optionnel)</Label>
                  <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucun template</SelectItem>
                      {messageTemplates.filter(t => t.category === "Approbation").map((template) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Message de réponse</Label>
                  <Textarea
                    placeholder="Entrez votre message de réponse..."
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows={4}
                    className="min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Détails de la demande</Label>
                  <div className="bg-gray-50 p-3 sm:p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Action</span>
                      <span className="font-medium">{selectedRequest.actionName}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Utilisateur</span>
                      <span className="font-medium">{selectedRequest.user}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Priorité</span>
                      <Badge
                        color={priorityColors[selectedRequest.priority as keyof typeof priorityColors]}
                        size="sm"
                      >
                        {selectedRequest.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsApproveDialogOpen(false)
                  setResponseMessage("")
                  setSelectedTemplate("")
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                onClick={() => {
                  handleRequestResponse(selectedRequest, true)
                }}
              >
                Approuver et Envoyer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
          <DialogContent className="w-[95vw] max-w-[500px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Rejeter la Demande</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point de rejeter cette demande. Sélectionnez un template de message ou personnalisez votre réponse.
              </DialogDescription>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Template de message (optionnel)</Label>
                  <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Aucun template</SelectItem>
                      {messageTemplates.filter(t => t.category === "Rejet").map((template) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Raison du rejet</Label>
                  <Textarea
                    placeholder="Expliquez la raison du rejet..."
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows={4}
                    className="min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Détails de la demande</Label>
                  <div className="bg-gray-50 p-3 sm:p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Action</span>
                      <span className="font-medium">{selectedRequest.actionName}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Utilisateur</span>
                      <span className="font-medium">{selectedRequest.user}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <span className="text-gray-500">Priorité</span>
                      <Badge
                        color={priorityColors[selectedRequest.priority as keyof typeof priorityColors]}
                        size="sm"
                      >
                        {selectedRequest.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsRejectDialogOpen(false)
                  setResponseMessage("")
                  setSelectedTemplate("")
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 w-full sm:w-auto"
                onClick={() => {
                  handleRequestResponse(selectedRequest, false)
                }}
              >
                Rejeter et Notifier
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
} 