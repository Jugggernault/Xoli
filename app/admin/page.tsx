"use client"

import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Building2,
  Users,
  MessageCircle,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react"

export default function AdminDashboardPage() {
  const metrics = [
    {
      title: "Entreprises Clientes",
      value: "247",
      change: "+12",
      changeText: "ce mois",
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Messages Totaux",
      value: "1.2M",
      change: "+18%",
      changeText: "vs mois dernier",
      icon: MessageCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Revenus Mensuels",
      value: "€89,420",
      change: "+23%",
      changeText: "vs mois dernier",
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Utilisateurs Actifs",
      value: "1,847",
      change: "+8%",
      changeText: "cette semaine",
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  const recentCompanies = [
    {
      name: "TechFlow Solutions",
      plan: "Professional",
      status: "active",
      joinDate: "2024-01-15",
      revenue: "€299",
    },
    {
      name: "RetailMax",
      plan: "Enterprise",
      status: "active",
      joinDate: "2024-01-14",
      revenue: "€599",
    },
    {
      name: "HealthCare Plus",
      plan: "Starter",
      status: "trial",
      joinDate: "2024-01-13",
      revenue: "€0",
    },
    {
      name: "EduTech Academy",
      plan: "Professional",
      status: "active",
      joinDate: "2024-01-12",
      revenue: "€299",
    },
  ]

  const alerts = [
    {
      type: "warning",
      title: "Quota API dépassé",
      description: "TechFlow Solutions a dépassé 90% de son quota mensuel",
      time: "Il y a 2h",
    },
    {
      type: "error",
      title: "Intégration échouée",
      description: "Échec de connexion WhatsApp pour RetailMax",
      time: "Il y a 4h",
    },
    {
      type: "info",
      title: "Nouveau plan activé",
      description: "HealthCare Plus est passé au plan Professional",
      time: "Il y a 6h",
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
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      case "info":
        return <CheckCircle className="w-4 h-4 text-blue-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Administrateur</h1>
          <p className="text-gray-600">Vue d'ensemble de la plateforme XOLI</p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{metric.title}</CardTitle>
                  <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                    <Icon className={`h-4 w-4 ${metric.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                  <p className="text-xs text-gray-500">
                    <span className="text-green-600 font-medium">{metric.change}</span> {metric.changeText}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Companies */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Entreprises Récentes</CardTitle>
              <CardDescription>Dernières entreprises inscrites sur la plateforme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCompanies.map((company, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {company.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{company.name}</p>
                        <p className="text-sm text-gray-500">Plan {company.plan}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(company.status)}
                      <span className="text-sm font-medium text-gray-900">{company.revenue}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Alertes Système</CardTitle>
              <CardDescription>Notifications importantes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                      <p className="text-xs text-gray-600">{alert.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{alert.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Performances de la Plateforme</span>
            </CardTitle>
            <CardDescription>Évolution des métriques clés au fil du temps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Graphiques de performance - À implémenter</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
