import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Upload, Search, MoreVertical } from "lucide-react"
import { Input } from "@/components/ui/input"

const documents = [
    { name: "Product Catalog.pdf", status: "Prêt", size: "2.4 MB", uploaded: "il y a 2 jours" },
    { name: "FAQ Document.docx", status: "Indexation", size: "850 KB", uploaded: "il y a 1 heure" },
    { name: "Policy Terms.pdf", status: "Prêt", size: "1.2 MB", uploaded: "il y a 1 semaine" },
    { name: "Support Guide.pdf", status: "Échec", size: "3.1 MB", uploaded: "il y a 3 jours" },
]

export default function DocumentsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Documents" subtitle="Gérez vos documents de base de connaissances" />

            <div className="flex-1 p-6 space-y-6">
                {/* Upload Area */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer">
                            <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="font-semibold mb-2">Glissez et déposez des fichiers ici</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                ou cliquez pour parcourir (PDF, DOCX, TXT, CSV, images)
                            </p>
                            <Button>Choisir les Fichiers</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Documents List */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Documents Téléchargés</CardTitle>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input placeholder="Rechercher..." className="pl-9 w-64" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {documents.map((doc, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50">
                                    <FileText className="w-8 h-8 text-primary" />
                                    <div className="flex-1">
                                        <h4 className="font-medium">{doc.name}</h4>
                                        <p className="text-sm text-muted-foreground">
                                            {doc.size} • Ajouté {doc.uploaded}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 text-xs font-medium rounded ${doc.status === 'Prêt' ? 'bg-green-100 text-green-700' :
                                                doc.status === 'Indexation' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {doc.status}
                                        </span>
                                        <Button variant="ghost" size="icon">
                                            <MoreVertical className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
