"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Send, Users, BarChart3, Plus, Edit, Trash2, Clock, CheckCircle, AlertCircle } from "lucide-react"

export default function BroadcastPage() {
  const [selectedContacts, setSelectedContacts] = useState<number[]>([])

  const campaigns = [
    {
      id: 1,
      name: "Promotion Été 2024",
      status: "sent",
      recipients: 1250,
      delivered: 1180,
      opened: 890,
      clicked: 156,
      sentDate: "2024-01-15T10:00:00",
      type: "promotional",
    },
    {
      id: 2,
      name: "Newsletter Janvier",
      status: "scheduled",
      recipients: 2100,
      delivered: 0,
      opened: 0,
      clicked: 0,
      sentDate: "2024-01-25T09:00:00",
      type: "newsletter",
    },
    {
      id: 3,
      name: "Rappel Rendez-vous",
      status: "draft",
      recipients: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      sentDate: null,
      type: "reminder",
    },
  ]

  const contactGroups = [
    { id: 1, name: "Tous les contacts", count: 2847, selected: false },
    { id: 2, name: "Clients VIP", count: 156, selected: false },
    { id: 3, name: "Prospects", count: 892, selected: false },
    { id: 4, name: "Clients inactifs", count: 234, selected: false },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return <Badge className="bg-green-100 text-green-800">Envoyé</Badge>
      case "scheduled":
        return <Badge className="bg-blue-100 text-blue-800">Programmé</Badge>
      case "draft":
        return <Badge className="bg-gray-100 text-gray-800">Brouillon</Badge>
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Échec</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "scheduled":
        return <Clock className="w-4 h-4 text-blue-600" />
      case "draft":
        return <Edit className="w-4 h-4 text-gray-600" />
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Diffusion de Messages</h1>
            <p className="text-gray-600">Créez et gérez vos campagnes de messages groupés</p>
          </div>
          <Button className="bg-[#2a5c8c] flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Nouvelle Campagne</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Campagnes Totales</p>
                  <p className="text-2xl font-bold text-gray-900">{campaigns.length}</p>
                </div>
                <Send className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Messages Envoyés</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {campaigns.reduce((sum, c) => sum + c.delivered, 0).toLocaleString()}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Taux d'Ouverture</p>
                  <p className="text-2xl font-bold text-gray-900">75.4%</p>
                </div>
                <BarChart3 className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Contacts Actifs</p>
                  <p className="text-2xl font-bold text-gray-900">2,847</p>
                </div>
                <Users className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="campaigns" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="campaigns">Campagnes</TabsTrigger>
            <TabsTrigger value="create">Créer une Campagne</TabsTrigger>
          </TabsList>

          <TabsContent value="campaigns" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Historique des Campagnes</CardTitle>
                <CardDescription>Consultez les performances de vos campagnes de diffusion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.map((campaign) => (
                    <div key={campaign.id} className="border rounded-lg p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(campaign.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
                            <p className="text-sm text-gray-600 capitalize">{campaign.type}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(campaign.status)}
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Destinataires</p>
                          <p className="text-lg font-semibold text-gray-900">{campaign.recipients.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Délivrés</p>
                          <p className="text-lg font-semibold text-gray-900">{campaign.delivered.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Ouverts</p>
                          <p className="text-lg font-semibold text-gray-900">{campaign.opened.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Clics</p>
                          <p className="text-lg font-semibold text-gray-900">{campaign.clicked.toLocaleString()}</p>
                        </div>
                      </div>

                      {campaign.sentDate && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm text-gray-500">
                            {campaign.status === "scheduled" ? "Programmé pour le" : "Envoyé le"}:{" "}
                            {new Date(campaign.sentDate).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Campaign Creation Form */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Nouvelle Campagne</CardTitle>
                  <CardDescription>Créez et configurez votre campagne de diffusion</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom de la campagne</label>
                    <Input placeholder="Ex: Promotion Printemps 2024" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type de campagne</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2a5c8c]">
                      <option value="promotional">Promotionnel</option>
                      <option value="newsletter">Newsletter</option>
                      <option value="reminder">Rappel</option>
                      <option value="announcement">Annonce</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <Textarea placeholder="Rédigez votre message ici..." rows={6} className="resize-none" />
                    <p className="text-sm text-gray-500 mt-1">0/1000 caractères</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date d'envoi</label>
                      <Input type="datetime-local" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Fuseau horaire</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2a5c8c]">
                        <option value="Europe/Paris">Europe/Paris (CET)</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <Button variant="outline" className="flex-1">
                      Sauvegarder comme Brouillon
                    </Button>
                    <Button className="flex-1 bg-[#2a5c8c]">Programmer l'Envoi</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Sélection des Contacts</CardTitle>
                  <CardDescription>Choisissez qui recevra votre message</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {contactGroups.map((group) => (
                      <div
                        key={group.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-[#2a5c8c] focus:ring-[#2a5c8c] border-gray-300 rounded"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{group.name}</p>
                            <p className="text-sm text-gray-600">{group.count.toLocaleString()} contacts</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-900">Résumé</span>
                    </div>
                    <p className="text-sm text-blue-800">
                      <span className="font-semibold">0</span> contacts sélectionnés
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Coût estimé: €0.00</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
