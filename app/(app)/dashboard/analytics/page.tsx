"use client"

import { useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { api } from "@/convex/_generated/api"
import { StatCardSkeleton } from "@/components/ui/skeletons"

export default function AnalyticsPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const stats = useQuery(
        api.queries.getAnalyticsStats,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Analytique" subtitle="Suivez les performances et les tendances" />

            <div className="flex-1 p-6 space-y-6">
                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-4">
                    {stats === undefined
                        ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
                        : (
                        <>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Messages Totaux</CardTitle>
                                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.totalConversations ?? 0}</div>
                                <p className="text-xs text-muted-foreground">Conversations gerees</p>
                            </CardContent>
                        </Card>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Précision du Bot</CardTitle>
                                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{100 - (stats?.escalationRate ?? 0)}%</div>
                                <p className="text-xs text-muted-foreground">Resolution sans escalade humaine</p>
                            </CardContent>
                        </Card>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Utilisateurs Actifs</CardTitle>
                                <Users className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.totalContacts ?? 0}</div>
                                <p className="text-xs text-muted-foreground">Contacts actifs</p>
                            </CardContent>
                        </Card>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Temps de Réponse Moyen</CardTitle>
                                <Clock className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.openTickets ?? 0}</div>
                                <p className="text-xs text-muted-foreground">Tickets ouverts actuellement</p>
                            </CardContent>
                        </Card>
                        </>
                    )}
                </div>

                {/* Charts Placeholder */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Volume de Messages</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Espace graphique - Volume au fil du temps</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Escalade Bot vs Humain</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Espace graphique - Ratio d'escalade</p>
                        </CardContent>
                    </Card>
                </div>

                {/* CSAT */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Satisfaction Client (CSAT)</CardTitle>
                        <Button variant="outline" size="sm">Exporter le Rapport</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Espace graphique - Scores CSAT au fil du temps</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
