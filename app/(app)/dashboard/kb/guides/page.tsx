import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Clock } from "lucide-react"

const guides = [
    { title: "Getting Started with Xoli", category: "Onboarding", readTime: "5 min" },
    { title: "WhatsApp Integration Guide", category: "Integration", readTime: "10 min" },
    { title: "Building Your First Flow", category: "Flows", readTime: "8 min" },
    { title: "Understanding Knowledge Base", category: "KB Management", readTime: "6 min" },
    { title: "Analytics and Reporting", category: "Analytics", readTime: "7 min" },
    { title: "Team Management Best Practices", category: "Team", readTime: "5 min" },
]

export default function GuidesPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Guides" subtitle="Learn how to use Xoli effectively" />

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
