import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, TrendingUp, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AnalyticsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Analytics" subtitle="Track performance and insights" />

            <div className="flex-1 p-6 space-y-6">
                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
                            <BarChart3 className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">8,542</div>
                            <p className="text-xs text-green-600">+18% from last month</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Bot Accuracy</CardTitle>
                            <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">92.4%</div>
                            <p className="text-xs text-green-600">+2.4% from last month</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                            <Users className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1,234</div>
                            <p className="text-xs text-green-600">+124 this week</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                            <Clock className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1.8s</div>
                            <p className="text-xs text-green-600">-0.4s from last month</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Placeholder */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Message Volume</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Chart placeholder - Message volume over time</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Bot vs Human Escalation</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Chart placeholder - Escalation ratio</p>
                        </CardContent>
                    </Card>
                </div>

                {/* CSAT */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Customer Satisfaction (CSAT)</CardTitle>
                        <Button variant="outline" size="sm">Export Report</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 flex items-center justify-center bg-muted/20 rounded">
                            <p className="text-muted-foreground">Chart placeholder - CSAT scores over time</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
