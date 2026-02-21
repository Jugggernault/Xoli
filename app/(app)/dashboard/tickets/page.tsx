import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TicketIcon, Clock, User } from "lucide-react"

const tickets = [
    { id: "T-001", title: "Livraison en retard", status: "Ouvert", priority: "Haute", assignee: "Alice M.", created: "il y a 2h" },
    { id: "T-002", title: "Question sur le produit", status: "En cours", priority: "Moyenne", assignee: "Bob D.", created: "il y a 5h" },
    { id: "T-003", title: "Demande de remboursement", status: "Ouvert", priority: "Haute", assignee: "Non assigné", created: "il y a 1j" },
    { id: "T-004", title: "Problème de paiement", status: "Résolu", priority: "Basse", assignee: "Charlie N.", created: "il y a 2j" },
]

export default function TicketsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Tickets" subtitle="Gérez les tickets de support et les escalades" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Tickets Ouverts</CardTitle>
                            <TicketIcon className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">23</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">En Cours</CardTitle>
                            <Clock className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">12</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Résolus Aujourd'hui</CardTitle>
                            <User className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">8</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Tickets List */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Tous les Tickets</CardTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">Filtrer</Button>
                            <Button size="sm">+ Nouveau Ticket</Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {tickets.map((ticket) => (
                                <div key={ticket.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded ${ticket.priority === 'Haute' ? 'bg-red-100 text-red-700' :
                                                    ticket.priority === 'Moyenne' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-blue-100 text-blue-700'
                                                }`}>
                                                {ticket.priority}
                                            </span>
                                        </div>
                                        <h4 className="font-medium mb-1">{ticket.title}</h4>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <span>{ticket.assignee}</span>
                                            <span>•</span>
                                            <span>{ticket.created}</span>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded text-sm font-medium ${ticket.status === 'Ouvert' ? 'bg-yellow-100 text-yellow-700' :
                                            ticket.status === 'En cours' ? 'bg-blue-100 text-blue-700' :
                                                'bg-green-100 text-green-700'
                                        }`}>
                                        {ticket.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
