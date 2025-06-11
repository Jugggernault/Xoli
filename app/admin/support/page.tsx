"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Search,
  Filter,
  MoreHorizontal,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Mail,
  MessageSquare,
  Send,
  ChevronRight,
  Home,
  X,
} from "lucide-react"
import Link from "next/link"

// Types
type TicketStatus = "open" | "in-progress" | "resolved" | "closed"
type TicketPriority = "low" | "medium" | "high" | "urgent"
type TicketSource = "email" | "chat" | "phone" | "form"

interface Ticket {
  id: string
  subject: string
  customer: string
  company: string
  date: string
  status: TicketStatus
  priority: TicketPriority
  source: TicketSource
  messages: Message[]
  assignedTo?: string
}

interface Message {
  id: string
  sender: string
  content: string
  date: string
  isCustomer: boolean
}

// Mock data
const mockTickets: Ticket[] = [
  {
    id: "TK-2563",
    subject: "Problème de connexion API WhatsApp",
    customer: "Sophie Martin",
    company: "DecoHome SARL",
    date: "2025-05-28T14:23:00",
    status: "open",
    priority: "high",
    source: "email",
    messages: [
      {
        id: "msg-1",
        sender: "Sophie Martin",
        content: "Bonjour, nous rencontrons des difficultés avec la connexion de notre API WhatsApp depuis ce matin. Les messages ne sont pas envoyés correctement. Pouvez-vous nous aider ?",
        date: "2025-05-28T14:23:00",
        isCustomer: true
      }
    ]
  },
  {
    id: "TK-2562",
    subject: "Demande d'intégration personnalisée",
    customer: "Thomas Dubois",
    company: "InnoTech SAS",
    date: "2025-05-27T09:12:00",
    status: "in-progress",
    priority: "medium",
    source: "form",
    assignedTo: "Marie Lefèvre",
    messages: [
      {
        id: "msg-1",
        sender: "Thomas Dubois",
        content: "Nous souhaitons savoir s'il est possible d'intégrer votre solution avec notre CRM actuel (SalesFusion). Avez-vous une API ou des webhooks disponibles ?",
        date: "2025-05-27T09:12:00",
        isCustomer: true
      },
      {
        id: "msg-2",
        sender: "Marie Lefèvre",
        content: "Bonjour M. Dubois, Merci pour votre message. Oui, nous avons une API complète qui permet l'intégration avec la plupart des CRM, y compris SalesFusion. Je vais vous envoyer notre documentation technique. En attendant, pouvez-vous me préciser quelles fonctionnalités spécifiques vous souhaitez intégrer ?",
        date: "2025-05-27T10:45:00",
        isCustomer: false
      }
    ]
  },
  {
    id: "TK-2561",
    subject: "Question sur la facturation",
    customer: "Jean Leroy",
    company: "Café Express",
    date: "2025-05-26T16:35:00",
    status: "resolved",
    priority: "low",
    source: "chat",
    assignedTo: "David Bernard",
    messages: [
      {
        id: "msg-1",
        sender: "Jean Leroy",
        content: "Je ne comprends pas pourquoi notre dernière facture est plus élevée que d'habitude. Pouvez-vous vérifier s'il y a eu une erreur ?",
        date: "2025-05-26T16:35:00",
        isCustomer: true
      },
      {
        id: "msg-2",
        sender: "David Bernard",
        content: "Bonjour M. Leroy, Je vais examiner cela immédiatement. Votre dernier cycle de facturation montre que vous avez dépassé votre quota mensuel de messages de 15%. C'est pourquoi des frais supplémentaires ont été appliqués conformément à nos conditions tarifaires.",
        date: "2025-05-26T16:52:00",
        isCustomer: false
      },
      {
        id: "msg-3",
        sender: "Jean Leroy",
        content: "Je comprends maintenant. Merci pour l'explication rapide.",
        date: "2025-05-26T17:05:00",
        isCustomer: true
      }
    ]
  },
  {
    id: "TK-2560",
    subject: "Problème technique avec le chatbot",
    customer: "Émilie Petit",
    company: "BeautyTech",
    date: "2025-05-25T11:28:00",
    status: "closed",
    priority: "urgent",
    source: "phone",
    assignedTo: "Alexandre Dupont",
    messages: [
      {
        id: "msg-1",
        sender: "Alexandre Dupont",
        content: "Suite à notre appel téléphonique concernant les dysfonctionnements de votre chatbot, j'ai vérifié votre configuration et détecté un problème dans les règles de réponse automatique. J'ai effectué les corrections nécessaires.",
        date: "2025-05-25T11:45:00",
        isCustomer: false
      },
      {
        id: "msg-2",
        sender: "Émilie Petit",
        content: "Merci beaucoup, je confirme que tout fonctionne correctement maintenant.",
        date: "2025-05-25T14:12:00",
        isCustomer: true
      }
    ]
  },
  {
    id: "TK-2559",
    subject: "Demande de démonstration personnalisée",
    customer: "Marc Lambert",
    company: "Global Import",
    date: "2025-05-24T10:05:00",
    status: "open",
    priority: "medium",
    source: "form",
    messages: [
      {
        id: "msg-1",
        sender: "Marc Lambert",
        content: "Nous sommes intéressés par votre solution mais nous aimerions voir une démonstration adaptée à notre secteur d'activité (import-export). Est-ce possible d'organiser une présentation spécifique ?",
        date: "2025-05-24T10:05:00",
        isCustomer: true
      }
    ]
  }
];

