"use client"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageCircle, Smartphone, Webhook, Key, CheckCircle, AlertTriangle, XCircle, Plus } from "lucide-react"

export default function AdminIntegrationsPage() {
  const whatsappAccounts = [
    {
      id: 1,
      companyName: "TechFlow Solutions",
      phoneNumber: "+33123456789",
      businessAccountId: "123456789012345",
      status: "connected",
      lastSync: "2024-01-20T10:30:00",
      messagesThisMonth: 8420,
      webhookStatus: "active",
    },
    {
      id: 2,
      companyName: "RetailMax",
      phoneNumber: "+33987654321",
      businessAccountId: "987654321098765",
      status: "connected",
      lastSync: "2024-01-20T09:15:00",
      messagesThisMonth: 15680,
      webhookStatus: "active",
    },
    {
      id: 3,
      companyName: "HealthCare Plus",
      phoneNumber: "+33555666777",
      businessAccountId: "555666777888999",
      status: "error",
      lastSync: "2024-01-18T14:20:00",
      messagesThisMonth: 1250,
      webhookStatus: "failed",
    },
  ]

  const messageTemplates = [
    {
      id: 1,
      name: "welcome_message",
      company: "TechFlow Solutions",
      status: "approved",
      language: "fr",
      category: "MARKETING",
      lastUpdated: "2024-01-15",
    },
    {
      id: 2,
      name: "order_confirmation",
      company: "RetailMax",
      status: "approved",
      language: "fr",
      category: "TRANSACTIONAL",
      lastUpdated: "2024-01-18",
    },
    {
      id: 3,
      name: "appointment_reminder",
      company: "HealthCare Plus",
      status: "pending",
      language: "fr",
      category: "UTILITY",
      lastUpdated: "2024-01-19",
    },
  ]

  const webhooks = [
    {
      id: 1,
      company: "TechFlow Solutions",
      url: "https://api.techflow.com/webhook/whatsapp",
      status: "active",
      lastDelivery: "2024-01-20T10:30:00",
      successRate: 99.8,
    },
    {
      id: 2,
      company: "RetailMax",
      url: "https://webhook.retailmax.com/whatsapp",
      status: "active",
      lastDelivery: "2024-01-20T09:15:00",
      successRate: 98.5,
    },
    {
      id: 3,
      company: "HealthCare Plus",
      url: "https://api.healthcare-plus.com/whatsapp",
      status: "failed",
      lastDelivery: "2024-01-18T14:20:00",
      successRate: 85.2,
    },
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
      case "active":
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Actif</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>
      case "error":
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Erreur</Badge>
      case "disconnected":
        return <Badge className="bg-gray-100 text-gray-800">Déconnecté</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected":
      case "active":
      case "approved":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "pending":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "error":
      case "failed":
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Intégrations WhatsApp</h1>
          <p className="text-gray-600">Gérez les connexions API et les configurations WhatsApp</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Comptes Connectés</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {whatsappAccounts.filter((acc) => acc.status === "connected").length}
                  </p>
                </div>
                <MessageCircle className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Messages ce Mois</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {whatsappAccounts.reduce((sum, acc) => sum + acc.messagesThisMonth, 0).toLocaleString()}
                  </p>
                </div>
                <Smartphone className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Webhooks Actifs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {webhooks.filter((w) => w.status === "active").length}
                  </p>
                </div>
                <Webhook className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Templates Approuvés</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {messageTemplates.filter((t) => t.status === "approved").length}
                  </p>
                </div>
                <Key className="h-8 w-8 text-[#2a5c8c]" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="accounts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="accounts">Comptes WhatsApp</TabsTrigger>
            <TabsTrigger value="templates">Templates de Messages</TabsTrigger>
            <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          </TabsList>

          <TabsContent value="accounts" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Comptes WhatsApp Business</CardTitle>
                    <CardDescription>Gérez les connexions API WhatsApp de vos clients</CardDescription>
                  </div>
                  <Button className="bg-[#2a5c8c]">
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un Compte
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {whatsappAccounts.map((account) => (
                    <div key={account.id} className="border rounded-lg p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(account.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{account.companyName}</h3>
                            <p className="text-sm text-gray-600">{account.phoneNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(account.status)}
                          {getStatusBadge(account.webhookStatus)}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Business Account ID</p>
                          <p className="text-sm text-gray-600 font-mono">{account.businessAccountId}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Messages ce mois</p>
                          <p className="text-sm text-gray-600">{account.messagesThisMonth.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Dernière synchronisation</p>
                          <p className="text-sm text-gray-600">{new Date(account.lastSync).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Templates de Messages</CardTitle>
                    <CardDescription>Gérez les templates approuvés par WhatsApp</CardDescription>
                  </div>
                  <Button className="bg-[#2a5c8c]">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouveau Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messageTemplates.map((template) => (
                    <div key={template.id} className="border rounded-lg p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(template.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{template.name}</h3>
                            <p className="text-sm text-gray-600">{template.company}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(template.status)}
                          <Badge variant="outline">{template.category}</Badge>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Langue</p>
                          <p className="text-sm text-gray-600">{template.language.toUpperCase()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Catégorie</p>
                          <p className="text-sm text-gray-600">{template.category}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Dernière mise à jour</p>
                          <p className="text-sm text-gray-600">{new Date(template.lastUpdated).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="webhooks" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Configuration des Webhooks</CardTitle>
                    <CardDescription>Surveillez les endpoints de réception des messages</CardDescription>
                  </div>
                  <Button className="bg-[#2a5c8c]">
                    <Plus className="w-4 h-4 mr-2" />
                    Configurer Webhook
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {webhooks.map((webhook) => (
                    <div key={webhook.id} className="border rounded-lg p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(webhook.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{webhook.company}</h3>
                            <p className="text-sm text-gray-600 font-mono">{webhook.url}</p>
                          </div>
                        </div>
                        {getStatusBadge(webhook.status)}
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Taux de succès</p>
                          <p className="text-sm text-gray-600">{webhook.successRate}%</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Dernière livraison</p>
                          <p className="text-sm text-gray-600">{new Date(webhook.lastDelivery).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Statut</p>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(webhook.status)}
                            <span className="text-sm text-gray-600 capitalize">{webhook.status}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
