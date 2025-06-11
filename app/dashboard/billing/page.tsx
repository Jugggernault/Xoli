"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, Download, DollarSign, TrendingUp, AlertCircle, CheckCircle, History, ArrowUpRight } from "lucide-react"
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function BillingPage() {
  const [currentPlan] = useState("Professional")

  const billingHistory = [
    {
      id: 1,
      date: "2024-01-15",
      amount: 299,
      status: "paid",
      description: "Plan Professional - Janvier 2024",
      invoice: "INV-2024-001",
    },
    {
      id: 2,
      date: "2023-12-15",
      amount: 299,
      status: "paid",
      description: "Plan Professional - Décembre 2023",
      invoice: "INV-2023-012",
    },
    {
      id: 3,
      date: "2023-11-15",
      amount: 299,
      status: "paid",
      description: "Plan Professional - Novembre 2023",
      invoice: "INV-2023-011",
    },
  ]

  const usage = {
    messages: { current: 8420, limit: 10000 },
    whatsappNumbers: { current: 2, limit: 3 },
    teamMembers: { current: 5, limit: 10 },
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Payé</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Échec</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getUsagePercentage = (current: number, limit: number) => {
    return Math.round((current / limit) * 100)
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return "bg-red-500"
    if (percentage >= 75) return "bg-yellow-500"
    return "bg-green-500"
  }

  const currentPlanDetails = {
    name: "Professionnel",
    price: "$79",
    period: "/mois",
    features: [
      "Jusqu'à 10 000 messages/mois",
      "3 numéros WhatsApp",
      "Constructeur de chatbot avancé",
      "Support prioritaire",
      "Analyses avancées",
      "Intégrations personnalisées",
      "Collaboration en équipe",
      "Tests A/B",
    ],
    nextBillingDate: "2024-04-15",
    status: "Actif",
  }

  const paymentHistory = [
    {
      id: 1,
      date: "2024-03-15",
      amount: "$79.00",
      status: "Payé",
      invoice: "INV-2024-03-001",
    },
    {
      id: 2,
      date: "2024-02-15",
      amount: "$79.00",
      status: "Payé",
      invoice: "INV-2024-02-001",
    },
    {
      id: 3,
      date: "2024-01-15",
      amount: "$79.00",
      status: "Payé",
      invoice: "INV-2024-01-001",
    },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Plans & Facturation</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez votre abonnement et consultez votre historique de facturation</p>
          </div>
          <Button className="bg-[#2a5c8c]" size="sm">Mettre à Niveau</Button>
        </div>

        {/* Current Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
              <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Plan Actuel</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{currentPlanDetails.name}</h3>
                    <p className="text-sm sm:text-base text-gray-600">Plan mensuel actif</p>
                  </div>
                  <Badge
                    color="green"
                    className="flex items-center space-x-1 w-fit"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>{currentPlanDetails.status}</span>
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base text-gray-600">Prix mensuel</span>
                    <span className="font-semibold text-sm sm:text-base">{currentPlanDetails.price}{currentPlanDetails.period}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base text-gray-600">Prochaine facturation</span>
                    <span className="font-semibold text-sm sm:text-base">{new Date(currentPlanDetails.nextBillingDate).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base text-gray-600">Méthode de paiement</span>
                    <span className="font-semibold text-sm sm:text-base">•••• •••• •••• 4242</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col space-y-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="sm">
                      <ArrowUpRight className="h-4 w-4 mr-2" />
                      <span>Changer de Plan</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Changer de Plan</DialogTitle>
                      <DialogDescription>
                        Sélectionnez un nouveau plan pour votre abonnement.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      {/* Add plan selection options here */}
                    </div>
                  </DialogContent>
                </Dialog>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full">
                      <CreditCard className="h-4 w-4 mr-2" />
                      <span>Mettre à jour le Paiement</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Mettre à jour les Informations de Paiement</DialogTitle>
                      <DialogDescription>
                        Mettez à jour vos informations de paiement pour continuer à utiliser nos services.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="cardNumber">Numéro de Carte</Label>
                        <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="expiry">Date d'Expiration</Label>
                          <Input id="expiry" placeholder="MM/AA" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="cvc">CVC</Label>
                          <Input id="cvc" placeholder="123" />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline">Annuler</Button>
                      <Button>Sauvegarder</Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" className="w-full text-red-600 hover:text-red-700">
                  Annuler l'Abonnement
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="usage" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="usage">Utilisation</TabsTrigger>
            <TabsTrigger value="history">Historique</TabsTrigger>
            <TabsTrigger value="payment">Paiement</TabsTrigger>
          </TabsList>

          <TabsContent value="usage" className="space-y-6">
            {/* Usage Stats */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Messages ce Mois</p>
                      <p className="text-2xl font-bold text-gray-900">{usage.messages.current.toLocaleString()}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-[#2a5c8c]" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Limite: {usage.messages.limit.toLocaleString()}</span>
                      <span>{getUsagePercentage(usage.messages.current, usage.messages.limit)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.messages.current, usage.messages.limit))}`}
                        style={{ width: `${getUsagePercentage(usage.messages.current, usage.messages.limit)}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Numéros WhatsApp</p>
                      <p className="text-2xl font-bold text-gray-900">{usage.whatsappNumbers.current}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Limite: {usage.whatsappNumbers.limit}</span>
                      <span>{getUsagePercentage(usage.whatsappNumbers.current, usage.whatsappNumbers.limit)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.whatsappNumbers.current, usage.whatsappNumbers.limit))}`}
                        style={{
                          width: `${getUsagePercentage(usage.whatsappNumbers.current, usage.whatsappNumbers.limit)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Membres de l'Équipe</p>
                      <p className="text-2xl font-bold text-gray-900">{usage.teamMembers.current}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Limite: {usage.teamMembers.limit}</span>
                      <span>{getUsagePercentage(usage.teamMembers.current, usage.teamMembers.limit)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.teamMembers.current, usage.teamMembers.limit))}`}
                        style={{ width: `${getUsagePercentage(usage.teamMembers.current, usage.teamMembers.limit)}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Usage Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <span>Alertes d'Utilisation</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-gray-900">Limite de messages bientôt atteinte</p>
                      <p className="text-sm text-gray-600">Vous avez utilisé 84% de votre quota mensuel de messages</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Historique de Facturation</CardTitle>
                    <CardDescription>Consultez et téléchargez vos factures</CardDescription>
                  </div>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Télécharger Tout
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {billingHistory.map((bill) => (
                    <div
                      key={bill.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-[#2a5c8c] rounded-lg flex items-center justify-center">
                          <DollarSign className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{bill.description}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(bill.date).toLocaleDateString()} • {bill.invoice}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {getStatusBadge(bill.status)}
                        <span className="font-semibold text-gray-900">€{bill.amount}</span>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Méthodes de Paiement</CardTitle>
                <CardDescription>Gérez vos cartes de crédit et méthodes de paiement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">•••• •••• •••• 4242</p>
                        <p className="text-sm text-gray-600">Expire 12/2025</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-green-100 text-green-800">Principal</Badge>
                      <Button variant="ghost" size="sm">
                        Modifier
                      </Button>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    Ajouter une Méthode de Paiement
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
