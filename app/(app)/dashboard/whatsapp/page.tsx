import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Phone, CheckCircle, XCircle, Settings } from "lucide-react"

export default function WhatsAppPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="WhatsApp Settings" subtitle="Configure your WhatsApp Business integration" />

            <div className="flex-1 p-6 space-y-6">
                {/* Connection Status */}
                <Card>
                    <CardHeader>
                        <CardTitle>Connection Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                            <div className="flex-1">
                                <h4 className="font-semibold">Connected</h4>
                                <p className="text-sm text-muted-foreground">+229 97 XX XX XX</p>
                            </div>
                            <Button variant="outline" size="sm">
                                <Settings className="w-4 h-4 mr-2" />
                                Configure
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Webhook Configuration */}
                <Card>
                    <CardHeader>
                        <CardTitle>Webhook Configuration</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Webhook URL</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border rounded-lg bg-muted"
                                value="https://api.xoli.app/webhook/whatsapp"
                                readOnly
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium mb-2 block">Verify Token</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border rounded-lg bg-muted"
                                value="••••••••••••••••"
                                readOnly
                            />
                        </div>
                        <Button>Update Webhook</Button>
                    </CardContent>
                </Card>

                {/* Message Templates */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Message Templates (HSM)</CardTitle>
                        <Button size="sm">+ New Template</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                                    <div>
                                        <h4 className="font-medium">Welcome Message {i}</h4>
                                        <p className="text-sm text-muted-foreground">Approved • Last used 2 days ago</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm">Edit</Button>
                                        <Button variant="outline" size="sm">Delete</Button>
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
