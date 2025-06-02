"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Building2,
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  MessageCircle,
  Users,
  Calendar,
} from "lucide-react"

export default function AdminCompaniesPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const companies = [
    {
      id: 1,
      name: "TechFlow Solutions",
      email: "admin@techflow.com",
      plan: "Professional",
      status: "active",
      whatsappNumbers: 3,
      employees: 45,
      monthlyMessages: 8420,
      joinDate: "2024-01-15",
      lastActivity: "2024-01-20",
      revenue: 299,
    },
    {
      id: 2,
      name: "RetailMax",
      email: "contact@retailmax.com",
      plan: "Enterprise",
      status: "active",
      whatsappNumbers: 5,
      employees: 120,
      monthlyMessages: 15680,
      joinDate: "2024-01-10",
      lastActivity: "2024-01-20",
      revenue: 599,
    },
    {
      id: 3,
      name: "HealthCare Plus",
      email: "info@healthcare-plus.com",
      plan: "Starter",
      status: "trial",
      whatsappNumbers: 1,
      employees: 25,
      monthlyMessages: 1250,
      joinDate: "2024-01-18",
      lastActivity: "2024-01-19",
      revenue: 0,
    },
    {
      id: 4,
      name: "EduTech Academy",
      email: "admin@edutech.com",
      plan: "Professional",
      status: "suspended",
      whatsappNumbers: 2,
      employees: 30,
      monthlyMessages: 0,
      joinDate: "2023-12-05",
      lastActivity: "2024-01-10",
      revenue: 299,
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Actif</Badge>
      case "trial":
        return <Badge className="bg-blue-100 text-blue-800">Essai</Badge>
      case "suspended":
        return <Badge className="bg-red-100 text-red-800">Suspendu</Badge>
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-800">Inactif</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "Starter":
        return (
          <Badge variant="outline" className="border-blue-200 text-blue-700">
            Starter
          </Badge>
        )
      case "Professional":
        return (
          <Badge variant="outline" className="border-purple-200 text-purple-700">
            Professional
          </Badge>
        )
      case "Enterprise":
        return (
          <Badge variant="outline" className="border-orange-200 text-orange-700">
            Enterprise
          </Badge>
        )
      default:
        return <Badge variant="outline">{plan}</Badge>
    }
  }

  const filteredCompanies = companies.filter(
    (company) =>
      company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Entreprises</h1>
            <p className="text-gray-600">Administrez tous les comptes entreprises de la plateforme</p>
          </div>
          <Button className="bg-[#2a5c8c] flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Ajouter une Entreprise</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Entreprises</p>
                  <p className="text-2xl font-bold text-gray-900">{companies.length}</p>
                </div>
                <Building2 className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Entreprises Actives</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {companies.filter((c) => c.status === "active").length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">En Essai</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {companies.filter((c) => c.status === "trial").length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Revenus Mensuels</p>
                  <p className="text-2xl font-bold text-gray-900">
                    €{companies.reduce((sum, c) => sum + c.revenue, 0).toLocaleString()}
                  </p>
                </div>
                <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-bold text-sm">€</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Liste des Entreprises</CardTitle>
                <CardDescription>Gérez et surveillez toutes les entreprises clientes</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Rechercher une entreprise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredCompanies.map((company) => (
                <div key={company.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">
                          {company.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{company.name}</h3>
                        <p className="text-sm text-gray-600">{company.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(company.status)}
                      {getPlanBadge(company.plan)}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="w-4 h-4 mr-2" />
                            Voir les détails
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">WhatsApp</p>
                        <p className="text-sm text-gray-600">{company.whatsappNumbers} numéros</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Employés</p>
                        <p className="text-sm text-gray-600">{company.employees}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Inscription</p>
                        <p className="text-sm text-gray-600">{new Date(company.joinDate).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Messages/mois</p>
                        <p className="text-sm text-gray-600">{company.monthlyMessages.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      Dernière activité: {new Date(company.lastActivity).toLocaleDateString()}
                    </div>
                    <div className="text-lg font-semibold text-gray-900">€{company.revenue}/mois</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
