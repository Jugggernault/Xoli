"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useMutation, useQuery, useAction } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog"
import { CreditCard, DollarSign, Download, Check, ExternalLink, Smartphone } from "lucide-react"
import { PlusIcon } from "@/components/ui/plus"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api } from "@/convex/_generated/api"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"

const PLANS = [
    {
        key: "gratuit" as const,
        name: "Gratuit",
        price: 0,
        trial: "7 jours · activation unique",
        features: [
            "Activation de l'agent IA",
            "Envoi et réception de messages WhatsApp",
        ],
    },
    {
        key: "independant" as const,
        name: "Indépendant",
        price: 29,
        trial: "7 jours d'essai gratuit",
        features: [
            "Licence utilisateur unique",
            "Modèles standards",
            "Support 24/7",
            "Sauvegardes automatiques",
            "Analytiques avancés",
        ],
    },
    {
        key: "organisation" as const,
        name: "Organisation",
        price: 99,
        trial: "14 jours d'essai gratuit",
        features: [
            "Tout du plan Indépendant",
            "Gestion des membres",
            "Marque blanche & domaines",
            "Permissions par rôle",
            "Support prioritaire",
        ],
    },
]

export default function PaymentsPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const overview = useQuery(
        api.enterprise.getBillingOverview,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )
    const doSelectPlan = useMutation(api.enterprise.selectPlan)
    const doInitiatePayment = useAction(api.payments.initiatePlanPayment)
    const addMethod = useMutation(api.enterprise.addPaymentMethod)
    const removeMethod = useMutation(api.enterprise.removePaymentMethod)
    const [newBrand, setNewBrand] = useState("Visa")
    const [newLast4, setNewLast4] = useState("")
    const [newExpMonth, setNewExpMonth] = useState("")
    const [newExpYear, setNewExpYear] = useState("")
    const [selectingPlan, setSelectingPlan] = useState<string | null>(null)
    const [phoneNumber, setPhoneNumber] = useState("")
    const [payingPlan, setPayingPlan] = useState<"independant" | "organisation" | null>(null)
    const [phoneDialogOpen, setPhoneDialogOpen] = useState(false)
    const [pendingToken, setPendingToken] = useState<string | null>(null)

    const router = useRouter()
    const searchParams = useSearchParams()
    const doVerifyPayment = useAction(api.payments.verifyPayment)

    // Quand MoneyFusion redirige vers return_url (?payment=success)
    // ou quand l'utilisateur revient, on vérifie via le pendingToken stocké en state
    useEffect(() => {
        const status = searchParams.get("payment")
        const token = pendingToken
        if (status === "success" && token && orgProfile?._id) {
            void (async () => {
                try {
                    const confirmed = await doVerifyPayment({ token, orgId: orgProfile._id })
                    if (confirmed) {
                        toast.success("Paiement confirmé — votre plan est maintenant actif !")
                        setPendingToken(null)
                    } else {
                        toast.info("Paiement en cours de traitement…")
                    }
                } catch {
                    toast.error("Impossible de vérifier le paiement")
                } finally {
                    router.replace("/dashboard/payments")
                }
            })()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, orgProfile?._id])

    const currentPlan = overview?.plan ?? ""

    // Plan gratuit : mutation directe
    async function handleSelectPlan(planKey: "gratuit") {
        if (!orgProfile?._id) return
        setSelectingPlan(planKey)
        try {
            await doSelectPlan({ orgId: orgProfile._id, plan: planKey })
            toast.success("Plan mis à jour avec succès")
        } catch {
            toast.error("Impossible d'activer l'essai gratuit")
        } finally {
            setSelectingPlan(null)
        }
    }

    // Plans payants : ouvre le dialog pour saisir le n° mobile money
    function openPhoneDialog(planKey: "independant" | "organisation") {
        setPayingPlan(planKey)
        setPhoneNumber("")
        setPhoneDialogOpen(true)
    }

    // Appelé après confirmation dans le dialog
    async function handlePaidPlan(planKey: "independant" | "organisation") {
        if (!orgProfile?._id) return
        const phone = phoneNumber.trim().replace(/\s/g, "")
        if (!phone || phone.length < 8) {
            toast.error("Numéro invalide")
            return
        }
        setPhoneDialogOpen(false)
        setSelectingPlan(planKey)
        try {
            const baseUrl = window.location.origin
            // On initie d'abord sans token dans la return_url pour obtenir le token
            const result = await doInitiatePayment({
                orgId: orgProfile._id,
                plan: planKey,
                nomclient: orgProfile.name,
                numeroSend: phone,
                returnUrl: `${baseUrl}/dashboard/payments?payment=success`,
                webhookUrl: `${baseUrl}/api/webhook/moneyfusion`,
            })
            setPendingToken(result.token)
            window.open(result.url, "_blank", "noopener,noreferrer")
            toast.success("Page de paiement ouverte — revenez ici après paiement")
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Erreur inconnue"
            toast.error(`Impossible d'initier le paiement: ${msg}`)
        } finally {
            setSelectingPlan(null)
        }
    }

    async function handleAddMethod() {
        if (!orgProfile?._id || !newLast4 || newLast4.length !== 4) return
        const expM = parseInt(newExpMonth)
        const expY = parseInt(newExpYear)
        if (!expM || expM < 1 || expM > 12 || !expY || expY < 2024) {
            toast.error("Date d'expiration invalide")
            return
        }
        try {
            await addMethod({
                orgId: orgProfile._id,
                brand: newBrand,
                last4: newLast4,
                expMonth: expM,
                expYear: expY,
                isDefault: (overview?.methods.length ?? 0) === 0,
            })
            setNewLast4("")
            setNewExpMonth("")
            setNewExpYear("")
            toast.success("Méthode de paiement ajoutée")
        } catch {
            toast.error("Impossible d'ajouter la méthode")
        }
    }

    const primaryMethod = overview?.methods.find((m: { isDefault: boolean }) => m.isDefault) ?? overview?.methods[0]

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Paiement" subtitle="Gérez votre abonnement et vos factures" />

            <div className="flex-1 p-6 space-y-8">

                {/* ── Plan Selection ─────────────────────────────────────── */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold">Choisissez votre plan</h2>
                    <div className="grid gap-6 md:grid-cols-3">
                        {PLANS.map((plan) => {
                            const isActive = currentPlan === plan.key
                            const isLoading = selectingPlan === plan.key
                            const trialAlreadyUsed = plan.key === "gratuit" && overview?.trialUsed === true && !isActive
                            return (
                                <div
                                    key={plan.key}
                                    className={`rounded-2xl border-2 p-6 flex flex-col gap-4 transition-all ${
                                        isActive
                                            ? "border-[#1f7a6e] bg-[#1f7a6e]/5"
                                            : "border-border bg-card hover:border-[#1f7a6e]/40"
                                    }`}
                                >
                                    <div className="text-center space-y-1">
                                        <h3 className="text-xl font-bold">{plan.name}</h3>
                                        {plan.price === 0 ? (
                                            <div className="py-4">
                                                <span className="text-5xl font-extrabold text-[#1f7a6e]">Gratuit</span>
                                            </div>
                                        ) : (
                                            <>
                                                <p className="text-sm text-muted-foreground">À partir de</p>
                                                <div className="flex items-end justify-center gap-1">
                                                    <span className="text-5xl font-extrabold text-[#1f7a6e]">{plan.price}€</span>
                                                    <span className="text-muted-foreground mb-1">/mois</span>
                                                </div>
                                            </>
                                        )}
                                        <p className="text-xs text-muted-foreground">{plan.trial}</p>
                                    </div>

                                    <Button
                                        className="w-full bg-[#1f7a6e] hover:bg-[#185f55] text-white"
                                        disabled={isActive || isLoading || trialAlreadyUsed}
                                        onClick={() => {
                                            if (plan.key === "gratuit") void handleSelectPlan("gratuit")
                                            else void openPhoneDialog(plan.key)
                                        }}
                                    >
                                        {isLoading ? (
                                            "Traitement..."
                                        ) : isActive ? (
                                            "Plan actuel"
                                        ) : trialAlreadyUsed ? (
                                            "Essai déjà utilisé"
                                        ) : plan.key === "gratuit" ? (
                                            "Démarrer l'essai gratuit"
                                        ) : (
                                            <span className="flex items-center justify-center gap-2">
                                                Payer avec MoneyFusion
                                                <ExternalLink className="w-4 h-4" />
                                            </span>
                                        )}
                                    </Button>

                                    <div className="space-y-2">
                                        <p className="text-sm font-medium text-center text-muted-foreground">
                                            {plan.key === "independant" ? "Inclus dans le plan" : "Fonctionnalités Organisation"}
                                        </p>
                                        {plan.features.map((f) => (
                                            <div key={f} className="flex items-center gap-2 text-sm">
                                                <Check className="w-4 h-4 text-[#1f7a6e] shrink-0" />
                                                <span>{f}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* ── Abonnement actuel + méthode de paiement ─────────────── */}
                {/* ── Abonnement actuel + méthode de paiement ─────────────── */}
                {overview !== undefined && currentPlan && (
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="border-[#1f7a6e]/20 bg-[#1f7a6e]/5">
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Plan actuel : {PLANS.find((p) => p.key === currentPlan)?.name ?? currentPlan}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-3xl font-bold">
                                        {(overview.monthlyPriceCents / 100).toFixed(2)} €
                                    </span>
                                    <span className="text-muted-foreground">/ mois</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Prochain renouvellement le{" "}
                                    {new Date(overview.renewalAt).toLocaleDateString("fr-FR")}.
                                </p>

                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Méthode de paiement</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {primaryMethod ? (
                                    <div className="flex items-center gap-4 p-3 border rounded-lg">
                                        <div className="p-2 bg-muted rounded">
                                            <CreditCard className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">
                                                {primaryMethod.brand} se terminant par {primaryMethod.last4}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Expire en {primaryMethod.expMonth}/{primaryMethod.expYear}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => void removeMethod({ methodId: primaryMethod._id })}
                                        >
                                            Retirer
                                        </Button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Aucune carte enregistrée.</p>
                                )}
                                <div className="grid grid-cols-2 gap-2">
                                    <Input
                                        value={newBrand}
                                        onChange={(e) => setNewBrand(e.target.value)}
                                        placeholder="Brand (Visa…)"
                                    />
                                    <Input
                                        value={newLast4}
                                        onChange={(e) => setNewLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                        placeholder="4 derniers chiffres"
                                        maxLength={4}
                                    />
                                    <Input
                                        value={newExpMonth}
                                        onChange={(e) => setNewExpMonth(e.target.value.replace(/\D/g, "").slice(0, 2))}
                                        placeholder="Mois (MM)"
                                        maxLength={2}
                                    />
                                    <Input
                                        value={newExpYear}
                                        onChange={(e) => setNewExpYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                        placeholder="Année (YYYY)"
                                        maxLength={4}
                                    />
                                </div>
                                <Button variant="outline" className="w-full" onClick={() => void handleAddMethod()}>
                                    <PlusIcon size={16} className="mr-2" />
                                    Ajouter une carte
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* ── Skeleton loading ─────────────────────────────────────── */}
                {overview === undefined && (
                    <div className="grid gap-6 md:grid-cols-2">
                        {[0, 1].map((i) => (
                            <div key={i} className="border rounded-xl p-6 space-y-4">
                                <Skeleton className="h-6 w-40" />
                                <Skeleton className="h-10 w-24" />
                                <Skeleton className="h-4 w-56" />
                                <Skeleton className="h-9 w-full" />
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Historique de facturation ─────────────────────────────── */}
                <Card>
                    <CardHeader>
                        <CardTitle>Historique de facturation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {(overview?.invoices ?? []).map((tx: { _id: string; invoiceNumber: string; status: string; issuedAt: number; methodLabel: string; amountCents: number; currency: string }) => (
                                <div
                                    key={tx._id}
                                    className="flex items-center gap-4 p-4 border rounded-lg transition-colors hover:bg-muted/30"
                                >
                                    <div className="p-2 bg-green-100 rounded-full">
                                        <DollarSign className="w-4 h-4 text-green-700" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{tx.invoiceNumber}</span>
                                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                                                {tx.status === "paid" ? "Payé" : tx.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(tx.issuedAt).toLocaleDateString("fr-FR")} • {tx.methodLabel}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-bold">
                                            {(tx.amountCents / 100).toFixed(2)} {tx.currency}
                                        </span>
                                        <Button variant="ghost" size="icon">
                                            <Download className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {(overview?.invoices.length ?? 0) === 0 && (
                                <p className="text-sm text-muted-foreground">Aucune facture pour le moment.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ── Dialog numéro mobile money ────────────────────────────── */}
            <AlertDialog open={phoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 bg-[#1f7a6e]/10 rounded-lg">
                                <Smartphone className="w-5 h-5 text-[#1f7a6e]" />
                            </div>
                            <AlertDialogTitle>Numéro mobile money</AlertDialogTitle>
                        </div>
                        <AlertDialogDescription>
                            Entrez le numéro à débiter (Orange Money, MTN, Wave, Moov…).
                            Format international — ex: <span className="font-mono">2250700000000</span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <Input
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d+\s]/g, ""))}
                        placeholder="2250700000000"
                        className="font-mono text-base"
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && payingPlan) void handlePaidPlan(payingPlan)
                        }}
                    />

                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-[#1f7a6e] hover:bg-[#185f55] text-white"
                            disabled={phoneNumber.trim().replace(/\s/g, "").length < 8}
                            onClick={() => { if (payingPlan) void handlePaidPlan(payingPlan) }}
                        >
                            Confirmer et payer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
