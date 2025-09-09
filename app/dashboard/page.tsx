"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageCircle, Users, TrendingUp, DollarSign, Clock, CheckCircle } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import Link from "next/link"

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState("7d")
  const { user, isAuthenticated, loading } = useAuth()

  const metrics = [
    {
      title: "Conversations Totales",
      value: "2,847",
      change: "+12.5%",
      icon: MessageCircle,
      color: "text-[#2a5c8c]",
    },
    {
      title: "Contacts Actifs",
      value: "1,234",
      change: "+8.2%",
      icon: Users,
      color: "text-[#2a5c8c]",
    },
    {
      title: "Taux de Réponse",
      value: "94.2%",
      change: "+2.1%",
      icon: TrendingUp,
      color: "text-[#2a5c8c]",
    },
    {
      title: "Coût Mensuel",
      value: "127€",
      change: "-5.3%",
      icon: DollarSign,
      color: "text-[#2a5c8c]",
    },
  ]

  const recentActivity = [
    {
      id: 1,
      type: "message",
      title: "Nouveau message de Jean Dupont",
      time: "il y a 2 minutes",
      status: "unread",
    },
    {
      id: 2,
      type: "automation",
      title: "Flux de bienvenue complété pour Sarah Martin",
      time: "il y a 15 minutes",
      status: "completed",
    },
    {
      id: 3,
      type: "contact",
      title: "Nouveau contact ajouté: Michel Johnson",
      time: "il y a 1 heure",
      status: "new",
    },
    {
      id: 4,
      type: "message",
      title: "Message groupé envoyé à 150 contacts",
      time: "il y a 2 heures",
      status: "completed",
    },
  ]

  // Rediriger si non authentifié
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2a5c8c]"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!isAuthenticated) {
    window.location.href = '/login'
    return null
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Tableau de Bord - {user?.companyName}
            </h1>
            <p className="text-gray-600">
              Bon retour ! Voici ce qui se passe avec votre automatisation WhatsApp.
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Connecté en tant que {user?.email}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant={timeRange === "24h" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("24h")}
              className={timeRange === "24h" ? "bg-[#2a5c8c]" : ""}
            >
              24h
            </Button>
            <Button
              variant={timeRange === "7d" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("7d")}
              className={timeRange === "7d" ? "bg-[#2a5c8c]" : ""}
            >
              7j
            </Button>
            <Button
              variant={timeRange === "30d" ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange("30d")}
              className={timeRange === "30d" ? "bg-[#2a5c8c]" : ""}
            >
              30j
            </Button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric) => {
            const Icon = metric.icon
            return (
              <Card key={metric.title} className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                      <p className="text-sm text-green-600">{metric.change}</p>
                    </div>
                    <div className={`p-3 rounded-lg bg-gray-50 ${metric.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Activité Récente</CardTitle>
              <CardDescription>Dernières mises à jour de votre automatisation WhatsApp</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.status === "unread"
                          ? "bg-red-500"
                          : activity.status === "new"
                            ? "bg-blue-500"
                            : "bg-green-500"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                    {activity.status === "completed" && <CheckCircle className="w-4 h-4 text-green-500" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions Rapides</CardTitle>
              <CardDescription>Tâches courantes et raccourcis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <Link href="/dashboard/broadcast">
                  <Button className="w-full justify-start bg-[#2a5c8c] hover:bg-[#2a5c8c]/90">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Envoyer un Message Groupé
                  </Button>
                </Link>
                <Link href="/dashboard/contacts">
                  <Button variant="outline" className="w-full justify-start text-[#2a5c8c] hover:bg-[#2a5c8c]/10">
                    <Users className="w-4 h-4 mr-2 text-[#2a5c8c]" />
                    Ajouter un Contact
                  </Button>
                </Link>
                <Link href="/dashboard/analytics">
                  <Button variant="outline" className="w-full justify-start text-[#2a5c8c] hover:bg-[#2a5c8c]/10">
                    <TrendingUp className="w-4 h-4 mr-2 text-[#2a5c8c]" />
                    Voir les Analytiques
                  </Button>
                </Link>
                <Link href="/dashboard/message-templates">
                  <Button variant="outline" className="w-full justify-start text-[#2a5c8c] hover:bg-[#2a5c8c]/10">
                    <Clock className="w-4 h-4 mr-2 text-[#2a5c8c]" />
                    Planifier un Message
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>Tendances des Conversations</CardTitle>
            <CardDescription>Volume de messages et temps de réponse au fil du temps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">La visualisation graphique apparaîtra ici</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
