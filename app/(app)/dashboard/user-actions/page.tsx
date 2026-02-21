"use client"

import { useState, useEffect } from "react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
    CheckCircle2, XCircle, Clock, MessageSquare, User,
    Phone, Zap, ChevronLeft, ChevronRight, X, Send, FileText, FlameIcon,
    AlertCircle, Flame, Minus, TrendingDown, ArrowUpDown,
    Ticket, RefreshCw, GripVertical, Settings, Search, Filter,
    CheckSquare, Square, Trash2, MoreVertical, ChevronFirst, ChevronLast
} from "lucide-react"

import { Input } from "@/components/ui/input"

type Priority = "haute" | "normale" | "basse"
type ActionStatus = "pending" | "validated" | "cancelled"

const priorityConfig: Record<Priority, { label: string; icon: React.ElementType; className: string; badge: string }> = {
    haute: { label: "Haute", icon: Flame, className: "text-red-500", badge: "bg-red-50 text-red-600 dark:bg-red-950/20" },
    normale: { label: "Normale", icon: Minus, className: "text-amber-500", badge: "bg-amber-50 text-amber-600 dark:bg-amber-950/20" },
    basse: { label: "Basse", icon: TrendingDown, className: "text-blue-500", badge: "bg-blue-50 text-blue-600 dark:bg-blue-950/20" },
}

interface UserAction {
    id: number
    status: ActionStatus
    userName: string
    userPhone: string
    flowName: string
    flowId: number
    priority: Priority
    summary: string
    details: Record<string, string>
    receivedAt: string
    respondedAt?: string
    responseMessage?: string
}

const flows = [
    { id: 1, name: "Prise de RDV", priority: "haute" as Priority },
    { id: 2, name: "Création Ticket Support", priority: "haute" as Priority },
    { id: 3, name: "Intégration Client", priority: "normale" as Priority },
    { id: 4, name: "Demande de Devis", priority: "normale" as Priority },
    { id: 5, name: "Formulaire Produit", priority: "basse" as Priority },
    { id: 6, name: "Retour Produit", priority: "normale" as Priority },
]

const initialActions: UserAction[] = [
    {
        id: 1, status: "pending", userName: "Amina Diallo", userPhone: "+229 96 11 22 33",
        flowName: "Prise de RDV", flowId: 1, priority: "haute",
        summary: "Demande de rendez-vous pour réparation smartphone",
        details: { "Nom": "Amina Diallo", "Téléphone": "+229 96 11 22 33", "Produit": "Samsung Galaxy A54", "Préférence": "Mercredi 10h-12h" },
        receivedAt: "Il y a 5 min",
    },
    {
        id: 2, status: "pending", userName: "Kofi Asante", userPhone: "+229 97 44 55 66",
        flowName: "Création Ticket Support", flowId: 2, priority: "haute",
        summary: "Colis non reçu après 5 jours — commande #8832",
        details: { "Nom": "Kofi Asante", "Commande": "#8832", "Problème": "Colis non reçu", "Date": "10/08/2025" },
        receivedAt: "Il y a 12 min",
    },
    {
        id: 3, status: "pending", userName: "Jérôme Agossou", userPhone: "+229 96 33 44 55",
        flowName: "Demande de Devis", flowId: 4, priority: "normale",
        summary: "Devis pour commande groupée de 50 téléphones",
        details: { "Entreprise": "Agossou Corp", "Produit": "Tecno Spark 20", "Qté": "50 unités", "Délai": "2 semaines" },
        receivedAt: "Il y a 28 min",
    },
    {
        id: 4, status: "pending", userName: "Prudence Amoussou", userPhone: "+229 96 45 56 67",
        flowName: "Intégration Client", flowId: 3, priority: "normale",
        summary: "Nouvel inscrit — intégration à finaliser",
        details: { "Nom": "Prudence Amoussou", "Email": "prudence@mail.bj", "Secteur": "Commerce", "Ville": "Porto-Novo" },
        receivedAt: "Il y a 1h",
    },
    {
        id: 5, status: "pending", userName: "Basile Kpadé", userPhone: "+229 95 12 23 34",
        flowName: "Retour Produit", flowId: 6, priority: "normale",
        summary: "Retour téléphone défectueux sous garantie",
        details: { "Produit": "iPhone 12", "Numéro série": "SN-2938847", "Défaut": "Écran cassé", "Preuve": "Photo jointe" },
        receivedAt: "Il y a 2h",
    },
    {
        id: 6, status: "validated", userName: "Félicité Honvou", userPhone: "+229 95 77 88 99",
        flowName: "Création Ticket Support", flowId: 2, priority: "haute",
        summary: "Demande de remboursement pour produit non conforme",
        details: { "Commande": "#7721", "Montant": "45 000 FCFA" },
        receivedAt: "Il y a 3h", respondedAt: "Il y a 2h45",
        responseMessage: "Bonjour Félicité, votre demande de remboursement a bien été prise en compte. Notre équipe vous contactera sous 24h.",
    },
    {
        id: 7, status: "cancelled", userName: "Théodore Loko", userPhone: "+229 97 23 34 45",
        flowName: "Prise de RDV", flowId: 1, priority: "haute",
        summary: "Demande de RDV en dehors des horaires disponibles",
        details: { "Date souhaitée": "Dimanche 22/08 8h", "Raison annulation": "Hors créneau disponible" },
        receivedAt: "Il y a 5h", respondedAt: "Il y a 4h30",
        responseMessage: "Bonjour Théodore, nous n'avons pas de disponibilité ce dimanche. Souhaitez-vous réserver pour un autre jour ?",
    },
]