// Status related functions and components
const getStatusColor = (status: TicketStatus) => {
  switch (status) {
    case "open":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    case "in-progress":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "resolved":
      return "bg-green-100 text-green-800 border-green-200"
    case "closed":
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

const getStatusIcon = (status: TicketStatus) => {
  switch (status) {
    case "open":
      return <Clock className="w-4 h-4" />
    case "in-progress":
      return <AlertCircle className="w-4 h-4" />
    case "resolved":
      return <CheckCircle2 className="w-4 h-4" />
    case "closed":
      return <XCircle className="w-4 h-4" />
  }
}

const getStatusText = (status: TicketStatus) => {
  switch (status) {
    case "open":
      return "Ouvert"
    case "in-progress":
      return "En cours"
    case "resolved":
      return "Résolu"
    case "closed":
      return "Fermé"
  }
}

// Priority related functions and components
const getPriorityColor = (priority: TicketPriority) => {
  switch (priority) {
    case "low":
      return "bg-gray-100 text-gray-800 border-gray-200"
    case "medium":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "high":
      return "bg-orange-100 text-orange-800 border-orange-200"
    case "urgent":
      return "bg-red-100 text-red-800 border-red-200"
  }
}

const getPriorityText = (priority: TicketPriority) => {
  switch (priority) {
    case "low":
      return "Basse"
    case "medium":
      return "Moyenne"
    case "high":
      return "Haute"
    case "urgent":
      return "Urgente"
  }
}

// Source related functions and components
const getSourceIcon = (source: TicketSource) => {
  switch (source) {
    case "email":
      return <Mail className="w-4 h-4" />
    case "chat":
      return <MessageSquare className="w-4 h-4" />
    case "phone":
      return <Phone className="w-4 h-4" />
    case "form":
      return <FormInput className="w-4 h-4" />
  }
}

// Format date function
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "numeric"
  }).format(date)
}

