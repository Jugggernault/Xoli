import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AnalyticsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Analytique" subtitle="Suivez les performances et les tendances" />

            <div className="flex-1 p-6 space-y-6">
                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Messages Totaux</CardTitle>
                            <BarChart3 className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">8,542</div>
                            <p className="text-xs text-green-600">+18% depuis le mois dernier</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Précision du Bot</CardTitle>
                            <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">92.4%</div>
                            <p className="text-xs text-green-600">+2.4% depuis le mois dernier</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Utilisateurs Actifs</CardTitle>
                            <Users className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1,234</div>
                            <p className="text-xs text-green-600">+124 cette semaine</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Temps de Réponse Moyen</CardTitle>
                            <Clock className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1.8s</div>
                            <p className="text-xs text-green-600">-0.4s depuis le mois dernier</p>
                        </CardContent>
                    </Card>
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
