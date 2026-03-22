"use client"

import { useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Phone, CheckCircle, XCircle, Settings } from "lucide-react"
import { api } from "@/convex/_generated/api"
import Link from "next/link"

export default function WhatsAppPage() {
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const settings = useQuery(
        api.company.getCompanySettings,
        orgProfile?._id ? { orgId: orgProfile._id } : "skip"
    )

    const wa = settings?.whatsappConfig
    const isConnected = wa?.status === "connected"

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Paramètres WhatsApp" subtitle="Configurez votre intégration WhatsApp Business" />

            <div className="flex-1 p-6 space-y-6">
                {/* Connection Status */}
                <Card>
                    <CardHeader>
                        <CardTitle>État de la connexion</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className={`flex items-center gap-4 p-4 rounded-lg border ${isConnected ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"}`}>
                            {isConnected ? <CheckCircle className="w-8 h-8 text-green-600" /> : <XCircle className="w-8 h-8 text-yellow-600" />}
                            <div className="flex-1">
                                <h4 className="font-semibold">{isConnected ? "Connecte" : "Non connecte"}</h4>
                                <p className="text-sm text-muted-foreground">{wa?.phoneNumber ?? "Aucun numero configure"}</p>
                            </div>
                            <Button variant="outline" size="sm" render={<Link href="/dashboard/company" />}>
                                <Settings className="w-4 h-4 mr-2" />
                                Configurer
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Webhook Configuration */}
                <Card>
                    <CardHeader>
                        <CardTitle>Configuration du Webhook</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">URL du Webhook</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border rounded-lg bg-muted"
                                value={wa?.webhookUrl ?? ""}
                                readOnly
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium mb-2 block">Jeton de vérification</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border rounded-lg bg-muted"
                                value={wa?.verifyToken ? "••••••••••••••••" : ""}
                                readOnly
                            />
                        </div>
                        <Button render={<Link href="/dashboard/company" />}>Mettre à jour le Webhook</Button>
                    </CardContent>
                </Card>

                {/* Message Templates */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Modèles de Messages (HSM)</CardTitle>
                        <Button size="sm">+ Nouveau Modèle</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {(settings?.profile ? [1] : []).map((i) => (
                                <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                                    <div>
                                        <h4 className="font-medium">Modeles geres depuis le module Templates</h4>
                                        <p className="text-sm text-muted-foreground">Connectes au backend Convex</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" render={<Link href="/dashboard/templates" />}>Ouvrir</Button>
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
