"use client"

import { useEffect, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { AGENT_PERSONAS, DEFAULT_PERSONA_KEY } from "@/lib/agent-personas"
import { MessageSquareText } from "lucide-react"
import { BotIcon } from "@/components/ui/bot"
import { SparklesIcon } from "@/components/ui/sparkles"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

export default function AgentSettingsPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const agentConfig = useQuery(
        api.agent.getAgentConfig,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )
    const upsertAgentConfig = useMutation(api.agent.upsertAgentConfig)

    // Form state
    const [agentEnabled, setAgentEnabled] = useState(true)
    const [agentPersona, setAgentPersona] = useState<string>(DEFAULT_PERSONA_KEY)
    const [customInstructions, setCustomInstructions] = useState("")
    const [saving, setSaving] = useState(false)
    const [dirty, setDirty] = useState(false)

    // Hydrate form from loaded config
    useEffect(() => {
        if (agentConfig === undefined) return // still loading
        if (agentConfig === null) {
            // No config yet — apply defaults
            setAgentEnabled(true)
            setAgentPersona(DEFAULT_PERSONA_KEY)
            setCustomInstructions("")
        } else {
            setAgentEnabled(agentConfig.agentEnabled)
            setAgentPersona(agentConfig.agentPersona ?? DEFAULT_PERSONA_KEY)
            setCustomInstructions(agentConfig.customInstructions ?? "")
        }
        setDirty(false)
    }, [agentConfig])

    async function handleSave() {
        if (!orgProfile?._id) return
        setSaving(true)
        try {
            await upsertAgentConfig({
                orgId: orgProfile._id,
                agentEnabled,
                agentPersona,
                customInstructions: customInstructions.trim() || undefined,
            })
            toast.success("Configuration sauvegardée")
            setDirty(false)
        } catch (err) {
            console.error(err)
            toast.error("Erreur lors de la sauvegarde")
        } finally {
            setSaving(false)
        }
    }

    const selectedPersona = AGENT_PERSONAS.find((p) => p.key === agentPersona)
    const isLoading = agentConfig === undefined || orgProfile === undefined

    return (
        <div className="flex flex-col h-full">
            <TopNav title="Agent IA" />

            <div className="flex-1 overflow-y-auto">
                <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">

                    {/* Header */}
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">Agent IA</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Configurez le comportement de votre assistant WhatsApp.
                            Le nom et la langue de l&apos;agent sont définis dans vos informations entreprise.
                        </p>
                    </div>

                    {/* Enable / Disable */}
                    {isLoading ? (
                        <div className="space-y-4">
                            <div className="border rounded-xl p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="h-9 w-9 rounded-lg" />
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-4 w-36" />
                                            <Skeleton className="h-3 w-56" />
                                        </div>
                                    </div>
                                    <Skeleton className="h-5 w-9 rounded-full" />
                                </div>
                            </div>
                            <div className="border rounded-xl p-5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-9 w-9 rounded-lg" />
                                    <div className="space-y-1.5">
                                        <Skeleton className="h-4 w-28" />
                                        <Skeleton className="h-3 w-44" />
                                    </div>
                                </div>
                                <Skeleton className="h-9 w-full mt-2" />
                            </div>
                            <div className="border rounded-xl p-5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-9 w-9 rounded-lg" />
                                    <div className="space-y-1.5">
                                        <Skeleton className="h-4 w-40" />
                                        <Skeleton className="h-3 w-52" />
                                    </div>
                                </div>
                                <Skeleton className="h-28 w-full mt-2" />
                            </div>
                        </div>
                    ) : (
                        <>
                    <Card>
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-lg",
                                        agentEnabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                    )}>
                                        <BotIcon size={18} />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">Activation de l&apos;agent</CardTitle>
                                        <CardDescription className="text-xs mt-0.5">
                                            {agentEnabled
                                                ? "L'agent répond automatiquement aux messages entrants."
                                                : "L'agent est désactivé. Les messages ne reçoivent pas de réponse automatique."}
                                        </CardDescription>
                                    </div>
                                </div>
                                <Switch
                                    checked={agentEnabled}
                                    onCheckedChange={(v) => { setAgentEnabled(v); setDirty(true) }}
                                    disabled={isLoading}
                                />
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Persona */}
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <SparklesIcon size={18} />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Personnalité</CardTitle>
                                    <CardDescription className="text-xs mt-0.5">
                                        Le ton et le style de communication de l&apos;agent.
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="persona-select">Persona</Label>
                                <Select
                                    value={agentPersona}
                                    onValueChange={(v) => { setAgentPersona(v ?? DEFAULT_PERSONA_KEY); setDirty(true) }}
                                    disabled={isLoading}
                                >
                                    <SelectTrigger id="persona-select" className="w-full">
                                        <SelectValue placeholder="Choisir une persona" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {AGENT_PERSONAS.map((p) => (
                                            <SelectItem key={p.key} value={p.key}>
                                                <span className="font-medium">{p.label}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {selectedPersona && (
                                <div className="rounded-md bg-muted/60 px-3 py-2.5 text-sm text-muted-foreground">
                                    {selectedPersona.description}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Custom instructions */}
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <MessageSquareText className="h-4.5 w-4.5" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Instructions personnalisées</CardTitle>
                                    <CardDescription className="text-xs mt-0.5">
                                        Règles métier spécifiques à votre organisation (optionnel).
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                placeholder="Ex: Ne jamais mentionner les concurrents. Toujours proposer un rappel téléphonique si la demande est complexe…"
                                value={customInstructions}
                                onChange={(e) => { setCustomInstructions(e.target.value); setDirty(true) }}
                                rows={5}
                                disabled={isLoading}
                                className="resize-none"
                            />
                            <p className="text-xs text-muted-foreground mt-2">
                                Ces instructions s&apos;ajoutent aux règles de base. Soyez concis et précis.
                            </p>
                        </CardContent>
                    </Card>

                    {/* Save */}
                    <div className="flex justify-end pb-8">
                        <Button
                            onClick={handleSave}
                            disabled={saving || isLoading || !dirty}
                            className="min-w-36"
                        >
                            {saving ? "Sauvegarde…" : "Sauvegarder les réglages"}
                        </Button>
                    </div>
                    </>)
                    }
                </div>
            </div>
        </div>
    )
}
