"use client"

import { useState } from "react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Workflow, Play, Pause, ChevronRight, MessageSquare, Clock, Users, ArrowRight, Smartphone, Share2, MoreHorizontal } from "lucide-react"

const flows = [
    {
        name: "Welcome & Onboarding",
        status: "Actif",
        type: "Onboarding",
        triggers: 124,
        completions: 112,
        preview: "/whatsapp_flow1.png",
        description: "Message de bienvenue pour les nouveaux clients avec collecte d'informations de base."
    },
    {
        name: "Prise de RDV Service",
        status: "Actif",
        type: "Booking",
        triggers: 45,
        completions: 38,
        preview: "/whatsapp_flow2.png",
        description: "Flux dynamique pour choisir un créneau et confirmer un rendez-vous technique."
    },
    {
        name: "Support Technique N1",
        status: "Brouillon",
        type: "Support",
        triggers: 0,
        completions: 0,
        preview: "/whatsapp_flow1.png",
        description: "Diagnostic automatique des problèmes courants avant transfert à un agent."
    },
    {
        name: "Enquête de Satisfaction",
        status: "Actif",
        type: "Feedback",
        triggers: 89,
        completions: 72,
        preview: "/whatsapp_flow2.png",
        description: "Sondage NPS envoyé 24h après une livraison ou une intervention."
    },
    {
        name: "Récupération Panier",
        status: "Actif",
        type: "Sales",
        triggers: 210,
        completions: 45,
        preview: "/whatsapp_flow1.png",
        description: "Relance automatique pour les abandons de commande avec code promo personnalisé."
    },
]

export default function FlowsPage() {
    const [selectedFlowIndex, setSelectedFlowIndex] = useState(0)
    const selectedFlow = flows[selectedFlowIndex]

    return (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
            <TopNav title="Flux Automatisés" subtitle="Concevez et déployez des parcours conversationnels intelligents" />

            {/* Horizontal Flows Scroll */}
            <div className="p-6 pb-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <Workflow className="w-5 h-5 text-primary" />
                        Vos Flux
                    </h2>
                    <Button>
                        <Workflow className="w-4 h-4 mr-2" />
                        Nouveau Flux
                    </Button>
                </div>

                <div className="flex gap-4 overflow-x-auto py-2 px-6 -mx-6 scrollbar-hide snap-x scroll-pl-6">
                    {flows.map((flow, i) => (
                        <Card
                            key={i}
                            className={`min-w-[320px] snap-start cursor-pointer transition-all duration-200 border-border ${selectedFlowIndex === i
                                ? 'ring-2 ring-primary bg-primary/5'
                                : 'hover:border-primary/50'
                                }`}
                            onClick={() => setSelectedFlowIndex(i)}
                        >
                            <CardHeader className="p-4 pb-2">
                                <div className="flex justify-between items-start">
                                    <Badge variant={flow.status === 'Actif' ? 'default' : 'secondary'} className={flow.status === 'Actif' ? 'bg-primary/20 text-primary hover:bg-primary/25' : ''}>
                                        {flow.status}
                                    </Badge>
                                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold bg-muted px-1.5 py-0.5 rounded">
                                        {flow.type}
                                    </span>
                                </div>
                                <CardTitle className="text-base mt-2 text-foreground font-semibold">{flow.name}</CardTitle>
                                <CardDescription className="line-clamp-1 text-xs text-muted-foreground">
                                    {flow.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
                                    <div className="bg-muted p-2 rounded-lg text-center">
                                        <p className="text-muted-foreground uppercase font-bold text-[9px]">Déclencheurs</p>
                                        <p className="text-lg font-bold text-foreground">{flow.triggers}</p>
                                    </div>
                                    <div className="bg-muted p-2 rounded-lg text-center">
                                        <p className="text-muted-foreground uppercase font-bold text-[9px]">Taux de succès</p>
                                        <p className="text-lg font-bold text-foreground">
                                            {flow.triggers > 0 ? Math.round((flow.completions / flow.triggers) * 100) : 0}%
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="flex-1 text-xs h-8 border-border">
                                        Configuration
                                    </Button>
                                    <Button size="sm" variant={selectedFlowIndex === i ? 'default' : 'secondary'} className="h-8 w-8 p-0">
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
                            <p className="text-xs text-muted-foreground">Visualisez le flux : <span className="font-mono text-primary">{selectedFlow.name}</span></p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="text-xs gap-2 border-border">
                            <Share2 className="w-3.5 h-3.5" /> Partager
                        </Button>
                        <Button variant="secondary" size="sm" className="text-xs gap-2">
                            <MessageSquare className="w-3.5 h-3.5" /> Logs
                        </Button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden flex justify-center bg-white">
                    {/* The image now fills the entire vertical and horizontal space available below the header */}
                    <img
                        src={selectedFlow.preview}
                        alt="WhatsApp Flow Preview"
                        className="w-full h-full object-contain"
                    />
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
