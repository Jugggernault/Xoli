"use client"

import { useState, useEffect } from "react"
import { useMutation, useQuery, useAction } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    FileText, Pencil, Trash2, Copy,
    CheckCircle2, Clock, XCircle, Smartphone, AlignLeft,
    Hash, Type, ChevronRight, X, PauseCircle,
    AlertCircle, Loader2
} from "lucide-react"
import { SearchIcon } from "@/components/ui/search"
import { PlusIcon } from "@/components/ui/plus"
import { EyeIcon } from "@/components/ui/eye"
import { RefreshCWIcon } from "@/components/ui/refresh-cw"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import type { Id, Doc } from "@/convex/_generated/dataModel"
import { CardSkeleton } from "@/components/ui/skeletons"

type TemplateCategory = "marketing" | "utility" | "authentication"
type TemplateStatus = "draft" | "approved" | "pending" | "rejected" | "paused"

const categoryLabels: Record<TemplateCategory, { label: string; color: string }> = {
    marketing: { label: "Marketing", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
    utility: { label: "Utilitaire", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    authentication: { label: "Authentification", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
}

const statusConfig: Record<TemplateStatus, { label: string; icon: React.ElementType; className: string }> = {
    draft: { label: "Brouillon", icon: FileText, className: "text-muted-foreground" },
    approved: { label: "Approuvé", icon: CheckCircle2, className: "text-green-600" },
    pending: { label: "En attente", icon: Clock, className: "text-yellow-600" },
    rejected: { label: "Rejeté", icon: XCircle, className: "text-red-600" },
    paused: { label: "En pause", icon: PauseCircle, className: "text-orange-600" },
}

const VARIABLE_RE = /\{\{(\d+)\}\}/g

function extractVarIndices(text: string): number[] {
    return [...new Set([...text.matchAll(/\{\{(\d+)\}\}/g)].map(m => parseInt(m[1], 10)))].sort((a, b) => a - b)
}

function escapeHtml(str: string): string {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;")
}

function WhatsAppPreview({ body, header, footer }: { body: string; header?: string; footer?: string }) {
    const escaped = escapeHtml(body)
    const styled = escaped.replace(/\*(.+?)\*/g, "<strong>$1</strong>").replace(/\{\{(\d+)\}\}/g, '<span class="bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 px-0.5 rounded text-xs font-mono">{{$1}}</span>')
    return (
        <div className="bg-[#e9ddd4] dark:bg-[#1a1a2e] rounded-xl p-3 min-h-24">
            <div className="max-w-xs mx-auto">
                <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm overflow-hidden">
                    {header && (
                        <div className="bg-muted/60 px-3 pt-3 pb-1">
                            <p className="text-xs font-semibold text-foreground">{header}</p>
                        </div>
                    )}
                    <div className="px-3 py-2">
                        <p className="text-sm text-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: styled }} />
                    </div>
                    {footer && (
                        <div className="px-3 pb-2">
                            <p className="text-xs text-muted-foreground">{footer}</p>
                        </div>
                    )}
                    <p className="text-right text-[10px] text-muted-foreground px-3 pb-1.5">12:34 ✓✓</p>
                </div>
            </div>
        </div>
    )
}

export default function TemplatesPage() {
    const { data: session } = authClient.useSession()
    const orgProfile = useQuery(api.queries.getMyOrgProfile)

    const [search, setSearch] = useState("")
    const [filterCategory, setFilterCategory] = useState<string>("all")
    const [filterStatus, setFilterStatus] = useState<string>("all")
    const [showBuilder, setShowBuilder] = useState(false)
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)

    // Builder state
    const [editingTemplateId, setEditingTemplateId] = useState<Id<"templates"> | null>(null)
    const [tplName, setTplName] = useState("")
    const [tplCategory, setTplCategory] = useState<TemplateCategory>("utility")
    const [tplHeader, setTplHeader] = useState("")
    const [tplBody, setTplBody] = useState("")
    const [tplFooter, setTplFooter] = useState("")
    const [tplLanguage, setTplLanguage] = useState("fr")
    const [tplBodySamples, setTplBodySamples] = useState<string[]>([])
    const [tplHeaderSamples, setTplHeaderSamples] = useState<string[]>([])

    // Async operation state
    const [submitting, setSubmitting] = useState(false)
    const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set())
    const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())

    const templates = useQuery(
        api.templates.listTemplates,
        orgProfile?._id
            ? {
                orgId: orgProfile._id,
                search,
                category: filterCategory === "all" ? undefined : (filterCategory as TemplateCategory),
                status: filterStatus === "all" ? undefined : (filterStatus as TemplateStatus),
            }
            : "skip"
    )
    const createTemplate = useMutation(api.templates.createTemplate)
    const updateTemplate = useMutation(api.templates.updateTemplate)
    const submitTemplate = useAction(api.templates.submitTemplate)
    const submitExistingTemplate = useAction(api.templates.submitExistingTemplate)
    const syncTemplate = useAction(api.templates.syncTemplate)
    const deleteTemplate = useAction(api.templates.deleteTemplate)

    useEffect(() => {
        const indices = extractVarIndices(tplBody)
        setTplBodySamples(prev => indices.map((_, i) => prev[i] ?? ""))
    }, [tplBody])

    useEffect(() => {
        const indices = extractVarIndices(tplHeader)
        setTplHeaderSamples(prev => indices.map((_, i) => prev[i] ?? ""))
    }, [tplHeader])

    const normalizedTemplates = ((templates ?? []) as Doc<"templates">[]).map((tpl) => ({
        ...tpl,
        category: tpl.category.toLowerCase() as TemplateCategory,
    }))

    const selectedTemplate = normalizedTemplates.find((tpl) => tpl._id === selectedTemplateId) ?? null

    function resetBuilder() {
        setTplName(""); setTplHeader(""); setTplBody(""); setTplFooter("")
        setTplCategory("utility"); setTplLanguage("fr")
        setTplBodySamples([]); setTplHeaderSamples([])
        setEditingTemplateId(null)
        setShowBuilder(false)
    }

    function openNewBuilder() {
        resetBuilder()
        setShowBuilder(true)
    }

    function openBuilderForEdit(id: Id<"templates">) {
        const tpl = normalizedTemplates.find(t => t._id === id)
        if (!tpl) return
        let parsed: { header?: string | null; body?: string; footer?: string | null } = {}
        try { parsed = JSON.parse(tpl.componentsJson) } catch { /* keep defaults */ }
        setTplName(tpl.name)
        setTplCategory(tpl.category)
        setTplHeader(parsed.header || "")
        setTplBody(parsed.body || tpl.bodyText)
        setTplFooter(parsed.footer || "")
        setTplLanguage(tpl.language)
        setEditingTemplateId(id)
        setSelectedTemplateId(null)
        setShowBuilder(true)
    }

    async function handleSaveDraft() {
        if (!orgProfile?._id || !session?.user?.id || !tplName || !tplBody) return
        try {
            if (editingTemplateId) {
                await updateTemplate({
                    templateId: editingTemplateId,
                    name: tplName,
                    language: tplLanguage,
                    category: tplCategory,
                    header: tplHeader || undefined,
                    bodyText: tplBody,
                    footer: tplFooter || undefined,
                })
                toast.success("Brouillon mis à jour")
            } else {
                const id = await createTemplate({
                    orgId: orgProfile._id,
                    name: tplName,
                    language: tplLanguage,
                    category: tplCategory,
                    header: tplHeader || undefined,
                    bodyText: tplBody,
                    footer: tplFooter || undefined,
                    createdByBetterAuthUserId: session.user.id,
                })
                setSelectedTemplateId(id)
                toast.success("Brouillon enregistré")
            }
            resetBuilder()
        } catch {
            toast.error("Impossible d'enregistrer le brouillon")
        }
    }

    async function handleSubmit() {
        if (!orgProfile?._id || !session?.user?.id || !tplName || !tplBody) return
        setSubmitting(true)
        try {
            if (editingTemplateId) {
                await submitExistingTemplate({
                    templateId: editingTemplateId,
                    name: tplName,
                    language: tplLanguage,
                    category: tplCategory,
                    header: tplHeader || undefined,
                    bodyText: tplBody,
                    footer: tplFooter || undefined,
                    headerSamples: tplHeaderSamples.some(Boolean) ? tplHeaderSamples : undefined,
                    bodySamples: tplBodySamples.some(Boolean) ? tplBodySamples : undefined,
                })
                setSelectedTemplateId(editingTemplateId)
            } else {
                const id = await submitTemplate({
                    orgId: orgProfile._id,
                    name: tplName,
                    language: tplLanguage,
                    category: tplCategory,
                    header: tplHeader || undefined,
                    bodyText: tplBody,
                    footer: tplFooter || undefined,
                    createdByBetterAuthUserId: session.user.id,
                    headerSamples: tplHeaderSamples.some(Boolean) ? tplHeaderSamples : undefined,
                    bodySamples: tplBodySamples.some(Boolean) ? tplBodySamples : undefined,
                })
                setSelectedTemplateId(id)
            }
            toast.success("Modèle soumis pour approbation Meta")
            resetBuilder()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erreur lors de la soumission")
        } finally {
            setSubmitting(false)
        }
    }

    async function handleSync(templateId: Id<"templates">) {
        setSyncingIds(prev => new Set([...prev, templateId]))
        try {
            await syncTemplate({ templateId })
            toast.success("Statut synchronisé")
        } catch {
            toast.error("Impossible de synchroniser")
        } finally {
            setSyncingIds(prev => { const s = new Set(prev); s.delete(templateId); return s })
        }
    }

    async function handleDeleteTemplate(templateId: Id<"templates">) {
        setDeletingIds(prev => new Set([...prev, templateId]))
        try {
            await deleteTemplate({ templateId })
            if (selectedTemplateId === templateId) setSelectedTemplateId(null)
            toast.success("Modèle supprimé")
        } catch {
            toast.error("Impossible de supprimer le modèle")
        } finally {
            setDeletingIds(prev => { const s = new Set(prev); s.delete(templateId); return s })
        }
    }

    const insertVariable = () => {
        const vars = [...tplBody.matchAll(VARIABLE_RE)].map(m => parseInt(m[1]))
        const next = vars.length > 0 ? Math.max(...vars) + 1 : 1
        setTplBody(prev => prev + `{{${next}}}`)
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Modèles de Messages" subtitle="Créez et gérez vos templates HSM WhatsApp Business" />

            <div className="flex-1 p-6 space-y-5">
                {/* Header actions */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex gap-2 flex-1 flex-wrap">
                        <div className="relative flex-1 min-w-48">
                            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Rechercher un modèle..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v || "all")}>
                            <SelectTrigger className="w-40"><SelectValue placeholder="Catégorie" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Toutes catégories</SelectItem>
                                <SelectItem value="marketing">Marketing</SelectItem>
                                <SelectItem value="utility">Utilitaire</SelectItem>
                                <SelectItem value="authentication">Authentification</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v || "all")}>
                            <SelectTrigger className="w-40"><SelectValue placeholder="Statut" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous statuts</SelectItem>
                                <SelectItem value="approved">Approuvé</SelectItem>
                                <SelectItem value="pending">En attente</SelectItem>
                                <SelectItem value="rejected">Rejeté</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={openNewBuilder}>
                        <PlusIcon size={16} className="mr-2" />
                        Nouveau modèle
                    </Button>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3">
                    {templates === undefined
                        ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={1} />)
                        : [
                            { label: "Approuvés", count: normalizedTemplates.filter(t => t.status === "approved").length, color: "text-green-600" },
                            { label: "En attente", count: normalizedTemplates.filter(t => t.status === "pending").length, color: "text-yellow-600" },
                            { label: "Rejetés", count: normalizedTemplates.filter(t => t.status === "rejected").length, color: "text-red-600" },
                        ].map(s => (
                            <Card key={s.label} className="p-4 hover:shadow-sm transition-shadow">
                                <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                            </Card>
                        ))
                    }
                </div>

                {/* Template list */}
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {templates === undefined
                        ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={4} />)
                        : normalizedTemplates.map((tpl) => {
                        const cat = categoryLabels[tpl.category]
                        const status = statusConfig[tpl.status as TemplateStatus]
                        const StatusIcon = status.icon
                        const isDeleting = deletingIds.has(tpl._id)
                        const isSyncing = syncingIds.has(tpl._id)
                        return (
                            <Card key={tpl._id} className="flex flex-col hover:shadow-md transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="font-mono text-sm font-semibold truncate">{tpl.name}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">{new Date(tpl.updatedAt).toLocaleDateString("fr-FR")} · {tpl.language.toUpperCase()}</p>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <Button variant="ghost" size="icon" className="size-7" onClick={() => { setSelectedTemplateId(tpl._id); setShowBuilder(false) }}>
                                                <EyeIcon size={14} />
                                            </Button>
                                            {(tpl.status === "pending" || tpl.status === "approved") && (
                                                <Button variant="ghost" size="icon" className="size-7" disabled={isSyncing} onClick={() => void handleSync(tpl._id)}>
                                                    {isSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCWIcon size={14} />}
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="size-7" disabled={tpl.status !== "draft"} onClick={() => tpl.status === "draft" && openBuilderForEdit(tpl._id)}>
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="size-7 text-destructive hover:text-destructive" disabled={isDeleting} onClick={() => void handleDeleteTemplate(tpl._id)}>
                                                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.color}`}>{cat.label}</span>
                                        <span className={`flex items-center gap-1 text-xs ${status.className}`}>
                                            <StatusIcon className="w-3 h-3" />
                                            {status.label}
                                        </span>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-0 flex-1 flex flex-col gap-3">
                                    <p className="text-sm text-muted-foreground line-clamp-3 flex-1">{tpl.bodyText}</p>
                                    {tpl.rejectionReason && (
                                        <div className="flex items-start gap-1.5 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded-md">
                                            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                            <span className="line-clamp-2">{tpl.rejectionReason}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                                        <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{[...tpl.bodyText.matchAll(VARIABLE_RE)].length} variable(s)</span>
                                        <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => { setSelectedTemplateId(tpl._id); setShowBuilder(false) }}>
                                            Aperçu <ChevronRight className="w-3 h-3 ml-1" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>

            {/* Preview Panel */}
            {selectedTemplate && !showBuilder && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedTemplateId(null)}>
                    <div className="bg-background rounded-xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b">
                            <div>
                                <p className="font-mono font-semibold">{selectedTemplate.name}</p>
                                <p className="text-xs text-muted-foreground capitalize">{selectedTemplate.category} · {selectedTemplate.language.toUpperCase()}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedTemplateId(null)}><X className="w-4 h-4" /></Button>
                        </div>
                        <div className="p-4 space-y-4">
                            {selectedTemplate.rejectionReason && (
                                <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-xs font-medium text-red-600">Motif de rejet</p>
                                        <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">{selectedTemplate.rejectionReason}</p>
                                    </div>
                                </div>
                            )}
                            <WhatsAppPreview body={selectedTemplate.bodyText} />
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Corps du message</p>
                                <p className="bg-muted p-3 rounded-lg font-mono text-xs whitespace-pre-wrap">{selectedTemplate.bodyText}</p>
                            </div>
                        </div>
                        <div className="flex gap-2 p-4 border-t">
                            <Button variant="outline" className="flex-1" onClick={() => setSelectedTemplateId(null)}>Fermer</Button>
                            {selectedTemplate.status === "draft" && (
                                <Button className="flex-1" onClick={() => openBuilderForEdit(selectedTemplate._id)}>
                                    <Pencil className="w-3.5 h-3.5 mr-2" />
                                    Modifier
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Template Builder Drawer */}
            {showBuilder && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={resetBuilder}>
                    <div className="bg-background rounded-t-xl sm:rounded-xl shadow-xl w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-background z-10">
                            <div>
                                <p className="font-semibold">{editingTemplateId ? "Modifier le brouillon" : "Nouveau modèle de message"}</p>
                                <p className="text-xs text-muted-foreground">{editingTemplateId ? "Mettez à jour votre brouillon avant de le soumettre" : "Enregistrez en brouillon ou soumettez directement à Meta"}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={resetBuilder}><X className="w-4 h-4" /></Button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-0 divide-x">
                            {/* Form */}
                            <div className="p-4 space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>Nom du modèle</Label>
                                        <Input placeholder="ex: confirmation_rdv" value={tplName} onChange={e => setTplName(e.target.value.toLowerCase().replace(/\s/g, "_"))} />
                                        <p className="text-xs text-muted-foreground">Minuscules, underscore uniquement</p>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Catégorie</Label>
                                        <Select value={tplCategory} onValueChange={v => setTplCategory(v as TemplateCategory)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="utility">Utilitaire</SelectItem>
                                                <SelectItem value="marketing">Marketing</SelectItem>
                                                <SelectItem value="authentication">Authentification</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="flex items-center gap-1.5"><Type className="w-3.5 h-3.5" /> En-tête (optionnel)</Label>
                                    <Input placeholder="Titre ou en-tête du message" value={tplHeader} onChange={e => setTplHeader(e.target.value)} />
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label className="flex items-center gap-1.5"><AlignLeft className="w-3.5 h-3.5" /> Corps *</Label>
                                        <Button type="button" variant="outline" size="sm" onClick={insertVariable} className="h-6 text-xs px-2">
                                            <Hash className="w-3 h-3 mr-1" />
                                            {'{{n}}'}
                                        </Button>
                                    </div>
                                    <Textarea
                                        placeholder="Bonjour {{1}}, votre commande {{2}} est confirmée..."
                                        rows={5}
                                        value={tplBody}
                                        onChange={e => setTplBody(e.target.value)}
                                    />
                                    <p className="text-xs text-muted-foreground">{"Utilisez *texte* pour le gras. Les variables sont numérotées {{1}}, {{2}}…"}</p>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="flex items-center gap-1.5"><AlignLeft className="w-3.5 h-3.5" /> Pied de page (optionnel)</Label>
                                    <Input placeholder="ex: Répondez STOP pour vous désabonner" value={tplFooter} onChange={e => setTplFooter(e.target.value)} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Langue</Label>
                                    <Select value={tplLanguage} onValueChange={(v) => setTplLanguage(v || "fr")}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="fr">Français</SelectItem>
                                            <SelectItem value="en">Anglais</SelectItem>
                                            <SelectItem value="yo">Yoruba</SelectItem>
                                            <SelectItem value="fon">Fon</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {(tplBodySamples.length > 0 || tplHeaderSamples.length > 0) && (
                                    <div className="space-y-2 pt-1 border-t">
                                        <Label className="flex items-center gap-1.5 text-xs pt-2">
                                            <Hash className="w-3.5 h-3.5" /> Exemples de variables <span className="text-muted-foreground font-normal">(requis par Meta)</span>
                                        </Label>
                                        <div className="space-y-2">
                                            {tplHeaderSamples.map((val, i) => (
                                                <div key={`h${i}`} className="flex items-center gap-2">
                                                    <span className="text-xs font-mono text-muted-foreground w-20 shrink-0">En-tête {`{{${i + 1}}}`}</span>
                                                    <Input
                                                        placeholder="Valeur exemple"
                                                        value={val}
                                                        onChange={e => setTplHeaderSamples(prev => { const arr = [...prev]; arr[i] = e.target.value; return arr })}
                                                        className="h-7 text-xs"
                                                    />
                                                </div>
                                            ))}
                                            {tplBodySamples.map((val, i) => (
                                                <div key={`b${i}`} className="flex items-center gap-2">
                                                    <span className="text-xs font-mono text-muted-foreground w-20 shrink-0">Corps {`{{${i + 1}}}`}</span>
                                                    <Input
                                                        placeholder="Valeur exemple"
                                                        value={val}
                                                        onChange={e => setTplBodySamples(prev => { const arr = [...prev]; arr[i] = e.target.value; return arr })}
                                                        className="h-7 text-xs"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Preview */}
                            <div className="p-4 space-y-3 bg-muted/20">
                                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                    <Smartphone className="w-4 h-4" />
                                    Aperçu
                                </div>
                                <WhatsAppPreview
                                    body={tplBody || "Votre message apparaîtra ici..."}
                                    header={tplHeader || undefined}
                                    footer={tplFooter || undefined}
                                />
                                {tplBody && (
                                    <div className="text-xs text-muted-foreground">
                                        <span className="font-medium">{[...tplBody.matchAll(VARIABLE_RE)].length}</span> variable(s) · <span className="font-medium">{tplBody.length}</span> caractères
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2 p-4 border-t sticky bottom-0 bg-background">
                            <Button variant="outline" className="flex-1" onClick={resetBuilder}>Annuler</Button>
                            <Button variant="secondary" className="flex-1" disabled={!tplName || !tplBody} onClick={() => void handleSaveDraft()}>
                                Sauvegarder brouillon
                            </Button>
                            <Button className="flex-1" disabled={!tplName || !tplBody || submitting} onClick={() => void handleSubmit()}>
                                {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Soumettre pour approbation
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
