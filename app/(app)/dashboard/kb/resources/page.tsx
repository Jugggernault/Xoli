import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Video, Link as LinkIcon, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

const resources = [
    { name: "Documentation API", type: "PDF", icon: FileText, size: "1.2 MB" },
    { name: "Vidéo d'Intégration", type: "Vidéo", icon: Video, size: "45 MB" },
    { name: "Modèles d'Intégration", type: "Lien", icon: LinkIcon, size: "-" },
    { name: "Guide Politique WhatsApp", type: "PDF", icon: FileText, size: "850 KB" },
    { name: "Tutoriel Créateur de Flux", type: "Vidéo", icon: Video, size: "32 MB" },
    { name: "Checklist Bonnes Pratiques", type: "PDF", icon: FileText, size: "420 KB" },
]

export default function ResourcesPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Ressources" subtitle="Téléchargez des ressources et modèles utiles" />

            <div className="flex-1 p-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="space-y-3">
                            {resources.map((resource, i) => {
                                const Icon = resource.icon
                                return (
                                    <div key={i} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <Icon className="w-6 h-6 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-medium">{resource.name}</h4>
                                            <p className="text-sm text-muted-foreground">
                                                {resource.type} • {resource.size}
                                            </p>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            <Download className="w-4 h-4 mr-2" />
                                            Télécharger
                                        </Button>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
