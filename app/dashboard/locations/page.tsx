"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Plus, Edit, Trash2, Phone, Clock, Users } from "lucide-react"

export default function LocationsPage() {
  const [locations, setLocations] = useState([
    {
      id: 1,
      name: "Siège Social Paris",
      type: "Siège",
      address: "123 Avenue des Champs-Élysées, 75008 Paris",
      phone: "+33 1 23 45 67 89",
      email: "paris@techflow.com",
      manager: "Sophie Martin",
      employees: 45,
      hours: "9h00 - 18h00",
      status: "active",
    },
    {
      id: 2,
      name: "Bureau Lyon",
      type: "Bureau",
      address: "456 Rue de la République, 69002 Lyon",
      phone: "+33 4 78 90 12 34",
      email: "lyon@techflow.com",
      manager: "Pierre Dubois",
      employees: 12,
      hours: "8h30 - 17h30",
      status: "active",
    },
    {
      id: 3,
      name: "Entrepôt Marseille",
      type: "Entrepôt",
      address: "789 Zone Industrielle, 13015 Marseille",
      phone: "+33 4 91 23 45 67",
      email: "marseille@techflow.com",
      manager: "Marie Rousseau",
      employees: 8,
      hours: "7h00 - 16h00",
      status: "maintenance",
    },
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "maintenance":
        return "bg-yellow-100 text-yellow-800"
      case "closed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Actif"
      case "maintenance":
        return "Maintenance"
      case "closed":
        return "Fermé"
      default:
        return "Inconnu"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Siège":
        return "bg-blue-100 text-blue-800"
      case "Bureau":
        return "bg-purple-100 text-purple-800"
      case "Entrepôt":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Emplacements</h1>
            <p className="text-gray-600">Gérez tous vos bureaux, entrepôts et points de vente</p>
          </div>
          <Button className="bg-[#2a5c8c] flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Ajouter un Emplacement</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Emplacements</p>
                  <p className="text-2xl font-bold text-gray-900">{locations.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Emplacements Actifs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {locations.filter((l) => l.status === "active").length}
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
                  <p className="text-sm font-medium text-gray-600">Total Employés</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {locations.reduce((sum, l) => sum + l.employees, 0)}
                  </p>
                </div>
                <Users className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">En Maintenance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {locations.filter((l) => l.status === "maintenance").length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Locations List */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des Emplacements</CardTitle>
            <CardDescription>Gérez et modifiez vos différents emplacements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {locations.map((location) => (
                <div key={location.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">{location.name}</h3>
                      <Badge className={getTypeColor(location.type)}>{location.type}</Badge>
                      <Badge className={getStatusColor(location.status)}>{getStatusText(location.status)}</Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Adresse</p>
                        <p className="text-sm text-gray-600">{location.address}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2">
                      <Phone className="w-4 h-4 text-gray-400 mt-1" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Contact</p>
                        <p className="text-sm text-gray-600">{location.phone}</p>
                        <p className="text-sm text-gray-600">{location.email}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2">
                      <Users className="w-4 h-4 text-gray-400 mt-1" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Responsable</p>
                        <p className="text-sm text-gray-600">{location.manager}</p>
                        <p className="text-sm text-gray-500">{location.employees} employés</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2">
                      <Clock className="w-4 h-4 text-gray-400 mt-1" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Horaires</p>
                        <p className="text-sm text-gray-600">{location.hours}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
