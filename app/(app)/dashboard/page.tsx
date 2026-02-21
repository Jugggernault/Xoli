import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Workflow, Ticket, Clock } from "lucide-react"

const stats = [
    { label: "Messages Totaux", value: "1,234", icon: MessageSquare, change: "+12%" },
    { label: "Flux Actifs", value: "8", icon: Workflow, change: "+2" },
    { label: "Tickets Ouverts", value: "23", icon: Ticket, change: "-5" },
    { label: "Temps de Réponse Moyen", value: "2.4s", icon: Clock, change: "-0.3s" },
]

export default function DashboardPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Accueil" subtitle="Bienvenue sur votre tableau de bord" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon
                        return (
                            <Card key={stat.label}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {stat.label}
                                    </CardTitle>
                                    <Icon className="w-4 h-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stat.value}</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {stat.change} depuis la semaine dernière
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
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="flex items-center gap-4 text-sm">
                                    <div className="size-2 bg-primary rounded-full"></div>
                                    <div className="flex-1">
                                        <p className="font-medium">Nouveau message reçu d'un client</p>
                                        <p className="text-muted-foreground text-xs">il y a {i} heure{i > 1 ? 's' : ''}</p>
                                    </div>
                                </div>
                            ))}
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
                            <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                                Télécharger un Document
                            </button>
                            <button className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-muted">
                                Créer un Flux
                            </button>
                            <button className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-muted">
                                Voir les Analytiques
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
