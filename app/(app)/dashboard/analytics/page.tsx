"use client"

import { useState } from "react"
import { useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    ArrowUpRight, ArrowDownRight, UserCheck, Ticket
} from "lucide-react"
import { TrendingUpIcon } from "@/components/ui/trending-up"
import { UsersIcon } from "@/components/ui/users"
import { ClockIcon } from "@/components/ui/clock"
import { MessageSquareIcon } from "@/components/ui/message-square"
import { BotIcon } from "@/components/ui/bot"
import { api } from "@/convex/_generated/api"
import { StatCardSkeleton } from "@/components/ui/skeletons"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    ChartLegend,
    ChartLegendContent,
    type ChartConfig,
} from "@/components/ui/chart"
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from "recharts"

// ── Chart Configs ─────────────────────────────────────────────────────────────

const messageVolumeConfig = {
    inbound: { label: "Entrants", color: "var(--chart-1)" },
    outbound: { label: "Sortants", color: "var(--chart-2)" },
} satisfies ChartConfig

const botVsHumanConfig = {
    botHandled: { label: "Bot", color: "var(--chart-1)" },
    humanHandled: { label: "Humain", color: "var(--chart-4)" },
} satisfies ChartConfig

const ticketConfig = {
    opened: { label: "Ouverts", color: "var(--chart-3)" },
    resolved: { label: "Résolus", color: "var(--chart-1)" },
} satisfies ChartConfig

const contactGrowthConfig = {
    cumulative: { label: "Total contacts", color: "var(--chart-1)" },
    newContacts: { label: "Nouveaux", color: "var(--chart-3)" },
} satisfies ChartConfig

const responseTimeConfig = {
    avgSeconds: { label: "Temps moyen (s)", color: "var(--chart-2)" },
} satisfies ChartConfig

const PIE_COLORS = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
]

const conversationPieConfig = {
    bot: { label: "Bot", color: "var(--chart-1)" },
    open: { label: "Ouvertes", color: "var(--chart-2)" },
    human: { label: "Humain", color: "var(--chart-3)" },
    resolved: { label: "Résolues", color: "var(--chart-4)" },
} satisfies ChartConfig

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDateShort(label: unknown) {
    const d = new Date(String(label))
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
}

function computeTrend(data: Record<string, unknown>[], key: string): { value: number; up: boolean } {
    if (data.length < 14) return { value: 0, up: true }
    const mid = Math.floor(data.length / 2)
    const firstHalf = data.slice(0, mid).reduce((s, d) => s + (Number(d[key]) || 0), 0)
    const secondHalf = data.slice(mid).reduce((s, d) => s + (Number(d[key]) || 0), 0)
    if (firstHalf === 0) return { value: 0, up: true }
    const pct = Math.round(((secondHalf - firstHalf) / firstHalf) * 100)
    return { value: Math.abs(pct), up: pct >= 0 }
}

