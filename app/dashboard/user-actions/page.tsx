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

// Simuler de nouvelles actions qui arrivent
const mockNewAction = {
  id: 4,
  type: "Réservation",
  description: "Nouvelle demande de réservation pour le 25/03/2024 à 15h00",
  client: "Sophie Martin",
  date: new Date().toISOString(),
  status: "En attente",
  priority: "Urgent",
  details: {
    phone: "+33 6 12 34 56 78",
    email: "sophie.martin@email.com",
    address: "45 rue des Lilas, 75001 Paris",
    notes: "Client préfère le matin si possible",
  },
}

const actions = [
  {
    id: 1,
    type: "Réservation",
    description: "Réservation d'un rendez-vous pour le 20/03/2024 à 14h30",
    client: "Jean Dupont",
    date: "2024-03-15T10:30:00",
    status: "En attente",
    priority: "Normal",
    details: {
      phone: "+33 6 12 34 56 78",
      email: "jean.dupont@email.com",
      address: "123 rue de Paris, 75001 Paris",
      notes: "Première visite",
    },
  },
  // ... autres actions existantes ...
]

const statusColors = {
  "En attente": "bg-yellow-100 text-yellow-800",
  Approuvé: "bg-green-100 text-green-800",
  Rejeté: "bg-red-100 text-red-800",
}

const priorityColors = {
  Urgent: "bg-red-100 text-red-800",
  Normal: "bg-blue-100 text-blue-800",
  Bas: "bg-gray-100 text-gray-800",
}