const templateMessages = [
    { id: "confirm", label: "Confirmation de prise en charge", text: "Bonjour {{1}}, votre demande a bien été reçue et est en cours de traitement. Un membre de notre équipe vous contactera très bientôt." },
    { id: "rdv_ok", label: "RDV confirmé", text: "Bonjour {{1}}, votre rendez-vous est confirmé pour {{2}}. Veuillez vous présenter avec une pièce d'identité." },
    { id: "cancel_msg", label: "Annulation avec explication", text: "Bonjour {{1}}, après vérification, nous ne pouvons pas donner suite à votre demande actuellement. N'hésitez pas à nous recontacter." },
    { id: "info_needed", label: "Informations complémentaires requises", text: "Bonjour {{1}}, pour traiter votre demande, nous avons besoin d'informations supplémentaires. Pourriez-vous nous fournir {{2}} ?" },
    { id: "custom", label: "Message personnalisé", text: "" },
]

type ActionTab = "pending" | "validated" | "cancelled" | "priorities"

export default function UserActionsPage() {
    const [activeTab, setActiveTab] = useState<ActionTab>("pending")
    const [actions, setActions] = useState<UserAction[]>(initialActions)
    const [flowPriorities, setFlowPriorities] = useState(flows)
    const [respondingTo, setRespondingTo] = useState<{ action: UserAction; type: "validate" | "cancel" } | null>(null)
    const [selectedTemplate, setSelectedTemplate] = useState("confirm")
    const [customMessage, setCustomMessage] = useState("")

    // Filters and bulk actions state
    const [searchQuery, setSearchQuery] = useState("")
    const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all")
    const [flowFilter, setFlowFilter] = useState<number | "all">("all")
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 8

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [activeTab, searchQuery, priorityFilter, flowFilter])

    const pending = actions.filter(a => a.status === "pending")
    const validated = actions.filter(a => a.status === "validated")
    const cancelled = actions.filter(a => a.status === "cancelled")

    const handleRespond = () => {
        if (!respondingTo) return
        const tpl = templateMessages.find(t => t.id === selectedTemplate)
        const message = selectedTemplate === "custom" ? customMessage : (tpl?.text ?? customMessage)
        setActions(prev => prev.map(a =>
            a.id === respondingTo.action.id
                ? { ...a, status: respondingTo.type === "validate" ? "validated" : "cancelled", respondedAt: "À l'instant", responseMessage: message }
                : a
        ))
        setRespondingTo(null)
        setCustomMessage("")
        setSelectedTemplate("confirm")
        setSelectedIds(prev => {
            const next = new Set(prev)
            next.delete(respondingTo.action.id)
            return next
        })
    }

    const handleBulkAction = (type: "validate" | "cancel") => {
        const message = "Action effectuée en lot."
        setActions(prev => prev.map(a =>
            selectedIds.has(a.id) && a.status === "pending"
                ? { ...a, status: type === "validate" ? "validated" : "cancelled", respondedAt: "À l'instant", responseMessage: message }
                : a
        ))
        setSelectedIds(new Set())
    }

    const toggleSelection = (id: number) => {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const tabList: { id: ActionTab; label: string; count?: number }[] = [
        { id: "pending", label: "En attente", count: pending.length },
        { id: "validated", label: "Validées", count: validated.length },
        { id: "cancelled", label: "Annulées", count: cancelled.length },
        { id: "priorities", label: "⚙ Priorités des flux" },
    ]

    const displayedActions = activeTab === "priorities" ? [] : actions.filter(a => {
        const matchesTab = a.status === activeTab
        const matchesSearch = searchQuery === "" ||
            a.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.userPhone.includes(searchQuery)
        const matchesPriority = priorityFilter === "all" || a.priority === priorityFilter
        const matchesFlow = flowFilter === "all" || a.flowId === Number(flowFilter)

        return matchesTab && matchesSearch && matchesPriority && matchesFlow
    })

    const totalPages = Math.ceil(displayedActions.length / itemsPerPage)
    const paginatedActions = displayedActions.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const toggleAll = () => {
        if (selectedIds.size === paginatedActions.length) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(paginatedActions.map(a => a.id)))
        }
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Actions Utilisateur" subtitle="Traitez les demandes entrantes et gérez les priorités" />

            <div className="flex-1 p-6 space-y-5">
                {/* Filters and Search */}
                <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher par nom, téléphone ou résumé..."
                            className="pl-9"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                        <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as Priority | "all")}>
                            <SelectTrigger className="w-35 h-9 text-xs border-border">
                                <span className="flex items-center gap-2"><Filter className="w-3 h-3 text-muted-foreground" /> Priorité</span>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Toutes</SelectItem>
                                <SelectItem value="haute">
                                    <span className="text-red-500 font-medium">Haute</span>
                                </SelectItem>
                                <SelectItem value="normale">
                                    <span className="text-amber-500 font-medium">Normale</span>
                                </SelectItem>
                                <SelectItem value="basse">
                                    <span className="text-blue-500 font-medium">Basse</span>
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={flowFilter.toString()} onValueChange={(v) => setFlowFilter(v === "all" ? "all" : Number(v))}>
                            <SelectTrigger className="w-40 h-9 text-xs">
                                <span className="flex items-center gap-2"><Zap className="w-3 h-3" /> Flux</span>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les flux</SelectItem>
                                {flows.map(f => (
                                    <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {(searchQuery || priorityFilter !== "all" || flowFilter !== "all") && (
                            <Button variant="ghost" size="sm" className="h-9 px-2 text-xs text-muted-foreground" onClick={() => {
                                setSearchQuery("")
                                setPriorityFilter("all")
                                setFlowFilter("all")
                            }}>
                                <X className="w-3 h-3 mr-1" /> Effacer
                            </Button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 border-b">
                    {tabList.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                                activeTab === tab.id
                                    ? "border-primary text-primary font-bold"
                                    : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {tab.label}
                            {tab.count !== undefined && tab.count > 0 && (
                                <span className={`text-[10px] rounded-full px-1.5 py-0.5 font-bold ${
                                    activeTab === tab.id
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground"
                                }`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Priorities Tab */}
                {activeTab === "priorities" && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">Définissez la priorité de chaque flux chatbot. Elle sera automatiquement attribuée aux actions entrantes.</p>
                        </div>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <Zap className="w-4 h-4" />
                                    Priorité par flux
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y">
                                    {flowPriorities.map((flow) => {
                                        const PriorityIcon = priorityConfig[flow.priority].icon
                                        return (
                                            <div key={flow.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/20">
                                                <GripVertical className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium">{flow.name}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {actions.filter(a => a.flowId === flow.id).length} action(s) traitée(s)
                                                    </p>
                                                </div>
                                                <div className={`flex items-center gap-1.5 w-24 ${priorityConfig[flow.priority].className}`}>
                                                    <PriorityIcon className="w-3.5 h-3.5" />
                                                    <span className="text-xs font-medium">{priorityConfig[flow.priority].label}</span>
                                                </div>
                                                <Select
                                                    value={flow.priority}
                                                    onValueChange={v => setFlowPriorities(prev => prev.map(f => f.id === flow.id ? { ...f, priority: v as Priority } : f))}
                                                >
                                                    <SelectTrigger className="w-36 h-8 text-xs">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="haute">
                                                            <span className="flex items-center gap-2 text-red-600">
                                                                <Flame className="w-3.5 h-3.5" /> Haute priorité
                                                            </span>
                                                        </SelectItem>
                                                        <SelectItem value="normale">
                                                            <span className="flex items-center gap-2 text-yellow-600">
                                                                <Minus className="w-3.5 h-3.5" /> Normale
                                                            </span>
                                                        </SelectItem>
                                                        <SelectItem value="basse">
                                                            <span className="flex items-center gap-2 text-sky-600">
                                                                <TrendingDown className="w-3.5 h-3.5" /> Basse priorité
                                                            </span>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-3 gap-3 text-sm">
                            {(["haute", "normale", "basse"] as Priority[]).map(p => {
                                const cfg = priorityConfig[p]
                                const Icon = cfg.icon
                                return (
                                    <div key={p} className={`flex items-center gap-3 p-3 rounded-lg border ${cfg.badge} border-current/20`}>
                                        <Icon className={`w-5 h-5 ${cfg.className} shrink-0`} />
                                        <div>
                                            <p className="font-medium">{cfg.label}</p>
                                            <p className="text-xs opacity-80">{flowPriorities.filter(f => f.priority === p).length} flux</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Action Lists: pending, validated, cancelled */}
                {activeTab !== "priorities" && (
                    <div className="space-y-4">
                        {/* Bulk Action Bar */}
                        {displayedActions.length > 0 && (
                            <div className="flex items-center justify-between p-2 pl-4 bg-muted/30 border rounded-lg animate-in fade-in slide-in-from-top-1 duration-200">
                                <div className="flex items-center gap-3">
                                    <button onClick={toggleAll} className="text-muted-foreground hover:text-foreground transition-colors">
                                        {selectedIds.size === paginatedActions.length && paginatedActions.length > 0 ? (
                                            <CheckSquare className="w-5 h-5 text-primary" />
                                        ) : (
                                            <Square className="w-5 h-5" />
                                        )}
                                    </button>
                                    <span className="text-sm font-medium">
                                        {selectedIds.size} {selectedIds.size === 1 ? "élément sélectionné" : "éléments sélectionnés"}
                                    </span>
                                </div>
                                {selectedIds.size > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            className="h-8 gap-1.5"
                                            onClick={() => handleBulkAction("validate")}
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            Valider
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 gap-1.5 text-destructive border-destructive/20 hover:bg-destructive/5"
                                            onClick={() => handleBulkAction("cancel")}
                                        >
                                            <XCircle className="w-3.5 h-3.5" />
                                            Annuler
                                        </Button>
                                        <Separator orientation="vertical" className="h-6 mx-1" />
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                            onClick={() => setSelectedIds(new Set())}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {displayedActions.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground">
                                <Ticket className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                <p className="text-sm">
                                    {activeTab === "pending" ? "Aucune action en attente" :
                                     activeTab === "validated" ? "Aucune action validée" : "Aucune action annulée"}
                                </p>
                            </div>
) : (
                            <>
                                <div className="grid gap-3">
                                    {paginatedActions.map(action => {
                                        const pCfg = priorityConfig[action.priority]
                                        const PIcon = pCfg.icon
                                        const isSelected = selectedIds.has(action.id)

                                        return (
                                            <Card key={action.id} className={`hover:shadow-sm transition-all border-border ${
                                                isSelected ? "ring-1 ring-primary bg-primary/5" : ""
                                            }`}>
                                                <CardContent className="p-4 flex gap-4">
                                                    {/* Checkbox for Bulk Actions */}
                                                    {(action.status === "pending" || (activeTab as string) !== "priorities") && (
                                                        <div className="pt-0.5">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    toggleSelection(action.id)
                                                                }}
                                                                className="text-muted-foreground hover:text-foreground transition-colors"
                                                            >
                                                                {isSelected ? (
                                                                    <CheckSquare className="w-5 h-5 text-primary" />
                                                                ) : (
                                                                    <Square className="w-5 h-5 opacity-40 hover:opacity-100" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="flex flex-1 items-start gap-4 min-w-0">
                                                        {/* Priority indicator */}
                                                        <div className={`mt-0.5 size-9 rounded-lg flex items-center justify-center shrink-0 ${pCfg.badge}`}>
                                                            <PIcon className={`w-4 h-4 ${pCfg.className}`} />
                                                        </div>

                                                        <div className="flex-1 min-w-0 space-y-2">
                                                            {/* Header */}
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div>
                                                                    <div className="flex items-center gap-2 flex-wrap">
                                                                        <p className="font-medium text-sm">{action.userName}</p>
                                                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                                            <Phone className="w-3 h-3" />{action.userPhone}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                                            <Zap className="w-3 h-3" />{action.flowName}
                                                                        </span>
                                                                        <span className={`flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded-full ${pCfg.badge}`}>
                                                                            <PIcon className="w-2.5 h-2.5" />
                                                                            {pCfg.label}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" />
                                                                    {action.receivedAt}
                                                                </span>
                                                            </div>

                                                            {/* Summary */}
                                                            <p className="text-sm">{action.summary}</p>
                                                </div>

                                                {/* Response message if handled */}
                                                {action.responseMessage && (
                                                    <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground border-l-2 border-border">
                                                        <p className="font-medium mb-1 text-foreground">Message envoyé • {action.respondedAt}</p>
                                                        <p>{action.responseMessage}</p>
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                {action.status === "pending" && (
                                                    <div className="flex gap-2 pt-1">
                                                        <Button
                                                            size="sm"
                                                            className="gap-1.5"
                                                            onClick={() => setRespondingTo({ action, type: "validate" })}
                                                        >
                                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                                            Valider & Répondre
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="gap-1.5 text-destructive hover:text-destructive"
                                                            onClick={() => setRespondingTo({ action, type: "cancel" })}
                                                        >
                                                            <XCircle className="w-3.5 h-3.5" />
                                                            Annuler & Répondre
                                                        </Button>
                                                    </div>
                                                )}

                                                {action.status !== "pending" && (
                                                    <div className="flex items-center gap-2 pt-1">
                                                        <span className={`flex items-center gap-1 text-xs font-medium ${action.status === "validated" ? "text-green-600" : "text-red-600"}`}>
                                                            {action.status === "validated" ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                                            {action.status === "validated" ? "Validée" : "Annulée"} • {action.respondedAt}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )})}
                                </div>

                                {/* Pagination Controls */}
                                {totalPages > 1 && (
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4 border-t border-border mt-2">
                                        <p className="text-xs text-muted-foreground order-2 md:order-1">
                                            Affichage de <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à <span className="font-medium">{Math.min(currentPage * itemsPerPage, displayedActions.length)}</span> sur <span className="font-medium">{displayedActions.length}</span> actions
                                        </p>
                                        <div className="flex items-center gap-1 order-1 md:order-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => setCurrentPage(1)}
                                                disabled={currentPage === 1}
                                            >
                                                <ChevronFirst className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                disabled={currentPage === 1}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </Button>
                                            
                                            <div className="flex items-center gap-1 px-2">
                                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                    let pageNum = currentPage;
                                                    if (totalPages <= 5) pageNum = i + 1;
                                                    else if (currentPage <= 3) pageNum = i + 1;
                                                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                                    else pageNum = currentPage - 2 + i;

                                                    return (
                                                        <Button
                                                            key={pageNum}
                                                            variant={currentPage === pageNum ? "default" : "outline"}
                                                            size="icon"
                                                            className="h-8 w-8 text-xs"
                                                            onClick={() => setCurrentPage(pageNum)}
                                                        >
                                                            {pageNum}
                                                        </Button>
                                                    )
                                                })}
                                            </div>

                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                disabled={currentPage === totalPages}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => setCurrentPage(totalPages)}
                                                disabled={currentPage === totalPages}
                                            >
                                                <ChevronLast className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Response Modal */}
            {respondingTo && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setRespondingTo(null)}>
                    <div className="bg-background rounded-xl shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b">
                            <div>
                                <p className="font-semibold flex items-center gap-2">
                                    {respondingTo.type === "validate"
                                        ? <><CheckCircle2 className="w-4 h-4 text-green-600" /> Valider l'action</>
                                        : <><XCircle className="w-4 h-4 text-red-600" /> Annuler l'action</>
                                    }
                                </p>
                                <p className="text-xs text-muted-foreground">{respondingTo.action.userName} · {respondingTo.action.summary}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setRespondingTo(null)}><X className="w-4 h-4" /></Button>
                        </div>

                        <div className="p-4 space-y-4">
                            <div className="space-y-2">
                                <p className="text-sm font-medium">Choisir un modèle de réponse</p>
                                <div className="space-y-1.5">
                                    {templateMessages.map(tpl => (
                                        <button
                                            key={tpl.id}
                                            onClick={() => {
                                                setSelectedTemplate(tpl.id)
                                                if (tpl.id !== "custom") setCustomMessage(tpl.text)
                                            }}
                                            className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                                                selectedTemplate === tpl.id
                                                    ? "border-primary bg-primary/5"
                                                    : "border-border hover:bg-muted"
                                            }`}
                                        >
                                            <p className="font-medium text-xs mb-0.5 flex items-center gap-1.5">
                                                {tpl.id === "custom" ? <MessageSquare className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                                                {tpl.label}
                                            </p>
                                            {tpl.text && <p className="text-muted-foreground text-xs line-clamp-2">{tpl.text}</p>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <p className="text-sm font-medium">Message à envoyer</p>
                                <Textarea
                                    rows={4}
                                    value={selectedTemplate === "custom" ? customMessage : (templateMessages.find(t => t.id === selectedTemplate)?.text ?? "")}
                                    onChange={e => {
                                        if (selectedTemplate === "custom") setCustomMessage(e.target.value)
                                        else {
                                            setSelectedTemplate("custom")
                                            setCustomMessage(e.target.value)
                                        }
                                    }}
                                    placeholder="Écrivez ou modifiez votre message..."
                                />
                                <p className="text-xs text-muted-foreground">{"Utilisez {{1}} pour le nom du contact, {{2}} pour d'autres variables."}</p>
                            </div>
                        </div>

                        <div className="flex gap-2 p-4 border-t">
                            <Button variant="outline" className="flex-1" onClick={() => setRespondingTo(null)}>Annuler</Button>
                            <Button
                                className={`flex-1 gap-2 ${respondingTo.type === "cancel" ? "bg-destructive hover:bg-destructive/90" : ""}`}
                                onClick={handleRespond}
                                disabled={!customMessage && !templateMessages.find(t => t.id === selectedTemplate && t.id !== "custom")?.text}
                            >
                                <Send className="w-3.5 h-3.5" />
                                {respondingTo.type === "validate" ? "Valider & Envoyer" : "Annuler & Envoyer"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
