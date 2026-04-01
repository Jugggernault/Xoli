"use client"

import { useState } from "react"
import { useAction, useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    CheckCircle2, MessageSquare,
    Clock, XCircle, Calendar, X, Repeat,
    AlertCircle, Radio, Send, Users, Eye
} from "lucide-react"
import { SendIcon } from "@/components/ui/send"
import { PlusIcon } from "@/components/ui/plus"
import { SearchIcon } from "@/components/ui/search"
import { UsersIcon } from "@/components/ui/users"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { StatCardSkeleton, CardSkeleton } from "@/components/ui/skeletons"

type BroadcastStatus = "completed" | "scheduled" | "draft" | "failed" | "running"
type BroadcastRow = Doc<"broadcasts"> & { templateName?: string }

const statusConfig: Record<BroadcastStatus, { label: string; icon: React.ElementType; className: string }> = {
    completed: { label: "Envoyee", icon: CheckCircle2, className: "text-green-600" },
    scheduled: { label: "Planifiée", icon: Clock, className: "text-blue-600" },
    draft: { label: "Brouillon", icon: MessageSquare, className: "text-muted-foreground" },
    failed: { label: "Échouée", icon: XCircle, className: "text-red-600" },
    running: { label: "En cours", icon: Repeat, className: "text-primary" },
}

const TAG_STYLES: Record<string, string> = {
    VIP: "bg-amber-100 text-amber-700",
    Lead: "bg-blue-100 text-blue-700",
    Client: "bg-green-100 text-green-700",
    Inactif: "bg-gray-100 text-gray-600",
    Support: "bg-red-100 text-red-700",
    Nouveau: "bg-purple-100 text-purple-700",
}

function parseAudienceLabel(json: string): string {
    try {
        const parsed = JSON.parse(json) as { tags?: string[]; optedInOnly?: boolean }
        const parts: string[] = []
        if (parsed.tags && parsed.tags.length > 0) {
            parts.push(parsed.tags.join(", "))
        } else {
            parts.push("Tous")
        }
        if (parsed.optedInOnly) parts.push("opt-in")
        return parts.join(" · ")
    } catch {
        return "Audience"
    }
}

function DeliveryBar({ delivered, read, total }: { delivered: number; read: number; total: number }) {
    if (total === 0) return <div className="h-1.5 rounded-full bg-muted w-full" />
    const delivPct = (delivered / total) * 100
    const readPct = (read / total) * 100
    return (
        <div className="h-1.5 rounded-full bg-muted w-full overflow-hidden relative">
            <div className="absolute inset-y-0 left-0 bg-green-500/40 rounded-full" style={{ width: `${delivPct}%` }} />
            <div className="absolute inset-y-0 left-0 bg-green-600 rounded-full" style={{ width: `${readPct}%` }} />
        </div>
    )
}

