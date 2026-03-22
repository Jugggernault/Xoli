"use client"

import { useEffect, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api } from "@/convex/_generated/api"
import { toast } from "sonner"

type Tab = "profil" | "whatsapp" | "notifications"

export default function CompanyPage() {
    const [activeTab, setActiveTab] = useState<Tab>("profil")

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const settings = useQuery(
        api.company.getCompanySettings,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )

    const updateCompanyProfile = useMutation(api.company.updateCompanyProfile)
    const upsertWhatsAppConfig = useMutation(api.company.upsertWhatsAppConfig)
    const updateAgentConfig = useMutation(api.company.updateAgentConfig)

    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [industry, setIndustry] = useState("")
    const [country, setCountry] = useState("BJ")
    const [language, setLanguage] = useState("fr")
    const [timezone, setTimezone] = useState("Africa/Porto-Novo")

    const [phoneId, setPhoneId] = useState("")
    const [phoneNumber, setPhoneNumber] = useState("")
    const [displayName, setDisplayName] = useState("")
    const [wabaId, setWabaId] = useState("")
    const [accessToken, setAccessToken] = useState("")
    const [verifyToken, setVerifyToken] = useState("")
    const [webhookUrl, setWebhookUrl] = useState("")
    const [waStatus, setWaStatus] = useState<"connected" | "disconnected" | "pending">("pending")

    const [agentEnabled, setAgentEnabled] = useState(true)
    const [threshold, setThreshold] = useState("0.6")
    const [maxTurns, setMaxTurns] = useState("6")

    useEffect(() => {
        if (!settings) return

        setName(settings.profile.name)
        setDescription(settings.profile.description ?? "")
        setIndustry(settings.profile.industry ?? "")
        setCountry(settings.profile.country ?? "BJ")
        setLanguage(settings.profile.language)
        setTimezone(settings.profile.timezone ?? "Africa/Porto-Novo")

        setPhoneId(settings.whatsappConfig?.phoneId ?? "")
        setPhoneNumber(settings.whatsappConfig?.phoneNumber ?? "")
        setDisplayName(settings.whatsappConfig?.displayName ?? "")
        setWabaId(settings.whatsappConfig?.wabaId ?? "")
        setAccessToken(settings.whatsappConfig?.accessToken ?? "")
        setVerifyToken(settings.whatsappConfig?.verifyToken ?? "")
        setWebhookUrl(settings.whatsappConfig?.webhookUrl ?? "")
        setWaStatus(settings.whatsappConfig?.status ?? "pending")

        setAgentEnabled(settings.agentConfig?.agentEnabled ?? true)
        setThreshold(String(settings.agentConfig?.escalationConfidenceThreshold ?? 0.6))
        setMaxTurns(String(settings.agentConfig?.maxTurnsBeforeEscalation ?? 6))
    }, [settings])

    async function saveProfile() {
        if (!orgProfile?._id) return
        try {
            await updateCompanyProfile({
                orgId: orgProfile._id,
                name,
                description,
                industry,
                country,
                language,
                timezone,
            })
            toast.success("Profil entreprise mis a jour")
        } catch {
            toast.error("Impossible de sauvegarder le profil")
        }
    }

    async function saveWhatsApp() {
        if (!orgProfile?._id || !phoneId || !phoneNumber || !wabaId || !accessToken || !verifyToken) {
            toast.error("Champs WhatsApp incomplets")
            return
        }

        try {
            await upsertWhatsAppConfig({
                orgId: orgProfile._id,
                phoneId,
                phoneNumber,
                displayName: displayName || undefined,
                wabaId,
                businessAccountId: undefined,
                accessToken,
                verifyToken,
                webhookUrl: webhookUrl || undefined,
                status: waStatus,
            })
            toast.success("Configuration WhatsApp mise a jour")
        } catch {
            toast.error("Impossible de sauvegarder la configuration WhatsApp")
        }
    }

    async function saveAgentBehavior() {
        if (!orgProfile?._id) return
        try {
            await updateAgentConfig({
                orgId: orgProfile._id,
                agentEnabled,
                escalationConfidenceThreshold: Number(threshold),
                maxTurnsBeforeEscalation: Number(maxTurns),
                defaultLanguage: language,
            })
            toast.success("Comportement bot mis a jour")
        } catch {
            toast.error("Impossible de sauvegarder les regles du bot")
        }
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Entreprise" subtitle="Gerez le profil, WhatsApp Business et les regles de votre bot" />

            <div className="flex-1 p-6 space-y-6">
                <div className="flex gap-1 border-b">
                    {[
                        ["profil", "Profil"],
                        ["whatsapp", "WhatsApp"],
                        ["notifications", "Notifications"],
                    ].map(([id, label]) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id as Tab)}
                            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                                activeTab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {activeTab === "profil" && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Profil entreprise</CardTitle>
                            <CardDescription>Informations utilisees par le backend et visibles dans l'app.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label>Nom</Label>
                                <Input value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label>Description</Label>
                                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Secteur</Label>
                                <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Pays</Label>
                                <Input value={country} onChange={(e) => setCountry(e.target.value.toUpperCase())} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Langue</Label>
                                <Select value={language} onValueChange={(v) => setLanguage(v || "fr")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="fr">Francais</SelectItem>
                                        <SelectItem value="en">Anglais</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Fuseau horaire</Label>
                                <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} />
                            </div>
                            <div className="sm:col-span-2 flex justify-end">
                                <Button onClick={() => void saveProfile()}>Enregistrer le profil</Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {activeTab === "whatsapp" && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Configuration WhatsApp Business</CardTitle>
                                <CardDescription>Ces champs alimentent les webhooks et envois backend.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label>Phone Number ID</Label>
                                    <Input value={phoneId} onChange={(e) => setPhoneId(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Numero WhatsApp</Label>
                                    <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Nom affiche</Label>
                                    <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>WABA ID</Label>
                                    <Input value={wabaId} onChange={(e) => setWabaId(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Access Token</Label>
                                    <Input type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Verify Token</Label>
                                    <Input type="password" value={verifyToken} onChange={(e) => setVerifyToken(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Webhook URL</Label>
                                    <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://..." />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Etat</Label>
                                    <Select value={waStatus} onValueChange={(v) => setWaStatus((v as any) ?? "pending")}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="connected">Connected</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="disconnected">Disconnected</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button className="w-full" onClick={() => void saveWhatsApp()}>Sauvegarder la configuration</Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Comportement du bot</CardTitle>
                                <CardDescription>Regles sauvegardees dans la configuration agent.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Agent actif</p>
                                        <p className="text-xs text-muted-foreground">Active ou coupe les reponses automatiques</p>
                                    </div>
                                    <Switch checked={agentEnabled} onCheckedChange={setAgentEnabled} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Seuil d'escalade (0-1)</Label>
                                    <Input value={threshold} onChange={(e) => setThreshold(e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Nombre max de tours</Label>
                                    <Input value={maxTurns} onChange={(e) => setMaxTurns(e.target.value)} />
                                </div>
                                <Button className="w-full" onClick={() => void saveAgentBehavior()}>Sauvegarder les regles</Button>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {activeTab === "notifications" && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Notifications</CardTitle>
                            <CardDescription>Ces preferences restent locales pour l'instant, elles ne sont plus mockees sur des valeurs metier.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm">Nouveau ticket</p>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm">Escalade vers humain</p>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm">Resume quotidien par email</p>
                                <Switch defaultChecked />
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}