export default function AnalyticsPage() {
    const [period, setPeriod] = useState("30")

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const orgId = orgProfile?._id

    const stats = useQuery(
        api.queries.getAnalyticsStats,
        orgId ? { orgId } : "skip"
    )
    const chartData = useQuery(
        api.queries.getAnalyticsChartData,
        orgId ? { orgId, days: Number(period) } : "skip"
    )

    const messageTrend = chartData
        ? computeTrend(chartData.dailyMessages, "inbound")
        : null
    const contactTrend = chartData
        ? computeTrend(chartData.dailyContacts, "newContacts")
        : null

    const pieData = chartData
        ? [
            { name: "Bot", value: chartData.conversationBreakdown.bot },
            { name: "Ouvertes", value: chartData.conversationBreakdown.open },
            { name: "Humain", value: chartData.conversationBreakdown.human },
            { name: "Résolues", value: chartData.conversationBreakdown.resolved },
        ].filter((d) => d.value > 0)
        : []

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Analytique" subtitle="Suivez les performances et les tendances" />

            <div className="flex-1 p-6 space-y-6">
                {/* Period selector */}
                <div className="flex items-center justify-end">
                    <Select value={period} onValueChange={(v) => v && setPeriod(v)}>
                        <SelectTrigger className="w-44">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">7 derniers jours</SelectItem>
                            <SelectItem value="14">14 derniers jours</SelectItem>
                            <SelectItem value="30">30 derniers jours</SelectItem>
                            <SelectItem value="90">3 derniers mois</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-4">
                    {stats === undefined ? (
                        Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
                    ) : (
                        <>
                            <Card className="transition-shadow duration-200 hover:shadow-md">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium">Messages Totaux</CardTitle>
                                    <MessageSquareIcon size={16} className="text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{chartData?.totalMessages?.toLocaleString() ?? 0}</div>
                                    {messageTrend && (
                                        <div className={`flex items-center gap-1 text-xs mt-1 ${messageTrend.up ? "text-green-600" : "text-red-500"}`}>
                                            {messageTrend.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                            {messageTrend.value}% vs période précédente
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card className="transition-shadow duration-200 hover:shadow-md">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium">Précision du Bot</CardTitle>
                                    <BotIcon size={16} className="text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{100 - (stats.escalationRate ?? 0)}%</div>
                                    <p className="text-xs text-muted-foreground">Résolutions sans escalade</p>
                                </CardContent>
                            </Card>
                            <Card className="transition-shadow duration-200 hover:shadow-md">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium">Contacts Actifs</CardTitle>
                                    <UsersIcon size={16} className="text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.totalContacts?.toLocaleString()}</div>
                                    {contactTrend && (
                                        <div className={`flex items-center gap-1 text-xs mt-1 ${contactTrend.up ? "text-green-600" : "text-red-500"}`}>
                                            {contactTrend.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                            {contactTrend.value}% croissance
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card className="transition-shadow duration-200 hover:shadow-md">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium">Tickets Ouverts</CardTitle>
                                    <Ticket className="w-4 h-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.openTickets}</div>
                                    <p className="text-xs text-muted-foreground">{stats.resolvedTickets} résolus</p>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </div>

                {/* Charts Row 1: Message Volume + Bot vs Human */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Area Chart: Message Volume */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Volume de Messages</CardTitle>
                            <CardDescription>Messages entrants et sortants par jour</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : (
                                <ChartContainer config={messageVolumeConfig} className="h-64 w-full">
                                    <AreaChart
                                        accessibilityLayer
                                        data={chartData.dailyMessages}
                                        margin={{ left: 0, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={formatDateShort}
                                            interval="preserveStartEnd"
                                        />
                                        <ChartTooltip
                                            cursor={false}
                                            content={<ChartTooltipContent labelFormatter={formatDateShort} />}
                                        />
                                        <ChartLegend content={<ChartLegendContent />} />
                                        <defs>
                                            <linearGradient id="fillInbound" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-inbound)" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="var(--color-inbound)" stopOpacity={0.05} />
                                            </linearGradient>
                                            <linearGradient id="fillOutbound" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-outbound)" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="var(--color-outbound)" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <Area
                                            dataKey="inbound"
                                            type="natural"
                                            fill="url(#fillInbound)"
                                            fillOpacity={0.4}
                                            stroke="var(--color-inbound)"
                                            strokeWidth={2}
                                            stackId="a"
                                        />
                                        <Area
                                            dataKey="outbound"
                                            type="natural"
                                            fill="url(#fillOutbound)"
                                            fillOpacity={0.4}
                                            stroke="var(--color-outbound)"
                                            strokeWidth={2}
                                            stackId="a"
                                        />
                                    </AreaChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                        {chartData && messageTrend && (
                            <CardFooter>
                                <div className="flex items-center gap-2 text-sm">
                                    <TrendingUpIcon size={16} className="text-muted-foreground" />
                                    <span className="text-muted-foreground">
                                        {messageTrend.up ? "+" : "-"}{messageTrend.value}% sur la période
                                    </span>
                                </div>
                            </CardFooter>
                        )}
                    </Card>

                    {/* Stacked Bar Chart: Bot vs Human */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Bot vs Humain</CardTitle>
                            <CardDescription>Répartition des réponses automatiques et manuelles</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : (
                                <ChartContainer config={botVsHumanConfig} className="h-64 w-full">
                                    <BarChart
                                        accessibilityLayer
                                        data={chartData.dailyMessages}
                                        margin={{ left: 0, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={formatDateShort}
                                            interval="preserveStartEnd"
                                        />
                                        <ChartTooltip content={<ChartTooltipContent labelFormatter={formatDateShort} />} />
                                        <ChartLegend content={<ChartLegendContent />} />
                                        <Bar dataKey="botHandled" stackId="a" fill="var(--color-botHandled)" radius={[0, 0, 0, 0]} />
                                        <Bar dataKey="humanHandled" stackId="a" fill="var(--color-humanHandled)" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Row 2: Tickets + Conversations Pie */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Area Chart: Ticket Volume */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Tickets Support</CardTitle>
                            <CardDescription>Tickets ouverts et résolus par jour</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : (
                                <ChartContainer config={ticketConfig} className="h-64 w-full">
                                    <AreaChart
                                        accessibilityLayer
                                        data={chartData.dailyTickets}
                                        margin={{ left: 0, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={formatDateShort}
                                            interval="preserveStartEnd"
                                        />
                                        <ChartTooltip content={<ChartTooltipContent labelFormatter={formatDateShort} />} />
                                        <ChartLegend content={<ChartLegendContent />} />
                                        <defs>
                                            <linearGradient id="fillOpened" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-opened)" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="var(--color-opened)" stopOpacity={0.05} />
                                            </linearGradient>
                                            <linearGradient id="fillResolved" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-resolved)" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="var(--color-resolved)" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <Area
                                            dataKey="opened"
                                            type="natural"
                                            fill="url(#fillOpened)"
                                            fillOpacity={0.4}
                                            stroke="var(--color-opened)"
                                            strokeWidth={2}
                                        />
                                        <Area
                                            dataKey="resolved"
                                            type="natural"
                                            fill="url(#fillResolved)"
                                            fillOpacity={0.4}
                                            stroke="var(--color-resolved)"
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    {/* Pie Chart: Conversation Status */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Statut Conversations</CardTitle>
                            <CardDescription>Répartition actuelle des conversations</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : pieData.length === 0 ? (
                                <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                                    Aucune conversation
                                </div>
                            ) : (
                                <ChartContainer config={conversationPieConfig} className="h-64 w-full">
                                    <PieChart>
                                        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                        <Pie
                                            data={pieData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            strokeWidth={2}
                                            stroke="var(--background)"
                                        >
                                            {pieData.map((_, idx) => (
                                                <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                                    </PieChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                        {chartData && (
                            <CardFooter>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1"><BotIcon size={12} /> {chartData.conversationBreakdown.bot} bot</span>
                                    <span className="flex items-center gap-1"><UserCheck className="w-3 h-3" /> {chartData.conversationBreakdown.human} humain</span>
                                </div>
                            </CardFooter>
                        )}
                    </Card>
                </div>

                {/* Charts Row 3: Contact Growth + Response Time */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Area Chart: Contact Growth */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Croissance Contacts</CardTitle>
                            <CardDescription>Nouveaux contacts et total cumulé</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : (
                                <ChartContainer config={contactGrowthConfig} className="h-64 w-full">
                                    <AreaChart
                                        accessibilityLayer
                                        data={chartData.dailyContacts}
                                        margin={{ left: 0, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={formatDateShort}
                                            interval="preserveStartEnd"
                                        />
                                        <YAxis
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            width={40}
                                        />
                                        <ChartTooltip content={<ChartTooltipContent labelFormatter={formatDateShort} />} />
                                        <ChartLegend content={<ChartLegendContent />} />
                                        <defs>
                                            <linearGradient id="fillCumulative" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--color-cumulative)" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="var(--color-cumulative)" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <Area
                                            dataKey="cumulative"
                                            type="monotone"
                                            fill="url(#fillCumulative)"
                                            fillOpacity={0.4}
                                            stroke="var(--color-cumulative)"
                                            strokeWidth={2}
                                        />
                                        <Area
                                            dataKey="newContacts"
                                            type="monotone"
                                            fill="var(--color-newContacts)"
                                            fillOpacity={0.2}
                                            stroke="var(--color-newContacts)"
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    {/* Line Chart: Response Time */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Temps de Réponse</CardTitle>
                            <CardDescription>Temps moyen de réponse par jour (secondes)</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!chartData ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="animate-pulse text-muted-foreground text-sm">Chargement…</div>
                                </div>
                            ) : (
                                <ChartContainer config={responseTimeConfig} className="h-64 w-full">
                                    <LineChart
                                        accessibilityLayer
                                        data={chartData.dailyResponseTime}
                                        margin={{ left: 0, right: 12 }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={formatDateShort}
                                            interval="preserveStartEnd"
                                        />
                                        <YAxis
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            width={40}
                                            tickFormatter={(v: number) => `${v}s`}
                                        />
                                        <ChartTooltip
                                            content={<ChartTooltipContent labelFormatter={formatDateShort} />}
                                        />
                                        <Line
                                            dataKey="avgSeconds"
                                            type="natural"
                                            stroke="var(--color-avgSeconds)"
                                            strokeWidth={2}
                                            dot={{ fill: "var(--color-avgSeconds)", r: 2 }}
                                            activeDot={{ r: 5 }}
                                        />
                                    </LineChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                        <CardFooter>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <ClockIcon size={16} />
                                Inclut bot + agents humains
                            </div>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}
