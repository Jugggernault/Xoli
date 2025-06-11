"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, Title, Text, Badge } from "@tremor/react"
import { MessageSquare, Clock, Star, Search, Plus, Filter, Download, MoreHorizontal, Trash2, Users } from "lucide-react"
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

const contacts = [
  {
    id: 1,
    name: "Jean Dupont",
    number: "+33 6 12 34 56 78",
    lastInteraction: "2024-03-15T14:30:00",
    status: "VIP",
    messageCount: 156,
    lastMessage: "Merci pour votre aide !",
  },
  {
    id: 2,
    name: "Marie Martin",
    number: "+33 6 23 45 67 89",
    lastInteraction: "2024-03-14T09:15:00",
    status: "Récurrent",
    messageCount: 89,
    lastMessage: "Je voudrais prendre rendez-vous",
  },
  {
    id: 3,
    name: "Pierre Durand",
    number: "+33 6 34 56 78 90",
    lastInteraction: "2024-03-13T16:45:00",
    status: "Nouveau",
    messageCount: 12,
    lastMessage: "Bonjour, j'ai une question",
  },
  // Add more contacts as needed
]

const statusColors = {
  VIP: "bg-yellow-100 text-yellow-800",
  Récurrent: "bg-green-100 text-green-800",
  Nouveau: "bg-blue-100 text-blue-800",
}

export default function ContactsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Contacts WhatsApp</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez vos contacts et suivez vos interactions</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Exporter</span>
            </Button>
            <Button className="bg-[#2a5c8c] flex items-center space-x-2" size="sm">
              <Plus className="h-4 w-4" />
              <span>Nouveau Contact</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Contacts Totaux</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">2,847</Title>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-[#2a5c8c]" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Contacts VIP</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">156</Title>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <Star className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Nouveaux ce Mois</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">234</Title>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <Plus className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <Text className="text-xs sm:text-sm">Taux d'Engagement</Text>
                <Title className="mt-1 sm:mt-2 text-lg sm:text-xl">78%</Title>
              </div>
              <div className="p-2 bg-purple-50 rounded-lg">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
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
                  placeholder="Rechercher un contact..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="recurrent">Récurrent</SelectItem>
                  <SelectItem value="nouveau">Nouveau</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Contacts Table */}
        <Card className="bg-white shadow-sm">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Dernière Interaction</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Dernier Message</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow key={contact.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{contact.name}</div>
                        <div className="text-sm text-gray-500">{contact.number}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        color={statusColors[contact.status as keyof typeof statusColors]}
                        size="sm"
                        className="flex items-center space-x-1"
                      >
                        {contact.status === "VIP" ? (
                          <Star className="h-4 w-4" />
                        ) : contact.status === "Récurrent" ? (
                          <MessageSquare className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                        <span>{contact.status}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>
                          {new Date(contact.lastInteraction).toLocaleDateString("fr-FR", {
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
                        <MessageSquare className="h-4 w-4 text-gray-500" />
                        <span>{contact.messageCount}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {contact.lastMessage}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-1"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Message</span>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Star className="h-4 w-4 mr-2" />
                              Marquer comme VIP
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Clock className="h-4 w-4 mr-2" />
                              Voir l'historique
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
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {contacts.map((contact) => (
              <div key={contact.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="font-medium text-lg">{contact.name}</div>
                    <div className="text-sm text-gray-500">{contact.number}</div>
                  </div>
                  <Badge
                    color={statusColors[contact.status as keyof typeof statusColors]}
                    size="sm"
                    className="flex items-center space-x-1"
                  >
                    {contact.status === "VIP" ? (
                      <Star className="h-4 w-4" />
                    ) : contact.status === "Récurrent" ? (
                      <MessageSquare className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    <span>{contact.status}</span>
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>
                      {new Date(contact.lastInteraction).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-gray-500" />
                    <span>{contact.messageCount} messages</span>
                  </div>
                  <div className="text-gray-600 truncate">
                    "{contact.lastMessage}"
                  </div>
                </div>

                <div className="flex items-center space-x-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 flex items-center justify-center space-x-1"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>Message</span>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Star className="h-4 w-4 mr-2" />
                        Marquer comme VIP
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Clock className="h-4 w-4 mr-2" />
                        Voir l'historique
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
} 