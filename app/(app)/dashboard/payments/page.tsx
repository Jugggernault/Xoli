import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CreditCard, DollarSign, Download, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

const transactions = [
    { id: "INV-001", date: "15 Fév 2026", amount: "49.00 €", status: "Payé", method: "Visa •••• 4242" },
    { id: "INV-002", date: "15 Jan 2026", amount: "49.00 €", status: "Payé", method: "Visa •••• 4242" },
    { id: "INV-003", date: "15 Déc 2025", amount: "49.00 €", status: "Payé", method: "Visa •••• 4242" },
]

export default function PaymentsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Paiement" subtitle="Gérez votre abonnement et vos factures" />

            <div className="flex-1 p-6 space-y-6">
                {/* Subscription Card */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="text-lg">Plan Actuel : Pro</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-bold">49 €</span>
                                <span className="text-muted-foreground">/ mois</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Votre prochain renouvellement aura lieu le 15 Mars 2026.
                            </p>
                            <div className="flex gap-2">
                                <Button>Changer de Plan</Button>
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
                                    <p className="font-medium">Visa se terminant par 4242</p>
                                    <p className="text-xs text-muted-foreground">Expire en 12/26</p>
                                </div>
                                <Button variant="ghost" size="sm">Éditer</Button>
                            </div>
                            <Button variant="outline" className="w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Ajouter une méthode
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Billing History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Historique de Facturation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {transactions.map((tx) => (
                                <div key={tx.id} className="flex items-center gap-4 p-4 border rounded-lg">
                                    <div className="p-2 bg-green-100 rounded-full">
                                        <DollarSign className="w-4 h-4 text-green-700" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{tx.id}</span>
                                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                                                {tx.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {tx.date} • {tx.method}
                                        </p>
                                    </div>
                                    <div className="text-right flex items-center gap-4">
                                        <span className="font-bold">{tx.amount}</span>
                                        <Button variant="ghost" size="icon">
                                            <Download className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