export default function UserActionsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [selectedAction, setSelectedAction] = useState<any>(null)
  const [newActions, setNewActions] = useState<any[]>([])
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true)
  const [isNewActionExpanded, setIsNewActionExpanded] = useState(true)
  const [responseMessage, setResponseMessage] = useState("")

  // Simuler l'arrivée de nouvelles actions
  useEffect(() => {
    const interval = setInterval(() => {
      if (isNotificationsEnabled) {
        setNewActions((prev) => [...prev, { ...mockNewAction, id: Date.now() }])
      }
    }, 30000) // Toutes les 30 secondes

    return () => clearInterval(interval)
  }, [isNotificationsEnabled])

  const handleApprove = (action: any) => {
    setSelectedAction(action)
    setIsApproveDialogOpen(true)
  }

  const handleReject = (action: any) => {
    setSelectedAction(action)
    setIsRejectDialogOpen(true)
  }

  const handleActionResponse = (action: any, approved: boolean) => {
    // Traiter la réponse
    setNewActions((prev) => prev.filter((a) => a.id !== action.id))
    // Mettre à jour l'action dans la liste principale
    // ...
  }

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Actions Utilisateur</h1>
            <p className="text-gray-600">Gérez les actions et demandes de vos utilisateurs</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsNotificationsEnabled(!isNotificationsEnabled)}
              className={isNotificationsEnabled ? "text-[#2a5c8c]" : "text-gray-400"}
            >
              {isNotificationsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </Button>
            <Button variant="outline" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span>Historique</span>
            </Button>
            <Button variant="outline" className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>Filtres Avancés</span>
            </Button>
          </div>
        </div>

        {/* New Actions Notification */}
        {newActions.length > 0 && (
          <Collapsible
            open={isNewActionExpanded}
            onOpenChange={setIsNewActionExpanded}
            className="bg-white rounded-lg shadow-sm border border-yellow-200"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  <Title className="text-lg">Nouvelles Actions ({newActions.length})</Title>
                </div>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="icon">
                    {isNewActionExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <ScrollArea className="h-[300px] mt-4">
                  <div className="space-y-4 p-2">
                    {newActions.map((action) => (
                      <Card key={action.id} className="bg-yellow-50 border border-yellow-200">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Badge
                                  color={priorityColors[action.priority as keyof typeof priorityColors]}
                                  size="sm"
                                >
                                  {action.priority}
                                </Badge>
                                <Badge color="blue" size="sm">
                                  {action.type}
                                </Badge>
                              </div>
                              <Title className="text-lg">{action.description}</Title>
                              <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <User className="h-4 w-4" />
                                <span>{action.client}</span>
                                <Clock className="h-4 w-4 ml-2" />
                                <span>
                                  {new Date(action.date).toLocaleTimeString("fr-FR", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 hover:text-green-700"
                                onClick={() => handleApprove(action)}
                              >
                                <Check className="h-4 w-4 mr-2" />
                                Approuver
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => handleReject(action)}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Rejeter
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <span>{action.details.phone}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-gray-500" />
                                <span>{action.details.email}</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                <span>{action.details.address}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-gray-500" />
                                <span>{action.details.notes}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CollapsibleContent>
            </div>
          </Collapsible>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Actions en Attente</Text>
                <Title className="mt-2">12</Title>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Actions Approuvées</Text>
                <Title className="mt-2">156</Title>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Actions Rejetées</Text>
                <Title className="mt-2">8</Title>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text>Taux de Réponse</Text>
                <Title className="mt-2">92%</Title>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <MessageSquare className="h-6 w-6 text-[#2a5c8c]" />
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Filters */}
          <Card className="bg-white shadow-sm lg:col-span-1">
            <div className="space-y-4">
              <Title>Filtres</Title>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Recherche</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      placeholder="Rechercher une action..."
                      className="pl-8"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Type d'action</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      <SelectItem value="reservation">Réservation</SelectItem>
                      <SelectItem value="livraison">Livraison</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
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
          <Card className="bg-white shadow-sm lg:col-span-2">
            <Tabs defaultValue="all" className="w-full">
              <TabsList>
                <TabsTrigger value="all">Toutes</TabsTrigger>
                <TabsTrigger value="pending">En attente</TabsTrigger>
                <TabsTrigger value="approved">Approuvées</TabsTrigger>
                <TabsTrigger value="rejected">Rejetées</TabsTrigger>
              </TabsList>
              <TabsContent value="all" className="mt-4">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {actions.map((action) => (
                      <Card key={action.id} className="bg-white border hover:border-[#2a5c8c] transition-colors">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Badge
                                  color={priorityColors[action.priority as keyof typeof priorityColors]}
                                  size="sm"
                                >
                                  {action.priority}
                                </Badge>
                                <Badge color="blue" size="sm">
                                  {action.type}
                                </Badge>
                              </div>
                              <Title className="text-lg">{action.description}</Title>
                              <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <User className="h-4 w-4" />
                                <span>{action.client}</span>
                                <Clock className="h-4 w-4 ml-2" />
                                <span>
                                  {new Date(action.date).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                            </div>
                            {action.status === "En attente" && (
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-green-600 hover:text-green-700"
                                  onClick={() => handleApprove(action)}
                                >
                                  <Check className="h-4 w-4 mr-2" />
                                  Approuver
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => handleReject(action)}
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  Rejeter
                                </Button>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <span>{action.details.phone}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-gray-500" />
                                <span>{action.details.email}</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                <span>{action.details.address}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-gray-500" />
                                <span>{action.details.notes}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </Card>
        </div>

        {/* Approve Dialog */}
        <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Approuver l'Action</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point d'approuver cette action. Ajoutez un message de réponse si nécessaire.
              </DialogDescription>
            </DialogHeader>
            {selectedAction && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Message de réponse</Label>
                  <Textarea
                    placeholder="Entrez votre message de réponse..."
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Détails de l'action</Label>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="font-medium">{selectedAction.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Client</span>
                      <span className="font-medium">{selectedAction.client}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Priorité</span>
                      <Badge
                        color={priorityColors[selectedAction.priority as keyof typeof priorityColors]}
                        size="sm"
                      >
                        {selectedAction.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Description</span>
                      <span className="font-medium">{selectedAction.description}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsApproveDialogOpen(false)
                  setResponseMessage("")
                }}
              >
                Annuler
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  handleActionResponse(selectedAction, true)
                  setIsApproveDialogOpen(false)
                  setResponseMessage("")
                }}
              >
                Approuver et Envoyer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Rejeter l'Action</DialogTitle>
              <DialogDescription>
                Vous êtes sur le point de rejeter cette action. Veuillez expliquer la raison du rejet.
              </DialogDescription>
            </DialogHeader>
            {selectedAction && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Raison du rejet</Label>
                  <Textarea
                    placeholder="Expliquez la raison du rejet..."
                    value={responseMessage}
                    onChange={(e) => setResponseMessage(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Détails de l'action</Label>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="font-medium">{selectedAction.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Client</span>
                      <span className="font-medium">{selectedAction.client}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Priorité</span>
                      <Badge
                        color={priorityColors[selectedAction.priority as keyof typeof priorityColors]}
                        size="sm"
                      >
                        {selectedAction.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Description</span>
                      <span className="font-medium">{selectedAction.description}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsRejectDialogOpen(false)
                  setResponseMessage("")
                }}
              >
                Annuler
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700"
                onClick={() => {
                  handleActionResponse(selectedAction, false)
                  setIsRejectDialogOpen(false)
                  setResponseMessage("")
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