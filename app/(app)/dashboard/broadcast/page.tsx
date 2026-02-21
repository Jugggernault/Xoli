"use client"

import { useState } from "react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Send, Plus, Search, Users, CheckCircle2, Eye,
    Clock, XCircle, BarChart2, Calendar, X, Repeat,
    MessageSquare, AlertCircle, Radio
} from "lucide-react"

type BroadcastStatus = "sent" | "scheduled" | "draft" | "failed"

interface Broadcast {
    id: number
    name: string
    template: string
    status: BroadcastStatus
    audience: string
    recipients: number
    delivered: number
    read: number
    failed: number
    scheduledAt: string
    sentAt?: string
}

const broadcasts: Broadcast[] = [
    { id: 1, name: "Promo Fête de l'indépendance", template: "promo_saison", status: "sent", audience: "Tous les clients", recipients: 342, delivered: 338, read: 201, failed: 4, scheduledAt: "01/08/2025 09:00", sentAt: "01/08/2025 09:02" },
    { id: 2, name: "Rappel livraison Août", template: "confirmation_commande", status: "sent", audience: "Segment: Premium", recipients: 87, delivered: 87, read: 72, failed: 0, scheduledAt: "15/08/2025 08:00", sentAt: "15/08/2025 08:01" },
    { id: 3, name: "Newsletter Septembre", template: "promo_saison", status: "scheduled", audience: "Tous les contacts opt-in", recipients: 501, delivered: 0, read: 0, failed: 0, scheduledAt: "01/09/2025 10:00" },
    { id: 4, name: "Relance inactifs Juillet", template: "bienvenue_client", status: "draft", audience: "Segment: Inactifs", recipients: 44, delivered: 0, read: 0, failed: 0, scheduledAt: "" },
    { id: 5, name: "Test campagne X", template: "confirmation_commande", status: "failed", audience: "3 contacts test", recipients: 3, delivered: 0, read: 0, failed: 3, scheduledAt: "10/08/2025 14:00", sentAt: "10/08/2025 14:01" },
]

const statusConfig: Record<BroadcastStatus, { label: string; icon: React.ElementType; className: string }> = {
    sent: { label: "Envoyée", icon: CheckCircle2, className: "text-green-600" },
    scheduled: { label: "Planifiée", icon: Clock, className: "text-blue-600" },
    draft: { label: "Brouillon", icon: MessageSquare, className: "text-muted-foreground" },
    failed: { label: "Échouée", icon: XCircle, className: "text-red-600" },
}

