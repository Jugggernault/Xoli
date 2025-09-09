"use client"

import React, { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  MoreHorizontal,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Home,
} from "lucide-react"

export default function UserActionsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)

  // Sample data for user action requests
  const actionRequests = [
    {
      id: 1,
      user: "Jean Dupont",
      actionName: "Demande de Rendez-vous",
      timestamp: "2024-08-08 14:30",
      status: "En attente",
      priority: "Urgent",
      data: {
        date: "2024-08-15",
        time: "14:30",
        reason: "Consultation initiale",
        phone: "+33 6 12 34 56 78",
        email: "jean.dupont@email.com"
      }
    },
    {
      id: 2,
      user: "Marie Martin",
      actionName: "Demande de Devis",
      timestamp: "2024-08-08 10:15",
      status: "Approuvé",
      priority: "Normal",
      data: {
        service: "Rénovation cuisine",
        budget: "5000-10000€",
        deadline: "Fin septembre",
        description: "Rénovation complète d'une cuisine de 15m²"
      }
    },
    {
      id: 3,
      user: "Pierre Bernard",
      actionName: "Support Technique",
      timestamp: "2024-08-07 16:45",
      status: "En cours",
      priority: "Urgent",
      data: {
        problem: "Problème de connexion",
        description: "Impossible de se connecter depuis ce matin",
        device: "iPhone 13",
        attempts: "3 tentatives"
      }
    },
    {
      id: 4,
      user: "Sophie Dubois",
      actionName: "Demande de Livraison",
      timestamp: "2024-08-07 09:20",
      status: "Rejeté",
      priority: "Normal",
      data: {
        address: "123 Rue de la Paix, Paris",
        items: "Commande #1234",
        preferredTime: "Matin (9h-12h)",
        instructions: "Sonner à l'interphone Dubois"
      }
    },
    {
      id: 5,
      user: "Lucas Moreau",
      actionName: "Demande de Rendez-vous",
      timestamp: "2024-08-06 15:10",
      status: "Approuvé",
      priority: "Normal",
      data: {
        date: "2024-08-12",
        time: "10:00",
        reason: "Suivi médical",
        phone: "+33 6 98 76 54 32"
      }
    }
  ]

  // Filter requests based on search and status
  const filteredRequests = actionRequests.filter(request => {
    const matchesSearch = request.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.actionName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || request.status.toLowerCase().replace(' ', '_') === statusFilter
    return matchesSearch && matchesStatus
  })

  // Statistics
  const totalRequests = actionRequests.length
  const pendingRequests = actionRequests.filter(r => r.status === "En attente").length
  const approvedRequests = actionRequests.filter(r => r.status === "Approuvé").length
  const rejectedRequests = actionRequests.filter(r => r.status === "Rejeté").length

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "En attente": return "bg-yellow-100 text-yellow-800"
      case "Approuvé": return "bg-green-100 text-green-800"
      case "Rejeté": return "bg-red-100 text-red-800"
      case "En cours": return "bg-blue-100 text-blue-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Urgent": return "bg-red-100 text-red-800"
      case "Normal": return "bg-blue-100 text-blue-800"
      case "Bas": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const handleViewRequest = (request: any) => {
    setSelectedRequest(request)
    setIsViewDialogOpen(true)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Home className="h-4 w-4" />
          <span>/</span>
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-gray-900 font-medium">Actions Utilisateurs</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Actions Utilisateurs</h1>
            <p className="text-gray-600">Gérez les demandes et réponses des utilisateurs</p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Demandes</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRequests}</div>
              <p className="text-xs text-muted-foreground">
                +2.1% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Attente</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingRequests}</div>
              <p className="text-xs text-muted-foreground">
                Nécessitent une réponse
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approuvées</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{approvedRequests}</div>
              <p className="text-xs text-muted-foreground">
                +5.2% ce mois-ci
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejetées</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rejectedRequests}</div>
              <p className="text-xs text-muted-foreground">
                -1.2% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par utilisateur ou action..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full lg:w-48">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                  <SelectItem value="approuvé">Approuvé</SelectItem>
                  <SelectItem value="rejeté">Rejeté</SelectItem>
                  <SelectItem value="en_cours">En cours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Requests Table */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Demandes Utilisateurs</CardTitle>
            <CardDescription>
              Liste des demandes soumises par les utilisateurs via les actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.user}</TableCell>
                      <TableCell>{request.actionName}</TableCell>
                      <TableCell>{request.timestamp}</TableCell>
                      <TableCell>
                        <Badge className={`${getStatusBadge(request.status)} text-xs`}>
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getPriorityBadge(request.priority)} text-xs`}>
                          {request.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Ouvrir le menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewRequest(request)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Voir plus
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approuver
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <XCircle className="mr-2 h-4 w-4" />
                              Rejeter
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* View Request Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Détails de la Demande</DialogTitle>
              <DialogDescription>
                Informations complètes sur la demande utilisateur
              </DialogDescription>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Utilisateur</Label>
                    <p className="text-sm text-gray-600">{selectedRequest.user}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Action</Label>
                    <p className="text-sm text-gray-600">{selectedRequest.actionName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Date et Heure</Label>
                    <p className="text-sm text-gray-600">{selectedRequest.timestamp}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Statut</Label>
                    <Badge className={`${getStatusBadge(selectedRequest.status)} text-xs`}>
                      {selectedRequest.status}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Données de la Demande</Label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg space-y-2">
                    {Object.entries(selectedRequest.data).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="font-medium capitalize text-sm">
                          {key.replace(/([A-Z])/g, ' $1').trim()}:
                        </span>
                        <span className="text-sm text-gray-600">{value as string}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                Fermer
              </Button>
              <Button className="bg-green-600 hover:bg-green-700">
                Approuver
              </Button>
              <Button variant="destructive">
                Rejeter
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
