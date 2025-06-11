"use client"
import { Card, Title, Text, Tab, TabList, TabGroup, TabPanel, TabPanels, BarChart, AreaChart, DonutChart } from "@tremor/react"
import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Calendar, Download, TrendingUp, Users, MessageCircle, DollarSign, ChevronRight, Home } from "lucide-react"
import Link from "next/link"

const conversationsData = [
  { date: "2024-01", conversations: 2890 },
  { date: "2024-02", conversations: 2756 },
  { date: "2024-03", conversations: 3322 },
  { date: "2024-04", conversations: 3470 },
  { date: "2024-05", conversations: 3479 },
  { date: "2024-06", conversations: 3129 },
]

const hourlyData = [
  { hour: "00:00", messages: 23 },
  { hour: "01:00", messages: 12 },
  { hour: "02:00", messages: 8 },
  { hour: "03:00", messages: 5 },
  { hour: "04:00", messages: 3 },
  { hour: "05:00", messages: 4 },
  { hour: "06:00", messages: 15 },
  { hour: "07:00", messages: 45 },
  { hour: "08:00", messages: 89 },
  { hour: "09:00", messages: 120 },
  { hour: "10:00", messages: 156 },
  { hour: "11:00", messages: 178 },
  { hour: "12:00", messages: 145 },
  { hour: "13:00", messages: 167 },
  { hour: "14:00", messages: 189 },
  { hour: "15:00", messages: 234 },
  { hour: "16:00", messages: 198 },
  { hour: "17:00", messages: 167 },
  { hour: "18:00", messages: 145 },
  { hour: "19:00", messages: 98 },
  { hour: "20:00", messages: 67 },
  { hour: "21:00", messages: 45 },
  { hour: "22:00", messages: 34 },
  { hour: "23:00", messages: 28 },
]

const requestTypes = [
  { name: "Support", value: 45 },
  { name: "Ventes", value: 25 },
  { name: "Livraison", value: 15 },
  { name: "Réservation", value: 10 },
  { name: "Autre", value: 5 },
]

const costData = [
  { month: "Jan", cost: 289 },
  { month: "Fév", cost: 275 },
  { month: "Mar", cost: 332 },
  { month: "Avr", cost: 347 },
  { month: "Mai", cost: 348 },
  { month: "Juin", cost: 313 },
]

export default function AnalyticsPage() {
  const [selectedView, setSelectedView] = useState(0)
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

        <TabGroup>
          <TabList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
            <Tab className="text-xs sm:text-sm py-2 px-3">Vue d'ensemble</Tab>
            <Tab className="text-xs sm:text-sm py-2 px-3">Conversations</Tab>
            <Tab className="text-xs sm:text-sm py-2 px-3">Coûts</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>
              <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <Title className="text-sm sm:text-base">Conversations Totales</Title>
                      <Text className="text-xs sm:text-sm">Ce mois-ci</Text>
                    </div>
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6 text-[#2a5c8c]" />
                    </div>
                  </div>
                  <Text className="mt-2 text-2xl sm:text-3xl font-bold">3,129</Text>
                  <Text className="mt-2 text-xs sm:text-sm text-green-500 flex items-center">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    ↑ 12% vs mois dernier
                  </Text>
                </Card>

                <Card className="bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <Title className="text-sm sm:text-base">Coût Moyen par Conversation</Title>
                      <Text className="text-xs sm:text-sm">Ce mois-ci</Text>
                    </div>
                    <div className="p-2 bg-green-50 rounded-lg">
                      <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                    </div>
                  </div>
                  <Text className="mt-2 text-2xl sm:text-3xl font-bold">$0.10</Text>
                  <Text className="mt-2 text-xs sm:text-sm text-green-500 flex items-center">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    ↓ 5% vs mois dernier
                  </Text>
                </Card>

                <Card className="bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <Title className="text-sm sm:text-base">Taux de Satisfaction</Title>
                      <Text className="text-xs sm:text-sm">Ce mois-ci</Text>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-lg">
                      <Users className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                    </div>
                  </div>
                  <Text className="mt-2 text-2xl sm:text-3xl font-bold">92%</Text>
                  <Text className="mt-2 text-xs sm:text-sm text-green-500 flex items-center">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                    ↑ 3% vs mois dernier
                  </Text>
                </Card>
              </div>

              <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <Card className="bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <Title className="text-sm sm:text-base">Heures d'Activité</Title>
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-[#2a5c8c]" />
                    </div>
                  </div>
                  <AreaChart
                    className="mt-4 h-48 sm:h-72"
                    data={hourlyData}
                    index="hour"
                    categories={["messages"]}
                    colors={["#2a5c8c", "#4f46e5"]}
                    showLegend={false}
                    showGridLines={false}
                    showAnimation={true}
                  />
                </Card>

                <Card className="bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <Title className="text-sm sm:text-base">Types de Demandes</Title>
                    <div className="p-2 bg-purple-50 rounded-lg">
                      <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                    </div>
                  </div>
                  <DonutChart
                    className="mt-4 h-48 sm:h-72"
                    data={requestTypes}
                    category="value"
                    index="name"
                    colors={["#2a5c8c", "#4f46e5", "#7c3aed", "#db2777", "#ea580c", "#16a34a"]}
                    showAnimation={true}
                    showLabel={true}
                    variant="pie"
                  />
                </Card>
              </div>
            </TabPanel>

            <TabPanel>
              <Card className="bg-white shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <Title className="text-sm sm:text-base">Évolution des Conversations</Title>
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-[#2a5c8c]" />
                  </div>
                </div>
                <BarChart
                  className="mt-4 h-48 sm:h-72"
                  data={conversationsData}
                  index="date"
                  categories={["conversations"]}
                  colors={["#2a5c8c", "#4f46e5", "#7c3aed"]}
                  showLegend={false}
                  showGridLines={false}
                  showAnimation={true}
                />
              </Card>
            </TabPanel>

            <TabPanel>
              <Card className="bg-white shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <Title className="text-sm sm:text-base">Coûts Mensuels</Title>
                  <div className="p-2 bg-green-50 rounded-lg">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                </div>
                <AreaChart
                  className="mt-4 h-48 sm:h-72"
                  data={costData}
                  index="month"
                  categories={["cost"]}
                  colors={["#16a34a", "#22c55e", "#4ade80"]}
                  showLegend={false}
                  showGridLines={false}
                  valueFormatter={(value) => `$${value}`}
                  showAnimation={true}
                />
              </Card>
            </TabPanel>
          </TabPanels>
        </TabGroup>
      </div>
    </DashboardLayout>
  )
} 