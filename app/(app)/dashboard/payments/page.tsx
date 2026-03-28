"use client"

import { useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CreditCard, DollarSign, Download } from "lucide-react"
import { PlusIcon } from "@/components/ui/plus"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api } from "@/convex/_generated/api"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"

export default function PaymentsPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const overview = useQuery(
        api.enterprise.getBillingOverview,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )
    const addMethod = useMutation(api.enterprise.addPaymentMethod)
    const removeMethod = useMutation(api.enterprise.removePaymentMethod)
    const addInvoice = useMutation(api.enterprise.addInvoice)

    const [newBrand, setNewBrand] = useState("Visa")
    const [newLast4, setNewLast4] = useState("")

    async function handleAddMethod() {
        if (!orgProfile?._id || !newLast4 || newLast4.length !== 4) return
        try {
            await addMethod({
                orgId: orgProfile._id,
                brand: newBrand,
                last4: newLast4,
                expMonth: 12,
                expYear: 2027,
                isDefault: (overview?.methods.length ?? 0) === 0,
            })
            setNewLast4("")
            toast.success("Methode de paiement ajoutee")
        } catch {
            toast.error("Impossible d'ajouter la methode")
        }
    }

    async function handleGenerateInvoice() {
        if (!orgProfile?._id || !overview) return
        try {
            const next = overview.invoices.length + 1
            await addInvoice({
                orgId: orgProfile._id,
                invoiceNumber: `INV-${String(next).padStart(3, "0")}`,
                amountCents: overview.monthlyPriceCents,
                currency: "EUR",
                status: "paid",
                methodLabel: overview.methods[0] ? `${overview.methods[0].brand} •••• ${overview.methods[0].last4}` : "N/A",
                issuedAt: Date.now(),
            })
            toast.success("Facture generee")
        } catch {
            toast.error("Impossible de generer la facture")
        }
    }

    const primaryMethod = overview?.methods.find((method) => method.isDefault) ?? overview?.methods[0]

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Paiement" subtitle="Gérez votre abonnement et vos factures" />

            <div className="flex-1 p-6 space-y-6">
                {/* Subscription Card */}
                <div className="grid gap-6 md:grid-cols-2">
                    {overview === undefined ? (
                        <>
                            <div className="border rounded-xl p-6 space-y-4">
                                <Skeleton className="h-6 w-40" />
                                <Skeleton className="h-10 w-24" />
                                <Skeleton className="h-4 w-56" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-9 w-28" />
                                    <Skeleton className="h-9 w-20" />
                                </div>
                            </div>
                            <div className="border rounded-xl p-6 space-y-4">
                                <Skeleton className="h-6 w-40" />
                                <Skeleton className="h-14 w-full rounded-lg" />
                                <Skeleton className="h-9 w-full" />
                            </div>
                        </>
                    ) : (
                        <>
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="text-lg">Plan Actuel : {overview?.plan ?? "Pro"}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-bold">{overview ? (overview.monthlyPriceCents / 100).toFixed(2) : "49.00"} €</span>
                                <span className="text-muted-foreground">/ mois</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Votre prochain renouvellement aura lieu le {overview ? new Date(overview.renewalAt).toLocaleDateString("fr-FR") : "-"}.
                            </p>
                            <div className="flex gap-2">
                                <Button onClick={() => void handleGenerateInvoice()}>Generer facture</Button>
                                <Button variant="outline">Annuler</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Méthode de Paiement</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4 p-3 border rounded-lg">
                                <div className="p-2 bg-muted rounded">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium">{primaryMethod ? `${primaryMethod.brand} se terminant par ${primaryMethod.last4}` : "Aucune carte enregistree"}</p>
                                    <p className="text-xs text-muted-foreground">{primaryMethod ? `Expire en ${primaryMethod.expMonth}/${primaryMethod.expYear}` : "Ajoutez une methode"}</p>
                                </div>
                                {primaryMethod && (
                                    <Button variant="ghost" size="sm" onClick={() => void removeMethod({ methodId: primaryMethod._id })}>Retirer</Button>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <Input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="Brand" />
                                <Input value={newLast4} onChange={(e) => setNewLast4(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="1234" />
                            </div>
                            <Button variant="outline" className="w-full" onClick={() => void handleAddMethod()}>
                                <PlusIcon size={16} className="mr-2" />
                                Ajouter une méthode
                            </Button>
                        </CardContent>
                    </Card>
                    </>
                    )}
                </div>

                {/* Billing History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Historique de Facturation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {(overview?.invoices ?? []).map((tx) => (
                                <div key={tx._id} className="flex items-center gap-4 p-4 border rounded-lg transition-colors duration-150 hover:bg-muted/30">
                                    <div className="p-2 bg-green-100 rounded-full">
                                        <DollarSign className="w-4 h-4 text-green-700" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{tx.invoiceNumber}</span>
                                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                                                {tx.status === "paid" ? "Paye" : tx.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(tx.issuedAt).toLocaleDateString("fr-FR")} • {tx.methodLabel}
                                        </p>
                                    </div>
                                    <div className="text-right flex items-center gap-4">
                                        <span className="font-bold">{(tx.amountCents / 100).toFixed(2)} {tx.currency}</span>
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
        </div>
    )
}
