"use client"

import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TicketIcon, CheckCircle2, XCircle } from "lucide-react"
import { ClockIcon } from "@/components/ui/clock"
import { toast } from "sonner"
import { StatCardSkeleton, ListRowSkeleton } from "@/components/ui/skeletons"

const PRIORITY_STYLES: Record<string, string> = {
    urgent: "bg-red-100 text-red-700",
    high: "bg-orange-100 text-orange-700",
    normal: "bg-blue-100 text-blue-700",
    low: "bg-gray-100 text-gray-600",
}

const PRIORITY_LABELS: Record<string, string> = {
    urgent: "Urgent",
    high: "Haute",
    normal: "Normale",
    low: "Basse",
}

const STATUS_STYLES: Record<string, string> = {
    open: "bg-yellow-100 text-yellow-700",
    pending: "bg-blue-100 text-blue-700",
    resolved: "bg-green-100 text-green-700",
    closed: "bg-gray-100 text-gray-600",
}

const STATUS_LABELS: Record<string, string> = {
    open: "Ouvert",
    pending: "En attente",
    resolved: "Résolu",
    closed: "Fermé",
}

function formatRelative(ts: number) {
    const diff = Date.now() - ts
    if (diff < 60_000) return "à l'instant"
    if (diff < 3_600_000) return `il y a ${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `il y a ${Math.floor(diff / 3_600_000)}h`
    return `il y a ${Math.floor(diff / 86_400_000)}j`
}

export default function TicketsPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const stats = useQuery(
        api.tickets.getTicketStats,
        orgProfile ? { orgId: orgProfile._id } : "skip"
    )
    const tickets = useQuery(
        api.tickets.getTickets,
        orgProfile ? { orgId: orgProfile._id } : "skip"
    )
    const resolveTicket = useMutation(api.tickets.resolveTicket)
    const closeTicket = useMutation(api.tickets.closeTicket)

    const handleResolve = async (ticketId: string) => {
        try {
            await resolveTicket({ ticketId: ticketId as never })
            toast.success("Ticket résolu")
        } catch {
            toast.error("Erreur lors de la résolution")
        }
    }

    const handleClose = async (ticketId: string) => {
        try {
            await closeTicket({ ticketId: ticketId as never })
            toast.success("Ticket fermé")
        } catch {
            toast.error("Erreur lors de la fermeture")
        }
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Tickets" subtitle="Gérez les tickets de support et les escalades" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    {stats === undefined
                        ? Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)
                        : (
                        <>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Tickets Ouverts</CardTitle>
                                <TicketIcon className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.open ?? "—"}</div>
                            </CardContent>
                        </Card>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">En Attente</CardTitle>
                                <ClockIcon size={16} className="text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.pending ?? "—"}</div>
                            </CardContent>
                        </Card>
                        <Card className="transition-shadow duration-200 hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Résolus</CardTitle>
                                <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats?.resolved ?? "—"}</div>
                            </CardContent>
                        </Card>
                        </>
                    )}
                </div>

                {/* Tickets List */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Tous les Tickets</CardTitle>
                        <Badge variant="outline">{tickets?.length ?? 0} tickets</Badge>
                    </CardHeader>
                    <CardContent>
                        {!tickets ? (
                            <div className="space-y-3">
                                {Array.from({ length: 4 }).map((_, i) => <ListRowSkeleton key={i} />)}
                            </div>
                        ) : tickets.length === 0 ? (
                            <div className="py-8 text-center text-muted-foreground">Aucun ticket pour le moment</div>
                        ) : (
                            <div className="space-y-3">
                                {tickets.map((ticket: { _id: string; priority: string; status: string; subject: string; contactName: string; contactPhone?: string; source?: string; notes?: string; createdAt: number }) => (
                                    <div
                                        key={ticket._id}
                                        className="flex items-center gap-4 p-4 border rounded-lg transition-colors duration-150 hover:bg-muted/50 hover:border-border/80"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <span className="font-mono text-xs text-muted-foreground">
                                                    {ticket._id.slice(-6).toUpperCase()}
                                                </span>
                                                <span className={`text-xs px-2 py-0.5 rounded ${PRIORITY_STYLES[ticket.priority] ?? ""}`}>
                                                    {PRIORITY_LABELS[ticket.priority] ?? ticket.priority}
                                                </span>
                                                <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                                    {ticket.source === "agent_escalation" ? "Escalade IA" : ticket.source}
                                                </span>
                                            </div>
                                            <h4 className="font-medium mb-1 truncate">{ticket.subject}</h4>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <span>{ticket.contactName}</span>
                                                <span>•</span>
                                                <span>{ticket.contactPhone}</span>
                                                <span>•</span>
                                                <span>{formatRelative(ticket.createdAt)}</span>
                                            </div>
                                            {ticket.notes && (
                                                <p className="mt-1 text-xs text-muted-foreground italic truncate">{ticket.notes}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_STYLES[ticket.status] ?? ""}`}>
                                                {STATUS_LABELS[ticket.status] ?? ticket.status}
                                            </span>
                                            {ticket.status === "open" && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 text-xs"
                                                        onClick={() => handleResolve(ticket._id)}
                                                    >
                                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                                        Résoudre
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-7 text-xs text-muted-foreground"
                                                        onClick={() => handleClose(ticket._id)}
                                                    >
                                                        <XCircle className="w-3 h-3 mr-1" />
                                                        Fermer
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
