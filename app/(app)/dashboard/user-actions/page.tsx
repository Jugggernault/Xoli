"use client"

import { useState } from "react"
import { useQuery, useMutation, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter,
} from "@/components/ui/sheet"
import {
    CheckCircle2, XCircle, Clock,
    Phone, Flame, Minus, TrendingDown,
    FileText, MessageCircle, AlertTriangle,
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

const SOURCE_LABEL: Record<string, string> = {
    agent_escalation: "Escalade IA",
    agent_request: "Demande IA",
    flow_completion: "Formulaire",
    manual: "Manuel",
}

function formatRelative(ts: number) {
    const diff = Date.now() - ts
    if (diff < 60_000) return "à l'instant"
    if (diff < 3_600_000) return `il y a ${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `il y a ${Math.floor(diff / 3_600_000)}h`
    return `il y a ${Math.floor(diff / 86_400_000)}j`
}

function formatTime(ts: number) {
    return new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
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

/** Parse a notes field that was built as "key: value\nkey: value". */
function parseNotesPreview(notes?: string | null, max = 3): { key: string; value: string }[] {
    if (!notes) return []
    return notes
        .split("\n")
        .map((line) => {
            const idx = line.indexOf(":")
            if (idx <= 0) return null
            const key = line.slice(0, idx).trim()
            const value = line.slice(idx + 1).trim()
            if (!key || !value) return null
            return { key, value }
        })
        .filter((x): x is { key: string; value: string } => !!x)
        .slice(0, max)
}

// ─────────────────────────────────────────────────────────────────────────────
// TicketCard
// ─────────────────────────────────────────────────────────────────────────────
function TicketCard({
    ticket,
    onOpen,
}: {
    ticket: TicketRow
    onOpen: (ticket: TicketRow) => void
}) {
    const priority = PRIORITY_CONFIG[ticket.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.normal
    const PriorityIcon = priority.Icon
    const previewFields = ticket.source === "flow_completion" ? parseNotesPreview(ticket.notes, 3) : []
    const sourceLabel = SOURCE_LABEL[ticket.source] ?? ticket.source

    return (
        <Card
            className="border shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer"
            onClick={() => onOpen(ticket)}
        >
            <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${priority.badge}`}>
                        <PriorityIcon className={`w-3 h-3 ${priority.className}`} />
                        {priority.label}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {sourceLabel}
                    </span>
                    <span className="text-xs text-muted-foreground ml-auto">{formatRelative(ticket.createdAt)}</span>
                </div>

                <h3 className="font-semibold text-sm mb-2 line-clamp-2">{ticket.subject}</h3>

                {previewFields.length > 0 ? (
                    <div className="space-y-1 mb-3">
                        {previewFields.map(({ key, value }) => (
                            <div key={key} className="flex items-baseline gap-2 text-xs">
                                <span className="text-muted-foreground shrink-0 max-w-[40%] truncate">{key}</span>
                                <span className="text-foreground truncate">{value}</span>
                            </div>
                        ))}
                    </div>
                ) : ticket.notes ? (
                    <p className="text-xs text-muted-foreground italic mb-3 line-clamp-3 whitespace-pre-wrap">
                        {ticket.notes}
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground/60 italic mb-3">Aucune information jointe</p>
                )}

                <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t">
                    <span className="flex items-center gap-1 truncate">
                        <MessageSquareIcon size={12} />
                        <span className="truncate">{ticket.contactName}</span>
                    </span>
                    <span className="flex items-center gap-1 ml-auto">
                        <Phone className="w-3 h-3" />
                        {ticket.contactPhone}
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// TicketDetailSheet
// ─────────────────────────────────────────────────────────────────────────────
function TicketDetailSheet({
    ticket,
    open,
    onOpenChange,
    onResolve,
    onDismiss,
}: {
    ticket: TicketRow | null
    open: boolean
    onOpenChange: (v: boolean) => void
    onResolve: (args: { ticketId: string; replyText: string; resumeAgent: boolean }) => Promise<void>
    onDismiss: (ticketId: string) => Promise<void>
}) {
    const [replyText, setReplyText] = useState("")
    const [resumeAgent, setResumeAgent] = useState(false)
    const [acting, setActing] = useState<"reply" | "dismiss" | null>(null)

    const details = useQuery(
        api.tickets.getTicketDetails,
        ticket ? { ticketId: ticket._id as Id<"tickets"> } : "skip",
    )

    const handleReply = async () => {
        if (!ticket || !replyText.trim()) return
        setActing("reply")
        try {
            await onResolve({ ticketId: ticket._id, replyText: replyText.trim(), resumeAgent })
            setReplyText("")
            setResumeAgent(false)
            onOpenChange(false)
        } finally {
            setActing(null)
        }
    }

    const handleDismiss = async () => {
        if (!ticket) return
        setActing("dismiss")
        try {
            await onDismiss(ticket._id)
            onOpenChange(false)
        } finally {
            setActing(null)
        }
    }

    if (!ticket) return null
    const priority = PRIORITY_CONFIG[ticket.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.normal
    const sourceLabel = SOURCE_LABEL[ticket.source] ?? ticket.source
    const isPending = ticket.status === "open"
    const flowFields = details?.flowSubmission?.fields ?? []
    const recentMessages = details?.recentMessages ?? []

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-xl flex flex-col gap-0 p-0">
                <SheetHeader className="border-b">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${priority.badge}`}>
                            <priority.Icon className={`w-3 h-3 ${priority.className}`} />
                            {priority.label}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{sourceLabel}</span>
                        <span className="text-xs text-muted-foreground ml-auto">{formatRelative(ticket.createdAt)}</span>
                    </div>
                    <SheetTitle className="text-base leading-snug">{ticket.subject}</SheetTitle>
                    <SheetDescription className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1">
                            <MessageSquareIcon size={12} />
                            {ticket.contactName}
                        </span>
                        <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {ticket.contactPhone}
                        </span>
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Flow fields — only for form submissions */}
                    {flowFields.length > 0 && (
                        <section>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3 flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5" />
                                Informations soumises ({flowFields.length})
                            </h4>
                            <div className="rounded-lg border divide-y bg-muted/20">
                                {flowFields.map(({ key, value }) => (
                                    <div key={key} className="px-3 py-2 grid grid-cols-[max-content_1fr] gap-3 items-baseline">
                                        <span className="text-xs text-muted-foreground font-medium">{key}</span>
                                        <span className="text-sm break-words whitespace-pre-wrap">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Escalation reason / agent notes — when not a flow submission */}
                    {flowFields.length === 0 && details?.ticket.notes && (
                        <section>
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                {ticket.source === "agent_escalation" ? "Raison de l'escalade" : "Détails"}
                            </h4>
                            <div className="rounded-lg border bg-muted/20 p-3">
                                <p className="text-sm whitespace-pre-wrap break-words">{details.ticket.notes}</p>
                            </div>
                        </section>
                    )}

                    {/* Recent conversation messages */}
                    <section>
                        <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3 flex items-center gap-2">
                            <MessageCircle className="w-3.5 h-3.5" />
                            Contexte de la conversation
                        </h4>
                        {!details ? (
                            <div className="space-y-2">
                                <div className="h-12 rounded bg-muted animate-pulse" />
                                <div className="h-12 rounded bg-muted animate-pulse" />
                            </div>
                        ) : recentMessages.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic">Aucun message dans cette conversation.</p>
                        ) : (
                            <div className="space-y-2">
                                {recentMessages.map((m) => {
                                    const outbound = m.direction === "outbound"
                                    const label =
                                        m.text ||
                                        m.mediaCaption ||
                                        m.callbackTitle ||
                                        (m.mediaFilename ? `📎 ${m.mediaFilename}` : null) ||
                                        (m.type === "flow_completion" ? "📋 Formulaire soumis" : `[${m.type}]`)
                                    return (
                                        <div
                                            key={m._id}
                                            className={`flex ${outbound ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap break-words ${
                                                    outbound
                                                        ? "bg-primary/10 text-foreground"
                                                        : "bg-muted text-foreground"
                                                }`}
                                            >
                                                <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
                                                    {outbound ? (m.sentByAgent ? "Agent IA" : "Équipe") : "Client"}
                                                    {" · "}
                                                    {formatTime(m.waTimestamp)}
                                                </div>
                                                {label}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </section>

                    {/* Reply composer — only when ticket is open */}
                    {isPending && (
                        <section className="border-t pt-5">
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Répondre</h4>
                            <Textarea
                                placeholder="Votre réponse WhatsApp…"
                                className="min-h-28 resize-none"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                disabled={!!acting}
                            />
                            <label className="flex items-center gap-2 text-sm cursor-pointer mt-3 select-none">
                                <input
                                    type="checkbox"
                                    checked={resumeAgent}
                                    onChange={(e) => setResumeAgent(e.target.checked)}
                                    className="rounded"
                                    disabled={!!acting}
                                />
                                Réactiver l&apos;IA après envoi
                            </label>
                        </section>
                    )}
                </div>

                {isPending && (
                    <SheetFooter className="border-t">
                        <Button
                            variant="outline"
                            className="text-muted-foreground"
                            onClick={handleDismiss}
                            disabled={!!acting}
                        >
                            <XCircle className="w-4 h-4 mr-1" />
                            Ignorer
                        </Button>
                        <Button
                            onClick={handleReply}
                            disabled={!replyText.trim() || !!acting}
                        >
                            <SendIcon size={16} className="mr-2" />
                            {acting === "reply" ? "Envoi…" : "Envoyer & Valider"}
                        </Button>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function UserActionsPage() {
    const [activeTab, setActiveTab] = useState<TabId>("pending")
    const [search, setSearch] = useState("")
    const [openTicket, setOpenTicket] = useState<TicketRow | null>(null)
    const [sheetOpen, setSheetOpen] = useState(false)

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

    const handleOpen = (ticket: TicketRow) => {
        setOpenTicket(ticket)
        setSheetOpen(true)
    }

    const handleResolve = async ({ ticketId, replyText, resumeAgent }: { ticketId: string; replyText: string; resumeAgent: boolean }) => {
        try {
            await sendHumanReply({
                ticketId: ticketId as Id<"tickets">,
                replyText,
                resumeAgent,
            })
            toast.success("Réponse envoyée, ticket résolu.")
        } catch (e) {
            toast.error(`Erreur: ${e instanceof Error ? e.message : "Inconnue"}`)
            throw e
        }
    }

    const handleDismiss = async (ticketId: string) => {
        try {
            await closeTicket({ ticketId: ticketId as Id<"tickets"> })
            toast.success("Ticket fermé.")
        } catch (e) {
            toast.error("Erreur lors de la fermeture")
            throw e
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
                                onOpen={handleOpen}
                            />
                        ))}
                    </div>
                )}
            </div>

            <TicketDetailSheet
                ticket={openTicket}
                open={sheetOpen}
                onOpenChange={(v) => {
                    setSheetOpen(v)
                    if (!v) setTimeout(() => setOpenTicket(null), 200)
                }}
                onResolve={handleResolve}
                onDismiss={handleDismiss}
            />
        </div>
    )
}
