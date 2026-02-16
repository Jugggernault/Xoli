import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TicketIcon, Clock, User } from "lucide-react"

const tickets = [
    { id: "T-001", title: "Livraison en retard", status: "Open", priority: "High", assignee: "Alice M.", created: "2h ago" },
    { id: "T-002", title: "Question sur le produit", status: "In Progress", priority: "Medium", assignee: "Bob D.", created: "5h ago" },
    { id: "T-003", title: "Demande de remboursement", status: "Open", priority: "High", assignee: "Unassigned", created: "1d ago" },
    { id: "T-004", title: "Problème de paiement", status: "Resolved", priority: "Low", assignee: "Charlie N.", created: "2d ago" },
]

export default function TicketsPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Tickets" subtitle="Manage support tickets and escalations" />

            <div className="flex-1 p-6 space-y-6">
                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                            <TicketIcon className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">23</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                            <Clock className="w-4 h-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">12</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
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
                        <CardTitle>All Tickets</CardTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">Filter</Button>
                            <Button size="sm">+ New Ticket</Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {tickets.map((ticket) => (
                                <div key={ticket.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded ${ticket.priority === 'High' ? 'bg-red-100 text-red-700' :
                                                    ticket.priority === 'Medium' ? 'bg-orange-100 text-orange-700' :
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
                                    <span className={`px-3 py-1 rounded text-sm font-medium ${ticket.status === 'Open' ? 'bg-yellow-100 text-yellow-700' :
                                            ticket.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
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