const templateOptions = ["bienvenue_client", "confirmation_commande", "promo_saison", "code_otp", "suivi_ticket"]
const audienceOptions = [
    "Tous les contacts opt-in",
    "Segment: VIP",
    "Segment: Leads",
    "Segment: Clients",
    "Segment: Inactifs",
    "Segment: Nouveau",
    "Tous les contacts",
]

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
    const [filterStatus, setFilterStatus] = useState<string>("all")
    const [search, setSearch] = useState("")
    const [showNew, setShowNew] = useState(false)

    // New broadcast form state
    const [form, setForm] = useState({ name: "", template: "", audience: "", scheduleType: "now", scheduledAt: "" })

    const filtered = broadcasts.filter(b => {
        const matchStatus = filterStatus === "all" || b.status === filterStatus
        const matchSearch = b.name.toLowerCase().includes(search.toLowerCase()) || b.template.toLowerCase().includes(search.toLowerCase())
        return matchStatus && matchSearch
    })

    const totalRecipients = broadcasts.filter(b => b.status === "sent").reduce((acc, b) => acc + b.recipients, 0)
    const totalDelivered = broadcasts.filter(b => b.status === "sent").reduce((acc, b) => acc + b.delivered, 0)
    const totalRead = broadcasts.filter(b => b.status === "sent").reduce((acc, b) => acc + b.read, 0)
    const delivRate = totalRecipients > 0 ? Math.round((totalDelivered / totalRecipients) * 100) : 0
    const readRate = totalDelivered > 0 ? Math.round((totalRead / totalDelivered) * 100) : 0

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Diffusion" subtitle="Envoyez des campagnes ciblées à vos contacts WhatsApp" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: "Campagnes envoyées", value: broadcasts.filter(b => b.status === "sent").length, icon: Send, sub: `${broadcasts.filter(b => b.status === "scheduled").length} planifiée(s)` },
                        { label: "Destinataires atteints", value: totalRecipients.toLocaleString(), icon: Users, sub: "Total cumulé" },
                        { label: "Taux de livraison", value: `${delivRate}%`, icon: CheckCircle2, sub: `${totalDelivered.toLocaleString()} livrés` },
                        { label: "Taux de lecture", value: `${readRate}%`, icon: Eye, sub: `${totalRead.toLocaleString()} lus` },
                    ].map((stat) => {
                        const Icon = stat.icon
                        return (
                            <Card key={stat.label}>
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
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input placeholder="Rechercher une campagne..." className="pl-9 w-64" value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        {(["all", "sent", "scheduled", "draft", "failed"] as const).map(s => (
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
                        <Plus className="w-4 h-4 mr-2" />
                        Nouvelle campagne
                    </Button>
                </div>

                {/* Campaigns list */}
                <div className="space-y-3">
                    {filtered.map(b => {
                        const Status = statusConfig[b.status]
                        const StatusIcon = Status.icon
                        const delivRate = b.recipients > 0 ? Math.round((b.delivered / b.recipients) * 100) : 0
                        const readRate = b.delivered > 0 ? Math.round((b.read / b.delivered) * 100) : 0
                        return (
                            <Card key={b.id} className="hover:shadow-sm transition-shadow">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-4">
                                        <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
                                            b.status === "sent" ? "bg-green-100 dark:bg-green-900/30" :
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
                                                        Modèle: <span className="font-mono">{b.template}</span> · {b.audience}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <span className={`flex items-center gap-1 text-xs font-medium ${Status.className}`}>
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        {Status.label}
                                                    </span>
                                                    {(b.status === "scheduled" || b.status === "draft") && (
                                                        <Button variant="outline" size="sm" className="h-7 text-xs">Modifier</Button>
                                                    )}
                                                </div>
                                            </div>

                                            {b.status === "sent" && (
                                                <div className="mt-3 space-y-2">
                                                    <div className="grid grid-cols-4 gap-4 text-xs">
                                                        <div>
                                                            <p className="text-muted-foreground">Destinataires</p>
                                                            <p className="font-semibold">{b.recipients}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Livrés</p>
                                                            <p className="font-semibold text-green-600">{b.delivered} <span className="text-muted-foreground font-normal">({delivRate}%)</span></p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Lus</p>
                                                            <p className="font-semibold text-blue-600">{b.read} <span className="text-muted-foreground font-normal">({readRate}%)</span></p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground">Échoués</p>
                                                            <p className="font-semibold text-red-600">{b.failed}</p>
                                                        </div>
                                                    </div>
                                                    <DeliveryBar delivered={b.delivered} read={b.read} total={b.recipients} />
                                                </div>
                                            )}

                                            {b.status === "scheduled" && b.scheduledAt && (
                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    Planifiée pour le {b.scheduledAt} · {b.recipients} destinataires
                                                </div>
                                            )}

                                            {b.status === "draft" && (
                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    Brouillon · {b.recipients} destinataires estimés
                                                </div>
                                            )}

                                            {b.sentAt && (
                                                <p className="text-xs text-muted-foreground mt-2">Envoyée le {b.sentAt}</p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}

                    {filtered.length === 0 && (
                        <div className="py-20 text-center text-muted-foreground">
                            <Radio className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">Aucune campagne trouvée</p>
                            <Button className="mt-4" onClick={() => setShowNew(true)}>
                                <Plus className="w-4 h-4 mr-2" />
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
                                <Label><Users className="inline w-3.5 h-3.5 mr-1" />Audience cible</Label>
                                <Select value={form.audience} onValueChange={(v: string | null) => setForm(f => ({ ...f, audience: v || "" }))}>
                                    <SelectTrigger><SelectValue placeholder="Choisir un segment" /></SelectTrigger>
                                    <SelectContent>
                                        {audienceOptions.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                {form.audience && (
                                    <p className="text-xs text-muted-foreground">~{Math.floor(Math.random() * 200 + 50)} contacts opt-in estimés</p>
                                )}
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
                            <Button variant="outline" className="flex-1" disabled={!form.name || !form.template || !form.audience}>
                                Sauvegarder brouillon
                            </Button>
                            <Button className="flex-1" disabled={!form.name || !form.template || !form.audience}>
                                <Send className="w-3.5 h-3.5 mr-2" />
                                {form.scheduleType === "now" ? "Envoyer maintenant" : "Planifier"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
