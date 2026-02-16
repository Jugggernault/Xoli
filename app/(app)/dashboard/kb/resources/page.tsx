import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Video, Link as LinkIcon, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

const resources = [
    { name: "API Documentation", type: "PDF", icon: FileText, size: "1.2 MB" },
    { name: "Onboarding Video", type: "Video", icon: Video, size: "45 MB" },
    { name: "Integration Templates", type: "Link", icon: LinkIcon, size: "-" },
    { name: "WhatsApp Policy Guide", type: "PDF", icon: FileText, size: "850 KB" },
    { name: "Flow Builder Tutorial", type: "Video", icon: Video, size: "32 MB" },
    { name: "Best Practices Checklist", type: "PDF", icon: FileText, size: "420 KB" },
]

export default function ResourcesPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Resources" subtitle="Download helpful resources and templates" />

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
                                            Download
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
