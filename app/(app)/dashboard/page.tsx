"use client"

import Link from "next/link"
import { useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Workflow, Ticket, Clock } from "lucide-react"
import { api } from "@/convex/_generated/api"
import { StatCardSkeleton, ActivityItemSkeleton } from "@/components/ui/skeletons"

export default function DashboardPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const summary = useQuery(
        api.queries.getDashboardSummary,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )
    const activity = useQuery(
        api.queries.getRecentActivity,
        orgProfile?._id ? { orgId: orgProfile._id, limit: 6 } : "skip"
    )

    const stats = [
        {
            label: "Messages Totaux",
            value: summary ? summary.totalMessages.toLocaleString() : "...",
            icon: MessageSquare,
            change: "Sur les conversations recentes",
        },
        {
            label: "Flux Actifs",
            value: summary ? String(summary.activeFlows) : "...",
            icon: Workflow,
            change: "Actives pour votre organisation",
        },
        {
            label: "Tickets Ouverts",
            value: summary ? String(summary.openTickets) : "...",
            icon: Ticket,
            change: "Tickets necessitant une action",
        },
        {
            label: "Temps de Reponse Moyen",
            value: summary ? `${summary.avgResponseSeconds.toFixed(1)}s` : "...",
            icon: Clock,
            change: "Moyenne inbound -> outbound",
        },
    ]

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Accueil" subtitle="Bienvenue sur votre tableau de bord" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {summary === undefined
                        ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
                        : stats.map((stat) => {
                            const Icon = stat.icon
                            return (
                                <Card key={stat.label} className="transition-shadow duration-200 hover:shadow-md">
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">
                                            {stat.label}
                                        </CardTitle>
                                        <Icon className="w-4 h-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{stat.value}</div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stat.change}
                                        </p>
                                    </CardContent>
                                </Card>
                            )
                        })}
                </div>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle>Activité Récente</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {activity === undefined
                                ? Array.from({ length: 4 }).map((_, i) => <ActivityItemSkeleton key={i} />)
                                : activity.length === 0
                                    ? <p className="text-sm text-muted-foreground">Aucune activite recente.</p>
                                    : activity.map((item: { id: string; title: string; subtitle: string }) => (
                                        <div key={item.id} className="flex items-center gap-4 text-sm group">
                                            <div className="size-2 bg-primary rounded-full transition-transform duration-200 group-hover:scale-125"></div>
                                            <div className="flex-1">
                                                <p className="font-medium">{item.title}</p>
                                                <p className="text-muted-foreground text-xs">{item.subtitle}</p>
                                            </div>
                                        </div>
                                    ))
                            }
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Actions Rapides</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            <Link href="/dashboard/kb/guides" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors duration-150 active:scale-95">
                                Télécharger un Document
                            </Link>
                            <Link href="/dashboard/flows" className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-muted transition-colors duration-150 active:scale-95">
                                Créer un Flux
                            </Link>
                            <Link href="/dashboard/analytics" className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-muted transition-colors duration-150 active:scale-95">
                                Voir les Analytiques
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
