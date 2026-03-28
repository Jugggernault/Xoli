"use client"

import { useEffect, useMemo, useState } from "react"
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
import { EyeOff, CheckCircle2, AlertCircle } from "lucide-react"
import { EyeIcon } from "@/components/ui/eye"
import { RocketIcon } from "@/components/ui/rocket"
import { CopyIcon } from "@/components/ui/copy"
import { CheckIcon } from "@/components/ui/check"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

type Tab = "profil" | "whatsapp" | "notifications"
type ConfigMode = "manual" | "onboarding"

const iconBtn = "flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"

function SecretInput({
    value,
    onChange,
    placeholder,
    className,
}: {
    value: string
    onChange: (v: string) => void
    placeholder?: string
    className?: string
}) {
    const [visible, setVisible] = useState(false)
    const [copied, setCopied] = useState(false)

    function copy() {
        if (!value) return
        navigator.clipboard.writeText(value).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }

    return (
        <TooltipProvider>
            <div className="relative">
                <Input
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={cn("pr-18", className)}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    <Tooltip>
                        <TooltipTrigger render={<button type="button" onClick={copy} className={iconBtn} />}>
                            {copied
                                ? <CheckIcon size={14} className="text-green-500" />
                                : <CopyIcon size={14} />}
                        </TooltipTrigger>
                        <TooltipContent>{copied ? "Copie !" : "Copier"}</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger render={<button type="button" onClick={() => setVisible(!visible)} className={iconBtn} />}>
                            {visible
                                ? <EyeOff className="h-3.5 w-3.5" />
                                : <EyeIcon size={14} />}
                        </TooltipTrigger>
                        <TooltipContent>{visible ? "Masquer" : "Afficher"}</TooltipContent>
                    </Tooltip>
                </div>
            </div>
        </TooltipProvider>
    )
}

function CopyableInput({
    value,
    onChange,
    placeholder,
    className,
}: {
    value: string
    onChange: (v: string) => void
    placeholder?: string
    className?: string
}) {
    const [copied, setCopied] = useState(false)

    function copy() {
        if (!value) return
        navigator.clipboard.writeText(value).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }

    return (
        <TooltipProvider>
            <div className="relative">
                <Input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={cn("pr-10", className)}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <Tooltip>
                        <TooltipTrigger render={<button type="button" onClick={copy} className={iconBtn} />}>
                            {copied
                                ? <CheckIcon size={14} className="text-green-500" />
                                : <CopyIcon size={14} />}
                        </TooltipTrigger>
                        <TooltipContent>{copied ? "Copie !" : "Copier"}</TooltipContent>
                    </Tooltip>
                </div>
            </div>
        </TooltipProvider>
    )
}

