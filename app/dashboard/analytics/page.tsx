"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Download, 
  TrendingUp, 
  Users, 
  MessageCircle, 
  DollarSign, 
  ChevronRight, 
  Home 
} from "lucide-react"
import Link from "next/link"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

const conversationsData = [
  { date: "Jan 2024", conversations: 2890 },
  { date: "Fév 2024", conversations: 2756 },
  { date: "Mar 2024", conversations: 3322 },
  { date: "Avr 2024", conversations: 3470 },
  { date: "Mai 2024", conversations: 3479 },
  { date: "Juin 2024", conversations: 3129 },
]

const hourlyData = [
  { hour: "00h", messages: 23 },
  { hour: "02h", messages: 12 },
  { hour: "04h", messages: 8 },
  { hour: "06h", messages: 15 },
  { hour: "08h", messages: 89 },
  { hour: "10h", messages: 156 },
  { hour: "12h", messages: 145 },
  { hour: "14h", messages: 189 },
  { hour: "16h", messages: 198 },
  { hour: "18h", messages: 145 },
  { hour: "20h", messages: 67 },
  { hour: "22h", messages: 34 },
]

const requestTypes = [
  { name: "Support", value: 45, color: "#2a5c8c" },
  { name: "Ventes", value: 25, color: "#4f46e5" },
  { name: "Livraison", value: 15, color: "#7c3aed" },
  { name: "Réservation", value: 10, color: "#db2777" },
  { name: "Autre", value: 5, color: "#ea580c" },
]

const costData = [
  { month: "Jan", cost: 289 },
  { month: "Fév", cost: 275 },
  { month: "Mar", cost: 332 },
  { month: "Avr", cost: 347 },
  { month: "Mai", cost: 348 },
  { month: "Juin", cost: 313 },
]

// Couleurs personnalisées
const COLORS = ["#2a5c8c", "#4f46e5", "#7c3aed", "#db2777", "#ea580c"]

export default function AnalyticsPage() {
  const [selectedView, setSelectedView] = useState("overview")
  const [timeRange, setTimeRange] = useState("7d")

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/dashboard" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">Analytiques</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Analytiques</h1>
            <p className="text-sm sm:text-base text-gray-600">Analysez les performances de votre chatbot WhatsApp</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
            <Button variant="outline" size="sm" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Exporter</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {[
              { id: "overview", label: "Vue d'ensemble" },
              { id: "conversations", label: "Conversations" },
              { id: "costs", label: "Coûts" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedView(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedView === tab.id
                    ? "border-[#2a5c8c] text-[#2a5c8c]"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        {selectedView === "overview" && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversations Totales</CardTitle>
                  <MessageCircle className="h-4 w-4 text-[#2a5c8c]" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">3,129</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↑ 12% vs mois dernier
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Coût Moyen par Conversation</CardTitle>
                  <DollarSign className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$0.10</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↓ 5% vs mois dernier
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taux de Satisfaction</CardTitle>
                  <Users className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">92%</div>
                  <p className="text-xs text-green-600 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    ↑ 3% vs mois dernier
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-[#2a5c8c]" />
                    Heures d'Activité
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="messages" 
                        stroke="#2a5c8c" 
                        fill="#2a5c8c" 
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-purple-600" />
                    Types de Demandes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={requestTypes}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {requestTypes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {selectedView === "conversations" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#2a5c8c]" />
                Évolution des Conversations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={conversationsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="conversations" fill="#2a5c8c" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {selectedView === "costs" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                Coûts Mensuels
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={costData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, "Coût"]} />
                  <Area 
                    type="monotone" 
                    dataKey="cost" 
                    stroke="#16a34a" 
                    fill="#16a34a" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
} 