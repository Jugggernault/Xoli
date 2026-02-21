"use client"

import { useState } from "react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
    Building2, Phone, MapPin, Upload, CheckCircle2,
    AlertCircle, Bell, Smartphone,
    Mail, Globe, Info, Eye, EyeOff,
    FileCheck, Zap, Lock, CircleAlert, ChevronRight
} from "lucide-react"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

type Tab = "profil" | "whatsapp" | "notifications"

type SecretField = "phoneId" | "accessToken" | "wabaId"

export default function CompanyPage() {
    const [activeTab, setActiveTab] = useState<Tab>("profil")
    const [whatsappConnected, setWhatsappConnected] = useState(true)
    const [revealed, setRevealed] = useState<Record<SecretField, boolean>>({ phoneId: false, accessToken: false, wabaId: false })
    const toggleReveal = (field: SecretField) => setRevealed(r => ({ ...r, [field]: !r[field] }))

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: "profil", label: "Profil", icon: Building2 },
        { id: "whatsapp", label: "WhatsApp", icon: Smartphone },
        { id: "notifications", label: "Notifications", icon: Bell },
    ]

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Entreprise" subtitle="Gérez le profil et les paramètres de votre entreprise" />

            <div className="flex-1 p-6 space-y-6">
                {/* Tab navigation */}
                <div className="flex gap-1 border-b">
                    {tabs.map((tab) => {
                        const Icon = tab.icon
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                                    activeTab === tab.id
                                        ? "border-primary text-primary"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {/* Profil Tab */}
                {activeTab === "profil" && (
                    <div className="space-y-6">

                        {/* Account Completion */}
                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-base">Complétion du compte</CardTitle>
                                    <span className="text-sm font-semibold text-primary">2 / 4 étapes</span>
                                </div>
                                {/* progress bar */}
                                <div className="h-1.5 w-full bg-muted rounded-full mt-2 overflow-hidden">
                                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: "50%" }} />
                                </div>
                            </CardHeader>
                            <CardContent className="grid gap-3 sm:grid-cols-2">
                                {[
                                    {
                                        done: true,
                                        icon: Building2,
                                        label: "Profil de l'entreprise",
                                        desc: "Nom, description et coordonnées renseignés",
                                        action: null,
                                    },
                                    {
                                        done: true,
                                        icon: FileCheck,
                                        label: "Documents requis",
                                        desc: "RCCM et pièce d'identité du gérant uploadés",
                                        action: null,
                                    },
                                    {
                                        done: false,
                                        icon: Smartphone,
                                        label: "Connexion WhatsApp",
                                        desc: "Numéro WhatsApp Business API non connecté",
                                        action: { label: "Connecter", tab: "whatsapp" as Tab },
                                    },
                                    {
                                        done: false,
                                        icon: Zap,
                                        label: "Activation des Flux",
                                        desc: "Requiert un compte WhatsApp Business Pro vérifié",
                                        action: { label: "En savoir plus", tab: "whatsapp" as Tab },
                                        locked: true,
                                    },
                                ].map((step) => {
                                    const Icon = step.icon
                                    return (
                                        <div
                                            key={step.label}
                                            className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                                                step.done
                                                    ? "border-green-200 bg-green-50/60 dark:border-green-800/50 dark:bg-green-950/20"
                                                    : step.locked
                                                    ? "border-dashed border-muted-foreground/30 bg-muted/20"
                                                    : "border-amber-200 bg-amber-50/60 dark:border-amber-800/50 dark:bg-amber-950/20"
                                            }`}
                                        >
                                            <div className={`mt-0.5 size-8 rounded-lg flex items-center justify-center shrink-0 ${
                                                step.done ? "bg-green-100 dark:bg-green-900/40" :
                                                step.locked ? "bg-muted" : "bg-amber-100 dark:bg-amber-900/40"
                                            }`}>
                                                {step.locked
                                                    ? <Lock className="w-4 h-4 text-muted-foreground" />
                                                    : step.done
                                                    ? <CheckCircle2 className="w-4 h-4 text-green-600" />
                                                    : <CircleAlert className="w-4 h-4 text-amber-600" />
                                                }
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                                    <p className={`text-sm font-medium ${
                                                        step.locked ? "text-muted-foreground" : ""
                                                    }`}>{step.label}</p>
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.desc}</p>
                                                {step.action && (
                                                    <button
                                                        onClick={() => setActiveTab(step.action!.tab)}
                                                        className="mt-1.5 text-xs font-medium text-primary hover:underline flex items-center gap-0.5"
                                                    >
                                                        {step.action.label}
                                                        <ChevronRight className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </CardContent>
                        </Card>

                        {/* Main grid: logo left, forms right */}
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Left: Logo & Identity */}
                            <Card className="lg:col-span-1 h-fit">
                                <CardHeader>
                                    <CardTitle className="text-base">Identité visuelle</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col items-center gap-4">
                                    <div className="relative">
                                        <div className="size-24 rounded-2xl bg-muted flex items-center justify-center border-2 border-dashed border-border">
                                            <Building2 className="w-10 h-10 text-muted-foreground" />
                                        </div>
                                        <Button size="icon" variant="secondary" className="absolute -bottom-2 -right-2 size-7 rounded-full shadow">
                                            <Upload className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground text-center">
                                        PNG, JPG jusqu'à 2 MB<br />Recommandé: 256×256px
                                    </p>
                                    <Button variant="outline" size="sm" className="w-full">
                                        <Upload className="w-3.5 h-3.5 mr-2" />
                                        Télécharger un logo
                                    </Button>

                                    <Separator className="w-full" />

                                    <div className="w-full space-y-2">
                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Plan</p>
                                        <div className="flex items-center justify-between">
                                            <Badge variant="default">Pro</Badge>
                                            <Button variant="link" size="sm" className="h-auto p-0 text-xs">Mettre à niveau</Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Right: Company Info */}
                            <div className="lg:col-span-2 space-y-6">
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-base">Informations générales</CardTitle>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger render={<button className="text-muted-foreground hover:text-foreground transition-colors" />}>
                                                        <Info className="w-4 h-4" />
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="max-w-56 text-xs">
                                                        Ces informations sont affichées à vos clients dans votre profil WhatsApp Business.
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label>Nom de l'entreprise</Label>
                                            <Input defaultValue="Acme Corporation SARL" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Secteur d'activité</Label>
                                            <Select defaultValue="commerce">
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="commerce">Commerce & Distribution</SelectItem>
                                                    <SelectItem value="sante">Santé & Bien-être</SelectItem>
                                                    <SelectItem value="finance">Finance & Assurance</SelectItem>
                                                    <SelectItem value="education">Éducation & Formation</SelectItem>
                                                    <SelectItem value="restauration">Restauration & Hôtellerie</SelectItem>
                                                    <SelectItem value="tech">Technologie</SelectItem>
                                                    <SelectItem value="autre">Autre</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Taille de l'entreprise</Label>
                                            <Select defaultValue="10-50">
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="1-9">1–9 employés</SelectItem>
                                                    <SelectItem value="10-50">10–50 employés</SelectItem>
                                                    <SelectItem value="51-200">51–200 employés</SelectItem>
                                                    <SelectItem value="200+">200+ employés</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label>Description</Label>
                                            <Textarea
                                                defaultValue="Distributeur leader de produits ménagers et électroniques en Afrique de l'Ouest."
                                                rows={3}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-base">Coordonnées</CardTitle>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger render={<button className="text-muted-foreground hover:text-foreground transition-colors" />}>
                                                        <Info className="w-4 h-4" />
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="max-w-56 text-xs">
                                                        Ces coordonnées sont visibles par vos clients sur votre profil WhatsApp Business.
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</Label>
                                            <Input type="email" defaultValue="contact@acme.bj" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Téléphone</Label>
                                            <Input type="tel" defaultValue="+229 97 12 34 56" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Site web</Label>
                                            <Input type="url" defaultValue="https://acme.bj" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Ville</Label>
                                            <Input defaultValue="Cotonou, Bénin" />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label>Adresse complète</Label>
                                            <Input defaultValue="123 Boulevard de la République, Cotonou" />
                                        </div>
                                    </CardContent>
                                </Card>

                                <div className="flex justify-end">
                                    <Button>Enregistrer les modifications</Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* WhatsApp Tab */}
                {activeTab === "whatsapp" && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Smartphone className="w-4 h-4" />
                                    Connexion WhatsApp Business
                                </CardTitle>
                                <CardDescription>Connectez votre numéro WhatsApp Business API</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className={`flex items-center gap-3 p-3 rounded-lg border ${whatsappConnected ? "bg-green-50 border-green-200 dark:bg-green-950/20" : "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20"}`}>
                                    {whatsappConnected
                                        ? <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                        : <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
                                    }
                                    <div>
                                        <p className="text-sm font-medium">{whatsappConnected ? "Connecté" : "Non connecté"}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {whatsappConnected ? "+229 97 12 34 56 · Vérifié" : "Aucun numéro configuré"}
                                        </p>
                                    </div>
                                    <Button variant="outline" size="sm" className="ml-auto" onClick={() => setWhatsappConnected(!whatsappConnected)}>
                                        {whatsappConnected ? "Déconnecter" : "Connecter"}
                                    </Button>
                                </div>

                                <div className="space-y-3">
                                    {([
                                        { field: "phoneId" as SecretField, label: "Phone Number ID", value: "123456789012345" },
                                        { field: "accessToken" as SecretField, label: "Access Token", value: "EAAxxxxxx..." },
                                        { field: "wabaId" as SecretField, label: "WhatsApp Business Account ID", value: "987654321098765" },
                                    ]).map(({ field, label, value }) => (
                                        <div key={field} className="space-y-1.5">
                                            <Label>{label}</Label>
                                            <div className="relative">
                                                <Input
                                                    defaultValue={value}
                                                    type={revealed[field] ? "text" : "password"}
                                                    className="pr-10"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => toggleReveal(field)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                                >
                                                    {revealed[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <Button className="w-full">Mettre à jour les credentials</Button>
                            </CardContent>
                        </Card>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Comportement du bot</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {[
                                        { label: "Réponse automatique activée", desc: "Le bot répond automatiquement aux messages entrants", defaultChecked: true },
                                        { label: "Escalade vers agent humain", desc: "Transférer à un agent si confiance < seuil", defaultChecked: true },
                                        { label: "Accuser réception", desc: "Envoyer un message de confirmation à chaque message reçu", defaultChecked: false },
                                        { label: "Hors horaires d'ouverture", desc: "Répondre avec un message spécial en dehors des heures", defaultChecked: true },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-medium">{item.label}</p>
                                                <p className="text-xs text-muted-foreground">{item.desc}</p>
                                            </div>
                                            <Switch defaultChecked={item.defaultChecked} />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {/* Notifications Tab */}
                {activeTab === "notifications" && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Notifications en temps réel</CardTitle>
                                <CardDescription>Choisissez les événements pour lesquels vous souhaitez être notifié</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {[
                                    { label: "Nouveau ticket ouvert", desc: "Un client déclenche un flux ou demande un agent", on: true },
                                    { label: "Escalade vers agent humain", desc: "Le bot transfère à un agent", on: true },
                                    { label: "Nouveau message entrant", desc: "Chaque message WhatsApp reçu", on: false },
                                    { label: "Ticket assigné à moi", desc: "Un ticket vous est attribué", on: true },
                                    { label: "Ticket résolu", desc: "Un ticket est marqué comme résolu", on: false },
                                ].map((item) => (
                                    <div key={item.label} className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium">{item.label}</p>
                                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                                        </div>
                                        <Switch defaultChecked={item.on} />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Canaux de notification</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Email</p>
                                        <p className="text-xs text-muted-foreground">ayodele@acme.bj</p>
                                    </div>
                                    <Switch defaultChecked />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Slack</p>
                                        <p className="text-xs text-muted-foreground">Non configuré</p>
                                    </div>
                                    <Button variant="outline" size="sm">Connecter</Button>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium">Webhook personnalisé</p>
                                        <p className="text-xs text-muted-foreground">Envoyez des events à votre système</p>
                                    </div>
                                    <Button variant="outline" size="sm">Configurer</Button>
                                </div>
                                <Separator />
                                <div className="space-y-1.5">
                                    <Label className="text-sm">Résumé quotidien (heure)</Label>
                                    <Select defaultValue="08">
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {["06","07","08","09","10","18","20"].map(h => (
                                                <SelectItem key={h} value={h}>{h}:00</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button className="w-full">Enregistrer les préférences</Button>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    )
}
