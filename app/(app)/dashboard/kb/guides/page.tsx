import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Clock } from "lucide-react"

const guides = [
    { title: "Bien débuter avec Xoli", category: "Démarrage", readTime: "5 min" },
    { title: "Guide d'Intégration WhatsApp", category: "Intégration", readTime: "10 min" },
    { title: "Créer votre premier flux", category: "Flux", readTime: "8 min" },
    { title: "Comprendre la Base de Connaissances", category: "Gestion KB", readTime: "6 min" },
    { title: "Analytique et Rapports", category: "Analytique", readTime: "7 min" },
    { title: "Bonnes Pratiques de Gestion d'Équipe", category: "Équipe", readTime: "5 min" },
]

export default function GuidesPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Guides" subtitle="Apprenez à utiliser Xoli efficacement" />

            <div className="flex-1 p-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {guides.map((guide, i) => (
                        <Card key={i} className="hover:shadow-lg transition-shadow cursor-pointer">
                            <CardHeader>
                                <div className="flex items-start justify-between mb-2">
                                    <BookOpen className="w-8 h-8 text-primary" />
                                    <span className="text-xs bg-muted px-2 py-1 rounded">
                                        {guide.category}
                                    </span>
                                </div>
                                <CardTitle className="text-lg">{guide.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock className="w-4 h-4" />
                                    <span>{guide.readTime}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
