import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Mail, Shield } from "lucide-react"

const team = [
    { name: "Alice Martin", email: "alice@acme.com", role: "Owner", status: "Active" },
    { name: "Bob Dupont", email: "bob@acme.com", role: "Manager", status: "Active" },
    { name: "Charlie Nkosi", email: "charlie@acme.com", role: "Agent", status: "Active" },
    { name: "Diana Santos", email: "diana@acme.com", role: "Viewer", status: "Pending" },
]

export default function TeamPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Team" subtitle="Manage team members and permissions" />

            <div className="flex-1 p-6 space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <p className="text-muted-foreground">
                        Invite team members and assign roles to control access
                    </p>
                    <Button>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Invite Member
                    </Button>
                </div>

                {/* Roles Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>Role Permissions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-4">
                            {[
                                { role: "Owner", desc: "Full access to all features" },
                                { role: "Manager", desc: "Manage team and settings" },
                                { role: "Agent", desc: "Handle tickets and messages" },
                                { role: "Viewer", desc: "Read-only access" },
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
                        <CardTitle>Team Members</CardTitle>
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
                                        <span className={`text-xs px-2 py-1 rounded ${member.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {member.status}
                                        </span>
                                        <Button variant="outline" size="sm">Edit</Button>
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
