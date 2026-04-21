"use client"

import { useMemo, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, Smartphone, Share2, Power, Loader2 } from "lucide-react"
import { WorkflowIcon } from "@/components/ui/workflow"
import { MessageSquareIcon } from "@/components/ui/message-square"
import { api } from "@/convex/_generated/api"
import { toast } from "sonner"
import type { Id } from "@/convex/_generated/dataModel"
import { Skeleton } from "@/components/ui/skeleton"

export default function FlowsPage() {
    const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null)

    const profile = useQuery(api.queries.getMyOrgProfile)
    const flows = useQuery(
        api.flows.listPublishedCatalogFlows,
        profile?._id ? { orgId: profile._id } : "skip"
    )

    const setOrgFlowEnabled = useMutation(api.flows.setOrgFlowEnabled)

    const selectedFlow = useMemo(() => {
        if (!flows || flows.length === 0) return null
        if (selectedFlowId) return flows.find((f) => f._id === selectedFlowId) ?? flows[0]
        return flows[0]
    }, [flows, selectedFlowId])

    async function handleToggleFlow(flowId: Id<"flows">, enabled: boolean) {
        if (!profile?._id) return
        try {
            await setOrgFlowEnabled({ orgId: profile._id, flowId, enabled })
            if (enabled) toast.success("Flow activé — création WABA en cours…")
            else toast.success("Flow désactivé")
        } catch {
            toast.error("Impossible de modifier l'état du flux")
        }
    }

    const flowRows = flows ?? []
    const selectedPreview = selectedFlow?.categories[0] === "Booking" ? "/whatsapp_flow2.png" : "/whatsapp_flow1.png"

    return (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
            <TopNav title="Flux Automatisés" subtitle="Activez les parcours conversationnels pour vos clients" />

            {/* Horizontal Flows Scroll */}
            <div className="p-6 pb-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <WorkflowIcon size={20} className="text-primary" />
                        Catalogue de Flux
                    </h2>
                </div>

                <div className="flex gap-4 overflow-x-auto py-2 px-6 -mx-6 scrollbar-hide snap-x scroll-pl-6">
                    {flows === undefined
                        ? Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="min-w-[320px] snap-start border rounded-xl p-4 space-y-3">
                                <div className="flex justify-between">
                                    <Skeleton className="h-5 w-14 rounded-full" />
                                    <Skeleton className="h-5 w-16 rounded" />
                                </div>
                                <Skeleton className="h-5 w-48" />
                                <Skeleton className="h-3 w-full" />
                                <div className="grid grid-cols-2 gap-2">
                                    <Skeleton className="h-14 rounded-lg" />
                                    <Skeleton className="h-14 rounded-lg" />
                                </div>
                                <Skeleton className="h-8 w-full rounded" />
                            </div>
                        ))
                        : flowRows.length === 0
                            ? (
                                <div className="min-w-full py-8 text-center text-sm text-muted-foreground">
                                    Aucun flux disponible dans le catalogue.
                                </div>
                            )
                            : flowRows.map((flow) => (
                                <Card
                                    key={flow._id}
                                    className={`min-w-[320px] snap-start cursor-pointer transition-all duration-200 border-border ${selectedFlow?._id === flow._id
                                        ? 'ring-2 ring-primary bg-primary/5'
                                        : 'hover:border-primary/50'
                                        }`}
                                    onClick={() => setSelectedFlowId(flow._id)}
                                >
                                    <CardHeader className="p-4 pb-2">
                                        <div className="flex justify-between items-start">
                                            <Badge
                                                variant={flow.enabledForOrg ? 'default' : 'secondary'}
                                                className={flow.enabledForOrg ? 'bg-primary/20 text-primary hover:bg-primary/25' : ''}
                                            >
                                                {flow.enabledForOrg ? 'Actif' : 'Inactif'}
                                            </Badge>
                                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold bg-muted px-1.5 py-0.5 rounded">
                                                {flow.categories[0] ?? 'Général'}
                                            </span>
                                        </div>
                                        <CardTitle className="text-base mt-2 text-foreground font-semibold">{flow.name}</CardTitle>
                                        <CardDescription className="line-clamp-1 text-xs text-muted-foreground">
                                            {flow.description ?? "Aucune description"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0 space-y-3">
                                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                                            <div className="bg-muted p-2 rounded-lg text-center">
                                                <p className="text-muted-foreground uppercase font-bold text-[9px]">Déclencheurs</p>
                                                <p className="text-lg font-bold text-foreground">{flow.triggerCount}</p>
                                            </div>
                                            <div className="bg-muted p-2 rounded-lg text-center">
                                                <p className="text-muted-foreground uppercase font-bold text-[9px]">Taux de succès</p>
                                                <p className="text-lg font-bold text-foreground">
                                                    {flow.triggerCount > 0 ? Math.round((flow.completionCount / flow.triggerCount) * 100) : 0}%
                                                </p>
                                            </div>
                                        </div>

                                        {/* WABA ID status */}
                                        {flow.enabledForOrg && (
                                            <div className="text-[11px]">
                                                {flow.wabaFlowId ? (
                                                    <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                                                        ✓ WABA prêt
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                        Création WABA en cours…
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex gap-2">
                                            <Button
                                                variant={flow.enabledForOrg ? "outline" : "default"}
                                                size="sm"
                                                className="flex-1 text-xs h-8"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    void handleToggleFlow(flow._id as Id<"flows">, !flow.enabledForOrg)
                                                }}
                                            >
                                                <Power className="w-3 h-3 mr-1" />
                                                {flow.enabledForOrg ? "Désactiver" : "Activer"}
                                            </Button>
                                            <Button size="sm" variant={selectedFlow?._id === flow._id ? 'default' : 'secondary'} className="h-8 w-8 p-0">
                                                <ChevronRight className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                </div>
            </div>

            {/* Bottom Preview Section */}
            <div className="flex-1 bg-background border-t border-border flex flex-col overflow-hidden">
                <div className="px-6 py-4 flex justify-between items-center border-b border-border bg-card">
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <Smartphone className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm text-foreground">Aperçu WhatsApp</h3>
                            <p className="text-xs text-muted-foreground">Visualisez le flux : <span className="font-mono text-primary">{selectedFlow?.name ?? "Aucun"}</span></p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="text-xs gap-2 border-border">
                            <Share2 className="w-3.5 h-3.5" /> Partager
                        </Button>
                        <Button variant="secondary" size="sm" className="text-xs gap-2">
                            <MessageSquareIcon size={14} /> Logs
                        </Button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden flex justify-center bg-white">
                    {selectedFlow ? (
                        <img
                            src={selectedPreview}
                            alt="WhatsApp Flow Preview"
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                            Aucun flux disponible.
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    )
}


export default function FlowsPage() {
    const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null)

    const { data: session } = authClient.useSession()
    const profile = useQuery(api.queries.getMyOrgProfile)
    const flows = useQuery(
        api.flows.listOrgFlows,
        profile?._id ? { orgId: profile._id } : "skip"
    )

    const createFlow = useMutation(api.flows.createFlow)
    const setOrgFlowEnabled = useMutation(api.flows.setOrgFlowEnabled)
    const deleteFlow = useMutation(api.flows.deleteFlow)

    useEffect(() => {
        if (!selectedFlowId && flows && flows.length > 0) {
            setSelectedFlowId(flows[0]._id)
        }
    }, [flows, selectedFlowId])

    const selectedFlow = useMemo(() => {
        if (!flows || flows.length === 0) return null
        return flows.find((flow: { _id: Id<"flows"> }) => flow._id === selectedFlowId) ?? flows[0]
    }, [flows, selectedFlowId])

    async function handleCreateFlow() {
        if (!profile?._id || !session?.user?.id) return
        try {
            const flowId = await createFlow({
                orgId: profile._id,
                name: `Nouveau flux ${new Date().toLocaleDateString("fr-FR")}`,
                description: "Flux conversationnel a personnaliser",
                categories: ["Support"],
                flowJson: JSON.stringify({ version: 1, steps: [] }),
                createdByBetterAuthUserId: session.user.id,
            })
            setSelectedFlowId(flowId)
            toast.success("Nouveau flux cree")
        } catch {
            toast.error("Impossible de creer le flux")
        }
    }

    async function handleToggleFlow(flowId: Id<"flows">, enabled: boolean) {
        if (!profile?._id) return
        try {
            await setOrgFlowEnabled({ orgId: profile._id, flowId, enabled })
        } catch {
            toast.error("Impossible de modifier l'etat du flux")
        }
    }

    async function handleDelete(flowId: Id<"flows">) {
        if (!profile?._id) return
        try {
            await deleteFlow({ orgId: profile._id, flowId })
            if (selectedFlowId === flowId) setSelectedFlowId(null)
            toast.success("Flux supprime")
        } catch {
            toast.error("Impossible de supprimer le flux")
        }
    }

    const flowRows = flows ?? []
    const selectedPreview = selectedFlow?.categories[0] === "Booking" ? "/whatsapp_flow2.png" : "/whatsapp_flow1.png"

    return (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
            <TopNav title="Flux Automatisés" subtitle="Concevez et déployez des parcours conversationnels intelligents" />

            {/* Horizontal Flows Scroll */}
            <div className="p-6 pb-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <WorkflowIcon size={20} className="text-primary" />
                        Vos Flux
                    </h2>
                    <Button onClick={() => void handleCreateFlow()}>
                        <WorkflowIcon size={16} className="mr-2" />
                        Nouveau Flux
                    </Button>
                </div>

                <div className="flex gap-4 overflow-x-auto py-2 px-6 -mx-6 scrollbar-hide snap-x scroll-pl-6">
                    {flows === undefined
                        ? Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="min-w-[320px] snap-start border rounded-xl p-4 space-y-3">
                                <div className="flex justify-between">
                                    <Skeleton className="h-5 w-14 rounded-full" />
                                    <Skeleton className="h-5 w-16 rounded" />
                                </div>
                                <Skeleton className="h-5 w-48" />
                                <Skeleton className="h-3 w-full" />
                                <div className="grid grid-cols-2 gap-2">
                                    <Skeleton className="h-14 rounded-lg" />
                                    <Skeleton className="h-14 rounded-lg" />
                                </div>
                                <div className="flex gap-2">
                                    <Skeleton className="h-8 flex-1 rounded" />
                                    <Skeleton className="h-8 w-8 rounded" />
                                    <Skeleton className="h-8 w-8 rounded" />
                                </div>
                            </div>
                        ))
                        : flowRows.map((flow: { _id: Id<"flows">; name: string; description?: string; categories: string[]; enabledForOrg: boolean; agentEnabled: boolean; triggerCount: number; completionCount: number; isPublished: boolean; wabaFlowId?: string }) => (
                        <Card
                            key={flow._id}
                            className={`min-w-[320px] snap-start cursor-pointer transition-all duration-200 border-border ${selectedFlow?._id === flow._id
                                ? 'ring-2 ring-primary bg-primary/5'
                                : 'hover:border-primary/50'
                                }`}
                            onClick={() => setSelectedFlowId(flow._id)}
                        >
                            <CardHeader className="p-4 pb-2">
                                <div className="flex justify-between items-start">
                                    <Badge variant={flow.enabledForOrg ? 'default' : 'secondary'} className={flow.enabledForOrg ? 'bg-primary/20 text-primary hover:bg-primary/25' : ''}>
                                        {flow.enabledForOrg ? 'Actif' : 'Desactive'}
                                    </Badge>
                                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold bg-muted px-1.5 py-0.5 rounded">
                                        {flow.categories[0] ?? 'General'}
                                    </span>
                                </div>
                                <CardTitle className="text-base mt-2 text-foreground font-semibold">{flow.name}</CardTitle>
                                <CardDescription className="line-clamp-1 text-xs text-muted-foreground">
                                    {flow.description ?? "Aucune description"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
                                    <div className="bg-muted p-2 rounded-lg text-center">
                                        <p className="text-muted-foreground uppercase font-bold text-[9px]">Déclencheurs</p>
                                        <p className="text-lg font-bold text-foreground">{flow.triggerCount}</p>
                                    </div>
                                    <div className="bg-muted p-2 rounded-lg text-center">
                                        <p className="text-muted-foreground uppercase font-bold text-[9px]">Taux de succès</p>
                                        <p className="text-lg font-bold text-foreground">
                                            {flow.triggerCount > 0 ? Math.round((flow.completionCount / flow.triggerCount) * 100) : 0}%
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 text-xs h-8 border-border"
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            void handleToggleFlow(flow._id, !flow.enabledForOrg)
                                        }}
                                    >
                                        <Power className="w-3 h-3 mr-1" />
                                        {flow.enabledForOrg ? "Desactiver" : "Activer"}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8 w-8 p-0"
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            void handleDelete(flow._id)
                                        }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant={selectedFlow?._id === flow._id ? 'default' : 'secondary'} className="h-8 w-8 p-0">
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Bottom Preview Section */}
            <div className="flex-1 bg-background border-t border-border flex flex-col overflow-hidden">
                <div className="px-6 py-4 flex justify-between items-center border-b border-border bg-card">
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <Smartphone className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-sm text-foreground">Aperçu WhatsApp</h3>
                            <p className="text-xs text-muted-foreground">Visualisez le flux : <span className="font-mono text-primary">{selectedFlow?.name ?? "Aucun"}</span></p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="text-xs gap-2 border-border">
                            <Share2 className="w-3.5 h-3.5" /> Partager
                        </Button>
                        <Button variant="secondary" size="sm" className="text-xs gap-2">
                            <MessageSquareIcon size={14} /> Logs
                        </Button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden flex justify-center bg-white">
                    {/* The image now fills the entire vertical and horizontal space available below the header */}
                    {selectedFlow ? (
                        <img
                            src={selectedPreview}
                            alt="WhatsApp Flow Preview"
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">
                            Aucun flux configure.
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    )
}
