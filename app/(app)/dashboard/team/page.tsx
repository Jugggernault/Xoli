import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Mail, Shield } from "lucide-react"

const team = [
    { name: "Alice Martin", email: "alice@acme.com", role: "Propriétaire", status: "Actif" },
    { name: "Bob Dupont", email: "bob@acme.com", role: "Manager", status: "Actif" },
    { name: "Charlie Nkosi", email: "charlie@acme.com", role: "Agent", status: "Actif" },
    { name: "Diana Santos", email: "diana@acme.com", role: "Observateur", status: "En attente" },
]

export default function TeamPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Équipe" subtitle="Gérez les membres de l'équipe et les permissions" />

            <div className="flex-1 p-6 space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <p className="text-muted-foreground">
                        Invitez des membres et assignez des rôles pour contrôler l'accès
                    </p>
                    <Button>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Inviter un Membre
                    </Button>
                </div>

                {/* Roles Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>Permissions des Rôles</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-4">
                            {[
                                { role: "Propriétaire", desc: "Accès complet à toutes les fonctionnalités" },
                                { role: "Manager", desc: "Gérer l'équipe et les paramètres" },
                                { role: "Agent", desc: "Traitement des tickets et messages" },
                                { role: "Observateur", desc: "Accès en lecture seule" },
                            ].map((item) => (
                                <div key={item.role} className="p-3 border rounded-lg">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Shield className="w-4 h-4 text-primary" />
                                        <h4 className="font-semibold">{item.role}</h4>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Team Members */}
                <Card>
                    <CardHeader>
                        <CardTitle>Membres de l'Équipe</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {team.map((member, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                                    <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium">{member.name}</h4>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Mail className="w-3 h-3" />
                                            <span>{member.email}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm font-medium">{member.role}</span>
                                        <span className={`text-xs px-2 py-1 rounded ${member.status === 'Actif' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {member.status}
                                        </span>
                                        <Button variant="outline" size="sm">Éditer</Button>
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