// Main component
export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets)
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all")
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "all">("all")
  const [replyText, setReplyText] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Ticket;
    direction: 'ascending' | 'descending'
  }>({
    key: 'date',
    direction: 'descending'
  });

  // Filter tickets based on search query, status and priority
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Sort tickets
  const sortedTickets = [...filteredTickets].sort((a, b) => {
    if (sortConfig.key === 'date') {
      const dateA = new Date(a[sortConfig.key]).getTime();
      const dateB = new Date(b[sortConfig.key]).getTime();

      return sortConfig.direction === 'ascending'
        ? dateA - dateB
        : dateB - dateA;
    }

    const valueA = a[sortConfig.key].toString().toLowerCase();
    const valueB = b[sortConfig.key].toString().toLowerCase();

    if (valueA < valueB) {
      return sortConfig.direction === 'ascending' ? -1 : 1;
    }
    if (valueA > valueB) {
      return sortConfig.direction === 'ascending' ? 1 : -1;
    }
    return 0;
  });

  // Request sort
  const requestSort = (key: keyof Ticket) => {
    let direction: 'ascending' | 'descending' = 'ascending';

    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }

    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnName: keyof Ticket) => {
    if (sortConfig.key !== columnName) {
      return null;
    }
    return sortConfig.direction === 'ascending' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  // Handle ticket reply
  const handleTicketReply = () => {
    if (!activeTicket || !replyText.trim()) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      sender: "Admin User", // In a real app, use the actual admin name
      content: replyText,
      date: new Date().toISOString(),
      isCustomer: false
    };

    const updatedTicket = {
      ...activeTicket,
      messages: [...activeTicket.messages, newMessage]
    };

    // Update the tickets list
    setTickets(prevTickets =>
      prevTickets.map(ticket =>
        ticket.id === activeTicket.id ? updatedTicket : ticket
      )
    );

    // Update the active ticket
    setActiveTicket(updatedTicket);
    setReplyText("");
  };

  // Update ticket status
  const updateTicketStatus = (ticketId: string, newStatus: TicketStatus) => {
    const updatedTickets = tickets.map(ticket =>
      ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
    );

    setTickets(updatedTickets);

    if (activeTicket && activeTicket.id === ticketId) {
      setActiveTicket({ ...activeTicket, status: newStatus });
    }
  };

  // Update ticket priority
  const updateTicketPriority = (ticketId: string, newPriority: TicketPriority) => {
    const updatedTickets = tickets.map(ticket =>
      ticket.id === ticketId ? { ...ticket, priority: newPriority } : ticket
    );

    setTickets(updatedTickets);

    if (activeTicket && activeTicket.id === ticketId) {
      setActiveTicket({ ...activeTicket, priority: newPriority });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/admin" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Admin</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">Support & Tickets</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Support & Tickets</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez les demandes d'assistance et les tickets des clients</p>
          </div>
        </div>

        {/* Mobile View - Cards Layout */}
        <div className="block lg:hidden space-y-4">
          {/* Search and Filter Controls */}
          <Card className="bg-white shadow-sm">
            <CardContent className="p-4 space-y-4">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Rechercher par ID, client, entreprise..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(value) => setStatusFilter(value as TicketStatus | "all")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="open">Ouvert</SelectItem>
                    <SelectItem value="in-progress">En cours</SelectItem>
                    <SelectItem value="resolved">Résolu</SelectItem>
                    <SelectItem value="closed">Fermé</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={priorityFilter}
                  onValueChange={(value) => setPriorityFilter(value as TicketPriority | "all")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Priorité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes priorités</SelectItem>
                    <SelectItem value="low">Basse</SelectItem>
                    <SelectItem value="medium">Moyenne</SelectItem>
                    <SelectItem value="high">Haute</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tickets Cards */}
          <div className="space-y-3">
            {sortedTickets.map((ticket) => (
              <Card 
                key={ticket.id} 
                className={`bg-white shadow-sm cursor-pointer transition-colors ${
                  activeTicket?.id === ticket.id ? 'ring-2 ring-[#2a5c8c]' : 'hover:shadow-md'
                }`}
                onClick={() => setActiveTicket(ticket)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{ticket.id}</span>
                        <Badge className={`${getStatusColor(ticket.status)} border`}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(ticket.status)}
                            <span className="text-xs">{getStatusText(ticket.status)}</span>
                          </span>
                        </Badge>
                        <Badge className={getPriorityColor(ticket.priority)}>
                          <span className="text-xs">{getPriorityText(ticket.priority)}</span>
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{ticket.subject}</h3>
                      <div className="text-sm text-gray-600">
                        <div>{ticket.customer}</div>
                        <div>{ticket.company}</div>
                        <div className="flex items-center gap-1 mt-1">
                          {getSourceIcon(ticket.source)}
                          <span>{formatDate(ticket.date)}</span>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setActiveTicket(ticket)}>
                          Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(ticket.id, "open");
                          }}
                        >
                          Marquer ouvert
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(ticket.id, "in-progress");
                          }}
                        >
                          Marquer en cours
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(ticket.id, "resolved");
                          }}
                        >
                          Marquer résolu
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            updateTicketStatus(ticket.id, "closed");
                          }}
                        >
                          Fermer le ticket
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Desktop View - Table Layout */}
        <div className="hidden lg:grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Ticket List Panel - Left Side */}
          <div className={`${activeTicket ? 'md:col-span-5' : 'md:col-span-12'} space-y-4 bg-white p-4 rounded-lg shadow`}>
            {/* Search and Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Rechercher par ID, client, entreprise..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(value) => setStatusFilter(value as TicketStatus | "all")}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="open">Ouvert</SelectItem>
                    <SelectItem value="in-progress">En cours</SelectItem>
                    <SelectItem value="resolved">Résolu</SelectItem>
                    <SelectItem value="closed">Fermé</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={priorityFilter}
                  onValueChange={(value) => setPriorityFilter(value as TicketPriority | "all")}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Priorité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes priorités</SelectItem>
                    <SelectItem value="low">Basse</SelectItem>
                    <SelectItem value="medium">Moyenne</SelectItem>
                    <SelectItem value="high">Haute</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tickets Table */}
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px] cursor-pointer" onClick={() => requestSort('id')}>
                      <div className="flex items-center">
                        ID {getSortIcon('id')}
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => requestSort('subject')}>
                      <div className="flex items-center">
                        Sujet {getSortIcon('subject')}
                      </div>
                    </TableHead>
                    <TableHead className="hidden md:table-cell cursor-pointer" onClick={() => requestSort('customer')}>
                      <div className="flex items-center">
                        Client {getSortIcon('customer')}
                      </div>
                    </TableHead>
                    <TableHead className="hidden lg:table-cell cursor-pointer" onClick={() => requestSort('date')}>
                      <div className="flex items-center">
                        Date {getSortIcon('date')}
                      </div>
                    </TableHead>
                    <TableHead className="w-[100px] cursor-pointer" onClick={() => requestSort('status')}>
                      <div className="flex items-center">
                        Statut {getSortIcon('status')}
                      </div>
                    </TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTickets.length > 0 ? (
                    sortedTickets.map((ticket) => (
                      <TableRow
                        key={ticket.id}
                        className={`cursor-pointer ${activeTicket?.id === ticket.id ? 'bg-blue-50' : ''}`}
                        onClick={() => setActiveTicket(ticket)}
                      >
                        <TableCell className="font-medium">{ticket.id}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium truncate max-w-[200px]">{ticket.subject}</span>
                            <span className="text-xs text-gray-500 lg:hidden">{ticket.company}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex flex-col">
                            <span>{ticket.customer}</span>
                            <span className="text-xs text-gray-500">{ticket.company}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-gray-500">{formatDate(ticket.date)}</TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(ticket.status)} border`}>
                            <span className="flex items-center gap-1">
                              {getStatusIcon(ticket.status)}
                              <span className="hidden sm:inline">{getStatusText(ticket.status)}</span>
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setActiveTicket(ticket)}>
                                Voir détails
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTicketStatus(ticket.id, "open");
                                }}
                              >
                                Marquer ouvert
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTicketStatus(ticket.id, "in-progress");
                                }}
                              >
                                Marquer en cours
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTicketStatus(ticket.id, "resolved");
                                }}
                              >
                                Marquer résolu
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTicketStatus(ticket.id, "closed");
                                }}
                              >
                                Fermer le ticket
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        Aucun ticket trouvé
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Ticket Detail Panel - Right Side */}
          {activeTicket && (
            <div className="md:col-span-7 bg-white p-4 rounded-lg shadow space-y-4">
              {/* Ticket header */}
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-gray-900">{activeTicket.subject}</h2>
                    <Badge className={getPriorityColor(activeTicket.priority)}>
                      {getPriorityText(activeTicket.priority)}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {activeTicket.id} • {activeTicket.company} • {formatDate(activeTicket.date)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Select
                    value={activeTicket.status}
                    onValueChange={(value) => updateTicketStatus(activeTicket.id, value as TicketStatus)}
                  >
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Ouvert</SelectItem>
                      <SelectItem value="in-progress">En cours</SelectItem>
                      <SelectItem value="resolved">Résolu</SelectItem>
                      <SelectItem value="closed">Fermé</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={activeTicket.priority}
                    onValueChange={(value) => updateTicketPriority(activeTicket.id, value as TicketPriority)}
                  >
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Basse</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                      <SelectItem value="urgent">Urgente</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button variant="outline" size="sm" onClick={() => setActiveTicket(null)}>
                    Fermer
                  </Button>
                </div>
              </div>

              {/* Conversation */}
              <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto p-2">
                {activeTicket.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-4 rounded-lg ${message.isCustomer ? 'bg-gray-100' : 'bg-blue-50'}`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{message.sender}</span>
                      <span className="text-xs text-gray-500">{formatDate(message.date)}</span>
                    </div>
                    <p className="text-gray-800 whitespace-pre-line">{message.content}</p>
                  </div>
                ))}
              </div>

              {/* Reply form */}
              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Répondre</h3>
                <div className="space-y-3">
                  <Textarea
                    placeholder="Votre réponse..."
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button
                      className="bg-primary"
                      onClick={handleTicketReply}
                      disabled={!replyText.trim()}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Envoyer
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Ticket Detail Sheet */}
        <Sheet open={!!activeTicket} onOpenChange={() => setActiveTicket(null)}>
          <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between">
                <span>{activeTicket?.subject}</span>
                <Button variant="ghost" size="sm" onClick={() => setActiveTicket(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </SheetTitle>
              <SheetDescription>
                {activeTicket?.id} • {activeTicket?.company} • {activeTicket && formatDate(activeTicket.date)}
              </SheetDescription>
            </SheetHeader>
            
            {activeTicket && (
              <div className="mt-6 space-y-4">
                {/* Status and Priority Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <Select
                    value={activeTicket.status}
                    onValueChange={(value) => updateTicketStatus(activeTicket.id, value as TicketStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Ouvert</SelectItem>
                      <SelectItem value="in-progress">En cours</SelectItem>
                      <SelectItem value="resolved">Résolu</SelectItem>
                      <SelectItem value="closed">Fermé</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={activeTicket.priority}
                    onValueChange={(value) => updateTicketPriority(activeTicket.id, value as TicketPriority)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Basse</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                      <SelectItem value="urgent">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Priorité:</span>
                  <Badge className={getPriorityColor(activeTicket.priority)}>
                    {getPriorityText(activeTicket.priority)}
                  </Badge>
                </div>

                {/* Conversation */}
                <div className="space-y-3">
                  <h3 className="font-medium">Conversation</h3>
                  {activeTicket.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg ${message.isCustomer ? 'bg-gray-100' : 'bg-blue-50'}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{message.sender}</span>
                        <span className="text-xs text-gray-500">{formatDate(message.date)}</span>
                      </div>
                      <p className="text-gray-800 whitespace-pre-line text-sm">{message.content}</p>
                    </div>
                  ))}
                </div>

                {/* Reply form */}
                <div className="border-t pt-4 space-y-3">
                  <h3 className="font-medium">Répondre</h3>
                  <Textarea
                    placeholder="Votre réponse..."
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button
                    className="bg-primary w-full"
                    onClick={handleTicketReply}
                    disabled={!replyText.trim()}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Envoyer
                  </Button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </AdminLayout>
  )
}

// Icons missing from Lucide React import
const Phone = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const FormInput = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="12" x="2" y="6" rx="2" />
    <path d="M12 12h.01" />
    <path d="M17 12h.01" />
    <path d="M7 12h.01" />
  </svg>
);