export default function BroadcastPage() {
    const { data: session } = authClient.useSession()
    const orgProfile = useQuery(api.queries.getMyOrgProfile)

    const [filterStatus, setFilterStatus] = useState<string>("all")
    const [search, setSearch] = useState("")
    const [showNew, setShowNew] = useState(false)

    // New broadcast form state
    const [form, setForm] = useState({ name: "", template: "", scheduleType: "now", scheduledAt: "" })
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [optedInOnly, setOptedInOnly] = useState(true)
    const [sending, setSending] = useState<string | null>(null)

    const templates = useQuery(
        api.templates.listTemplates,
        orgProfile?._id ? { orgId: orgProfile._id, status: "approved" } : "skip"
    )
    const broadcasts = useQuery(
        api.broadcasts.listBroadcasts,
        orgProfile?._id
            ? {
                orgId: orgProfile._id,
                search,
                status: filterStatus === "all" ? undefined : (filterStatus as BroadcastStatus),
            }
            : "skip"
    )

    const availableTags = useQuery(
        api.contacts.getDistinctTags,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )
    const audienceCount = useQuery(
        api.contacts.countContactsByFilter,
        orgProfile?._id ? { orgId: orgProfile._id, tags: selectedTags, optedInOnly } : "skip"
    )

    const createBroadcast = useMutation(api.broadcasts.createBroadcast)
    const sendBroadcastAction = useAction(api.broadcasts.sendBroadcast)

    const templateOptions: string[] = (templates ?? []).map((tpl: { name: string }) => tpl.name)

    async function handleCreateCampaign(saveAsDraft: boolean) {
        if (!orgProfile?._id || !session?.user?.id || !form.name || !form.template) return

        try {
            const template = (templates ?? []).find((tpl: { name: string }) => tpl.name === form.template)
            if (!template) {
                toast.error("Modèle invalide")
                return
            }

            await createBroadcast({
                orgId: orgProfile._id,
                name: form.name,
                templateId: template._id,
                createdByBetterAuthUserId: session.user.id,
                audienceFilterJson: JSON.stringify({ tags: selectedTags, optedInOnly }),
                scheduleType: saveAsDraft ? "draft" : (form.scheduleType === "later" ? "later" : "now"),
                scheduledAt: form.scheduleType === "later" && form.scheduledAt
                    ? new Date(form.scheduledAt).getTime()
                    : undefined,
            })

            setForm({ name: "", template: "", scheduleType: "now", scheduledAt: "" })
            setSelectedTags([])
            setOptedInOnly(true)
            setShowNew(false)
            toast.success(saveAsDraft ? "Brouillon enregistré" : "Campagne créée")
        } catch {
            toast.error("Impossible de créer la campagne")
        }
    }

    async function handleSendBroadcast(broadcastId: string) {
        try {
            setSending(broadcastId)
            await sendBroadcastAction({ broadcastId: broadcastId as never })
            toast.success("Envoi lancé")
        } catch {
            toast.error("Erreur lors de l'envoi")
        } finally {
            setSending(null)
        }
    }

    const rows: BroadcastRow[] = (broadcasts ?? []) as BroadcastRow[]

    const totalRecipients = rows.filter(b => b.status === "completed").reduce((acc, b) => acc + b.totalRecipients, 0)
    const totalDelivered = rows.filter(b => b.status === "completed").reduce((acc, b) => acc + b.deliveredCount, 0)
    const totalRead = rows.filter(b => b.status === "completed").reduce((acc, b) => acc + b.readCount, 0)
    const delivRate = totalRecipients > 0 ? Math.round((totalDelivered / totalRecipients) * 100) : 0
    const readRate = totalDelivered > 0 ? Math.round((totalRead / totalDelivered) * 100) : 0

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Diffusion" subtitle="Envoyez des campagnes ciblées à vos contacts WhatsApp" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {broadcasts === undefined
                        ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
                        : [
                        { label: "Campagnes envoyees", value: rows.filter(b => b.status === "completed").length, icon: Send, sub: `${rows.filter(b => b.status === "scheduled").length} planifiee(s)` },
                        { label: "Destinataires atteints", value: totalRecipients.toLocaleString(), icon: Users, sub: "Total cumulé" },
                        { label: "Taux de livraison", value: `${delivRate}%`, icon: CheckCircle2, sub: `${totalDelivered.toLocaleString()} livrés` },
                        { label: "Taux de lecture", value: `${readRate}%`, icon: Eye, sub: `${totalRead.toLocaleString()} lus` },
                    ].map((stat) => {
                        const Icon = stat.icon
                        return (
                            <Card key={stat.label} className="transition-shadow duration-200 hover:shadow-md">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                                        <Icon className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                    <p className="text-2xl font-bold">{stat.value}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>

                {/* Header actions */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex gap-2 flex-wrap">
                        <div className="relative">
                            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Rechercher une campagne..." className="pl-9 w-64" value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        {(["all", "completed", "running", "scheduled", "draft", "failed"] as const).map(s => (
                            <Button
                                key={s}
                                variant={filterStatus === s ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus(s)}
                            >
                                {s === "all" ? "Toutes" : statusConfig[s]?.label ?? s}
                            </Button>
                        ))}
                    </div>
                    <Button onClick={() => setShowNew(true)}>
                        <PlusIcon size={16} className="mr-2" />
                        Nouvelle campagne
                    </Button>
                </div>

                {/* Campaigns list */}
                <div className="space-y-3">
                    {broadcasts === undefined ? (
                        Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={3} />)
                    ) : rows.length === 0 ? (
                        <div className="py-12 text-center text-muted-foreground text-sm">Aucune campagne</div>
                    ) : rows.map(b => {
                        const Status = statusConfig[b.status as BroadcastStatus]
                        const StatusIcon = Status.icon
                        const delivRate = b.totalRecipients > 0 ? Math.round((b.deliveredCount / b.totalRecipients) * 100) : 0
                        const readRate = b.deliveredCount > 0 ? Math.round((b.readCount / b.deliveredCount) * 100) : 0
                        const audienceLabel = parseAudienceLabel(b.audienceFilterJson)
                        return (
                            <Card key={b._id} className="hover:shadow-sm transition-shadow">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-4">
                                        <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
                                            b.status === "completed" ? "bg-green-100 dark:bg-green-900/30" :
                                            b.status === "scheduled" ? "bg-blue-100 dark:bg-blue-900/30" :
                                            b.status === "failed" ? "bg-red-100 dark:bg-red-900/30" :
                                            "bg-muted"
                                        }`}>
                                            <StatusIcon className={`w-5 h-5 ${Status.className}`} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-medium text-sm">{b.name}</p>
                                                    <p className="text-xs text-muted-foreground mt-0.5">
                                                        Modele: <span className="font-mono">{b.templateName ?? "N/A"}</span> · {audienceLabel}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <span className={`flex items-center gap-1 text-xs font-medium ${Status.className}`}>
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        {Status.label}
                                                    </span>
                                                    {(b.status === "scheduled" || b.status === "draft") && (
                                                        <Button
                                                            variant="default"
                                                            size="sm"
                                                            className="h-7 text-xs"
                                                            disabled={sending === b._id}
                                                            onClick={() => void handleSendBroadcast(b._id)}
                                                        >
                                                            <SendIcon size={12} className="mr-1" />
                                                            {sending === b._id ? "Envoi…" : "Envoyer"}
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            {(b.status === "completed" || b.status === "running") && (
                                                <div className="mt-3 space-y-2">
                                                    <div className="grid grid-cols-4 gap-4 text-xs">
                                                        <div>
                                                            <p className="text-muted-foreground">Destinataires</p>
                                                            <p className="font-semibold">{b.totalRecipients}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Livrés</p>
                                                            <p className="font-semibold text-green-600">{b.deliveredCount} <span className="text-muted-foreground font-normal">({delivRate}%)</span></p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Lus</p>
                                                            <p className="font-semibold text-blue-600">{b.readCount} <span className="text-muted-foreground font-normal">({readRate}%)</span></p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Échoués</p>
                                                            <p className="font-semibold text-red-600">{b.failedCount}</p>
                                                        </div>
                                                    </div>
                                                    <DeliveryBar delivered={b.deliveredCount} read={b.readCount} total={b.totalRecipients} />
                                                </div>
                                            )}

                                            {b.status === "scheduled" && b.scheduledAt && (
                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    Planifiee pour le {new Date(b.scheduledAt).toLocaleString("fr-FR")} · {b.totalRecipients} destinataires
                                                </div>
                                            )}

                                            {b.status === "draft" && (
                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    Brouillon · {b.totalRecipients} destinataires estimes
                                                </div>
                                            )}

                                            {b.startedAt && (
                                                <p className="text-xs text-muted-foreground mt-2">Lancement le {new Date(b.startedAt).toLocaleString("fr-FR")}</p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}

                    {rows.length === 0 && (
                        <div className="py-20 text-center text-muted-foreground">
                            <Radio className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">Aucune campagne trouvée</p>
                            <Button className="mt-4" onClick={() => setShowNew(true)}>
                                <PlusIcon size={16} className="mr-2" />
                                Créer une campagne
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* New Broadcast Modal */}
            {showNew && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
                    <div className="bg-background rounded-xl shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b">
                            <div>
                                <p className="font-semibold">Nouvelle campagne de diffusion</p>
                                <p className="text-xs text-muted-foreground">Envoyez un message à un groupe de contacts</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setShowNew(false)}><X className="w-4 h-4" /></Button>
                        </div>

                        <div className="p-4 space-y-4">
                            <div className="space-y-1.5">
                                <Label>Nom de la campagne</Label>
                                <Input placeholder="ex: Promo Rentrée 2025" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                            </div>

                            <div className="space-y-1.5">
                                <Label>Modèle de message</Label>
                                <Select value={form.template} onValueChange={(v: string | null) => setForm(f => ({ ...f, template: v || "" }))}>
                                    <SelectTrigger><SelectValue placeholder="Choisir un modèle approuvé" /></SelectTrigger>
                                    <SelectContent>
                                        {templateOptions.map(t => (
                                            <SelectItem key={t} value={t}><span className="font-mono text-sm">{t}</span></SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground">Seuls les modèles approuvés par Meta peuvent être utilisés pour les diffusions.</p>
                            </div>

                            <div className="space-y-1.5">
                                <Label><UsersIcon size={14} className="inline mr-1" />Audience cible</Label>
                                <div className="flex flex-wrap gap-1.5 mb-2">
                                    {(availableTags ?? []).map((tag: string) => {
                                        const active = selectedTags.includes(tag)
                                        return (
                                            <Badge
                                                key={tag}
                                                variant={active ? "default" : "outline"}
                                                className={`cursor-pointer text-xs px-2 py-0.5 ${active ? (TAG_STYLES[tag] ?? "") : "opacity-60 hover:opacity-100"}`}
                                                onClick={() =>
                                                    setSelectedTags((prev) =>
                                                        active ? prev.filter((t) => t !== tag) : [...prev, tag]
                                                    )
                                                }
                                            >
                                                {tag}
                                            </Badge>
                                        )
                                    })}
                                    {(availableTags ?? []).length === 0 && (
                                        <p className="text-xs text-muted-foreground">Aucun tag disponible</p>
                                    )}
                                </div>
                                <label className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={optedInOnly}
                                        onChange={(e) => setOptedInOnly(e.target.checked)}
                                        className="rounded border-border"
                                    />
                                    Contacts opt-in uniquement
                                </label>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {selectedTags.length === 0 ? "Tous les contacts" : selectedTags.join(", ")}
                                    {" · "}
                                    <span className="font-medium">{audienceCount ?? "…"} contact{(audienceCount ?? 0) !== 1 ? "s" : ""}</span>
                                    {" "}correspondant{(audienceCount ?? 0) !== 1 ? "s" : ""}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Envoi</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {[{ v: "now", label: "Immédiatement", icon: Send }, { v: "later", label: "Planifier", icon: Calendar }].map(opt => {
                                        const Icon = opt.icon
                                        return (
                                            <button
                                                key={opt.v}
                                                onClick={() => setForm(f => ({ ...f, scheduleType: opt.v }))}
                                                className={`flex items-center gap-2 p-3 rounded-lg border text-sm transition-colors ${form.scheduleType === opt.v ? "border-primary bg-primary/5 text-primary font-medium" : "border-border hover:bg-muted"}`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                {opt.label}
                                            </button>
                                        )
                                    })}
                                </div>
                                {form.scheduleType === "later" && (
                                    <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2 p-4 border-t">
                            <Button variant="outline" className="flex-1" onClick={() => setShowNew(false)}>Annuler</Button>
                            <Button variant="outline" className="flex-1" disabled={!form.name || !form.template} onClick={() => void handleCreateCampaign(true)}>
                                Sauvegarder brouillon
                            </Button>
                            <Button className="flex-1" disabled={!form.name || !form.template} onClick={() => void handleCreateCampaign(false)}>
                                <SendIcon size={14} className="mr-2" />
                                {form.scheduleType === "now" ? "Envoyer maintenant" : "Planifier"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
