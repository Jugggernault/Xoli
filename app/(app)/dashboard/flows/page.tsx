import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Workflow, Play, Pause } from "lucide-react"

const flows = [
    { name: "Intégration Client", status: "Actif", triggers: 12, completions: 8 },
    { name: "Formulaire Produit", status: "Actif", triggers: 34, completions: 28 },
    { name: "Prise de RDV", status: "Brouillon", triggers: 0, completions: 0 },
    { name: "Création Ticket Support", status: "Actif", triggers: 15, completions: 14 },
]

export default function FlowsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Flux" subtitle="Gérez vos formulaires conversationnels et workflows" />

            <div className="flex-1 p-6 space-y-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center">
                    <p className="text-muted-foreground">
                        Créez des formulaires interactifs pour collecter des informations via WhatsApp
                    </p>
                    <Button>
                        <Workflow className="w-4 h-4 mr-2" />
                        Créer un Flux
                    </Button>
                </div>

                {/* Flows List */}
                <div className="grid gap-4 md:grid-cols-2">
                    {flows.map((flow, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-base">{flow.name}</CardTitle>
                                <span className={`text-xs px-2 py-1 rounded ${flow.status === 'Actif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {flow.status}
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Déclencheurs</p>
                                        <p className="text-2xl font-bold">{flow.triggers}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Complétions</p>
                                        <p className="text-2xl font-bold">{flow.completions}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="flex-1">
                                        Éditer
                                    </Button>
                                    <Button variant="outline" size="sm" className="flex-1">
                                        Aperçu
                                    </Button>
                                    <Button variant="outline" size="icon-sm">
                                        {flow.status === 'Actif' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
