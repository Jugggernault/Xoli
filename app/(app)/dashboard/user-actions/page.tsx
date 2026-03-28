"use client"

import { useState } from "react"
import { useQuery, useMutation, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    CheckCircle2, XCircle, Clock,
    Phone, Flame, Minus, TrendingDown,
    RefreshCw,
} from "lucide-react"
import { MessageSquareIcon } from "@/components/ui/message-square"
import { SearchIcon } from "@/components/ui/search"
import { SendIcon } from "@/components/ui/send"
import { toast } from "sonner"
import { CardSkeleton } from "@/components/ui/skeletons"

type TabId = "pending" | "resolved" | "closed"

const PRIORITY_CONFIG = {
    urgent: { label: "Urgent", Icon: Flame, className: "text-red-500", badge: "bg-red-50 text-red-600" },
    high: { label: "Haute", Icon: Flame, className: "text-red-400", badge: "bg-red-50 text-red-500" },
    normal: { label: "Normale", Icon: Minus, className: "text-amber-500", badge: "bg-amber-50 text-amber-600" },
    low: { label: "Basse", Icon: TrendingDown, className: "text-blue-500", badge: "bg-blue-50 text-blue-600" },
} as const

function formatRelative(ts: number) {
    const diff = Date.now() - ts
    if (diff < 60_000) return "à l'instant"
    if (diff < 3_600_000) return `il y a ${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `il y a ${Math.floor(diff / 3_600_000)}h`
    return `il y a ${Math.floor(diff / 86_400_000)}j`
}

type TicketRow = {
    _id: string
    subject: string
    status: string
    priority: string
    source: string
    notes?: string
    createdAt: number
    contactName: string
    contactPhone: string
}

function TicketCard({
    ticket,
    onApprove,
    onDismiss,
    isActing,
}: {
    ticket: TicketRow
    onApprove: (ticket: TicketRow) => void
    onDismiss: (ticketId: string) => void
    isActing: boolean
}) {
    const priority = PRIORITY_CONFIG[ticket.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.normal
    const PriorityIcon = priority.Icon

    return (
        <Card className="border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${priority.badge}`}>
                                <PriorityIcon className={`w-3 h-3 ${priority.className}`} />
                                {priority.label}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                {ticket.source === "agent_escalation" ? "Escalade IA" : ticket.source}
                            </span>
                            <span className="text-xs text-muted-foreground ml-auto">{formatRelative(ticket.createdAt)}</span>
                        </div>

                        <h3 className="font-semibold text-sm mb-1 truncate">{ticket.subject}</h3>

                        {ticket.notes && (
                            <p className="text-xs text-muted-foreground italic mb-3 line-clamp-2">{ticket.notes}</p>
                        )}

                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <MessageSquareIcon size={12} />
                                {ticket.contactName}
                            </span>
                            <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {ticket.contactPhone}
                            </span>
                        </div>
                    </div>
                </div>

                {ticket.status === "open" && (
                    <div className="flex gap-2 mt-4 pt-3 border-t">
                        <Button
                            size="sm"
                            className="flex-1 h-8 text-xs"
                            onClick={() => onApprove(ticket)}
                            disabled={isActing}
                        >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Répondre &amp; Valider
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs text-muted-foreground"
                            onClick={() => onDismiss(ticket._id)}
                            disabled={isActing}
                        >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            Ignorer
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default function UserActionsPage() {
    const [activeTab, setActiveTab] = useState<TabId>("pending")
    const [search, setSearch] = useState("")
    const [respondingTo, setRespondingTo] = useState<TicketRow | null>(null)
    const [replyText, setReplyText] = useState("")
    const [resumeAgent, setResumeAgent] = useState(false)
    const [sendingId, setSendingId] = useState<string | null>(null)

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const orgId = orgProfile?._id

    const pendingTickets = useQuery(
        api.tickets.getTickets,
        orgId ? { orgId, status: "open" } : "skip"
    ) as TicketRow[] | undefined

    const resolvedTickets = useQuery(
        api.tickets.getTickets,
        orgId ? { orgId, status: "resolved" } : "skip"
    ) as TicketRow[] | undefined

    const closedTickets = useQuery(
        api.tickets.getTickets,
        orgId ? { orgId, status: "closed" } : "skip"
    ) as TicketRow[] | undefined

    const sendHumanReply = useAction(api.tickets.sendHumanReply)
    const closeTicket = useMutation(api.tickets.closeTicket)

    const allTickets =
        activeTab === "pending" ? pendingTickets
        : activeTab === "resolved" ? resolvedTickets
        : closedTickets

    const filtered = (allTickets ?? []).filter(
        (t) =>
            !search ||
            t.contactName.toLowerCase().includes(search.toLowerCase()) ||
            t.contactPhone.includes(search) ||
            t.subject.toLowerCase().includes(search.toLowerCase())
    )

    const handleApprove = (ticket: TicketRow) => {
        setRespondingTo(ticket)
        setReplyText("")
        setResumeAgent(false)
    }

    const handleSendReply = async () => {
        if (!respondingTo || !replyText.trim()) return
        setSendingId(respondingTo._id)
        try {
            await sendHumanReply({
                ticketId: respondingTo._id as never,
                replyText: replyText.trim(),
                resumeAgent,
            })
            toast.success("Réponse envoyée, ticket résolu.")
            setRespondingTo(null)
        } catch (e) {
            toast.error(`Erreur: ${e instanceof Error ? e.message : "Inconnue"}`)
        } finally {
            setSendingId(null)
        }
    }

    const handleDismiss = async (ticketId: string) => {
        setSendingId(ticketId)
        try {
            await closeTicket({ ticketId: ticketId as never })
            toast.success("Ticket fermé.")
        } catch {
            toast.error("Erreur lors de la fermeture")
        } finally {
            setSendingId(null)
        }
    }

    const tabs: { id: TabId; label: string; count?: number; Icon: React.ElementType }[] = [
        { id: "pending", label: "En attente", count: pendingTickets?.length, Icon: Clock },
        { id: "resolved", label: "Validées", count: resolvedTickets?.length, Icon: CheckCircle2 },
        { id: "closed", label: "Ignorées", count: closedTickets?.length, Icon: XCircle },
    ]

    return (
        <div className="flex-1 flex flex-col">
            <TopNav
                title="Actions Utilisateur"
                subtitle="Traitez les escalades IA et validez les demandes clients"
            />

            <div className="flex-1 p-6 space-y-5">
                {/* Search */}
                <div className="relative max-w-sm">
                    <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher…"
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Tabs */}
                <div className="flex gap-1 border-b">
                    {tabs.map(({ id, label, count, Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id)}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all duration-150 ${
                                activeTab === id
                                    ? "border-primary text-primary"
                                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border/50"
                            }`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            {label}
                            {typeof count === "number" && count > 0 && (
                                <Badge variant={activeTab === id ? "default" : "secondary"} className="text-[10px] h-4 px-1.5">
                                    {count}
                                </Badge>
                            )}
                        </button>
                    ))}
                </div>

                {/* Ticket grid */}
                {!allTickets ? (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={3} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                        <CheckCircle2 className="w-8 h-8 opacity-30" />
                        <p className="text-sm">
                            {activeTab === "pending" ? "Aucune action en attente" : "Aucun élément ici"}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((ticket) => (
                            <TicketCard
                                key={ticket._id}
                                ticket={ticket}
                                onApprove={handleApprove}
                                onDismiss={handleDismiss}
                                isActing={sendingId === ticket._id}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Reply modal overlay */}
            {respondingTo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <Card className="w-full max-w-lg shadow-2xl">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Répondre à {respondingTo.contactName}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground truncate">{respondingTo.subject}</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea
                                placeholder="Votre réponse WhatsApp…"
                                className="min-h-32 resize-none"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                            />
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={resumeAgent}
                                    onChange={(e) => setResumeAgent(e.target.checked)}
                                    className="rounded"
                                />
                                Réactiver l'IA après envoi
                            </label>
                            <div className="flex gap-2 justify-end pt-1">
                                <Button
                                    variant="outline"
                                    onClick={() => setRespondingTo(null)}
                                    disabled={!!sendingId}
                                >
                                    Annuler
                                </Button>
                                <Button
                                    onClick={handleSendReply}
                                    disabled={!replyText.trim() || !!sendingId}
                                >
                                    <SendIcon size={16} className="mr-2" />
                                    {sendingId ? "Envoi…" : "Envoyer & Valider"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