export default function CompanyPage() {
    const [activeTab, setActiveTab] = useState<Tab>("profil")
    const [configMode, setConfigMode] = useState<ConfigMode>("manual")

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const settings = useQuery(
        api.company.getCompanySettings,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )

    const updateCompanyProfile = useMutation(api.company.updateCompanyProfile)
    const upsertWhatsAppConfig = useMutation(api.company.upsertWhatsAppConfig)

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

    // Track whether the user has changed the access token from the masked value
    const [accessTokenDirty, setAccessTokenDirty] = useState(false)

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
        setAccessToken(settings.whatsappConfig?.accessTokenMasked ?? "")
        setAccessTokenDirty(false)
    }, [settings])

    // Auto-calculated status
    const isConnected = useMemo(() => {
        const hasToken = accessTokenDirty ? !!accessToken : (settings?.whatsappConfig?.hasAccessToken ?? false)
        return !!(phoneId && phoneNumber && wabaId && hasToken)
    }, [phoneId, phoneNumber, wabaId, accessToken, accessTokenDirty, settings?.whatsappConfig?.hasAccessToken])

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
        if (!orgProfile?._id || !phoneId || !phoneNumber || !wabaId) {
            toast.error("Champs WhatsApp incomplets")
            return
        }

        // If no existing token and user hasn't provided one
        if (!settings?.whatsappConfig?.hasAccessToken && !accessTokenDirty) {
            toast.error("Veuillez saisir un Access Token")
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
                // Only send the access token if the user actually changed it
                accessToken: accessTokenDirty ? accessToken : undefined,
            })
            toast.success("Configuration WhatsApp mise a jour")
            setAccessTokenDirty(false)
        } catch {
            toast.error("Impossible de sauvegarder la configuration WhatsApp")
        }
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Entreprise" subtitle="Gerez le profil et la configuration WhatsApp Business" />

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
                            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all duration-150 ${
                                activeTab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border/50"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {activeTab === "profil" && (
                    settings === undefined ? (
                        <Card>
                            <CardHeader>
                                <Skeleton className="h-5 w-40" />
                                <Skeleton className="h-4 w-72 mt-1" />
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className={`space-y-1.5 ${i < 2 ? "sm:col-span-2" : ""}`}>
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-9 w-full" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    ) : (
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
                    )
                )}

                {activeTab === "whatsapp" && (
                    <div className="space-y-6">
                        {/* Status banner */}
                        <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
                            isConnected
                                ? "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/30 dark:text-green-300"
                                : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                        }`}>
                            {isConnected ? (
                                <CheckCircle2 className="h-5 w-5 shrink-0" />
                            ) : (
                                <AlertCircle className="h-5 w-5 shrink-0" />
                            )}
                            <div>
                                <p className="text-sm font-medium">
                                    {isConnected ? "WhatsApp connecte" : "Configuration incomplete"}
                                </p>
                                <p className="text-xs opacity-80">
                                    {isConnected
                                        ? "Tous les champs requis sont remplis. Votre bot peut recevoir et envoyer des messages."
                                        : "Remplissez tous les champs obligatoires pour activer la connexion WhatsApp."}
                                </p>
                            </div>
                        </div>

                        {/* Config mode toggle */}
                        <div className="flex gap-2">
                            <Button
                                variant={configMode === "manual" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setConfigMode("manual")}
                            >
                                Configuration manuelle
                            </Button>
                            <Button
                                variant={configMode === "onboarding" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setConfigMode("onboarding")}
                            >
                                <RocketIcon size={16} className="mr-1.5" />
                                Onboarding guide
                            </Button>
                        </div>

                        {configMode === "manual" && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Configuration WhatsApp Business</CardTitle>
                                    <CardDescription>
                                        Saisissez vos identifiants Meta Business. Les secrets sont masques et ne sont jamais affiches en clair.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Identity */}
                                    <div className="space-y-3">
                                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Identification</p>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="wa-phone-number">Numero WhatsApp <span className="text-destructive">*</span></Label>
                                                <CopyableInput
                                                    value={phoneNumber}
                                                    onChange={setPhoneNumber}
                                                    placeholder="ex: +229 97 00 00 00"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="wa-display-name">Nom affiche</Label>
                                                <CopyableInput
                                                    value={displayName}
                                                    onChange={setDisplayName}
                                                    placeholder="Nom visible sur WhatsApp"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Credentials */}
                                    <div className="space-y-3">
                                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Identifiants</p>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label>Phone Number ID <span className="text-destructive">*</span></Label>
                                                <SecretInput
                                                    value={phoneId}
                                                    onChange={setPhoneId}
                                                    placeholder="ex: 123456789012345"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>WABA ID <span className="text-destructive">*</span></Label>
                                                <SecretInput
                                                    value={wabaId}
                                                    onChange={setWabaId}
                                                    placeholder="ex: 109876543210"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Access Token <span className="text-destructive">*</span></Label>
                                            <SecretInput
                                                value={accessToken}
                                                onChange={(v) => {
                                                    setAccessToken(v)
                                                    setAccessTokenDirty(true)
                                                }}
                                                placeholder={settings?.whatsappConfig?.hasAccessToken && !accessTokenDirty
                                                    ? "Laisser vide pour conserver le token actuel"
                                                    : "Collez votre token permanent Meta"}
                                            />
                                        </div>
                                    </div>

                                    <Button className="w-full" onClick={() => void saveWhatsApp()}>
                                        Sauvegarder la configuration
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {configMode === "onboarding" && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Onboarding guide WhatsApp</CardTitle>
                                    <CardDescription>
                                        Connectez votre compte Meta Business en suivant les etapes guidees.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="rounded-lg border-2 border-dashed border-muted-foreground/25 p-8 text-center">
                                        <RocketIcon size={40} className="mx-auto text-muted-foreground/50 mb-3" />
                                        <h3 className="text-sm font-semibold mb-1">Embedded Signup Flow</h3>
                                        <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                                            Ce flux integre vous permettra de connecter votre compte Meta Business,
                                            creer un numero WhatsApp et configurer automatiquement tous les parametres
                                            en quelques clics.
                                        </p>
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="flex items-center gap-6 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-5 w-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold">1</span>
                                                    Connexion Meta
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-5 w-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold">2</span>
                                                    Selection du numero
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="h-5 w-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold">3</span>
                                                    Verification
                                                </span>
                                            </div>
                                            <Button disabled className="mt-3">
                                                Bientot disponible
                                            </Button>
                                        </div>
                                    </div>

                                    <p className="text-xs text-muted-foreground text-center">
                                        En attendant, utilisez la <button type="button" className="underline hover:text-foreground" onClick={() => setConfigMode("manual")}>configuration manuelle</button> pour connecter votre numero.
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                {activeTab === "notifications" && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Notifications</CardTitle>
                            <CardDescription>Configurez vos preferences de notification pour rester informe des activites importantes.</CardDescription>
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
