"use client"

import { useEffect, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import {
    Shield, Plus, Pencil, Trash2, X,
    UserPlus, MoreHorizontal, Mail
} from "lucide-react"
import { SearchIcon } from "@/components/ui/search"
import { ClockIcon } from "@/components/ui/clock"
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import type { Id, Doc } from "@/convex/_generated/dataModel"
import { MemberRowSkeleton } from "@/components/ui/skeletons"

const roleLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
    owner: { label: "Propriétaire", variant: "default" },
    manager: { label: "Responsable", variant: "secondary" },
    agent: { label: "Agent", variant: "outline" },
    viewer: { label: "Lecteur", variant: "outline" },
}

export default function TeamPage() {
    const { data: session } = authClient.useSession()
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const members = useQuery(
        api.enterprise.listTeamMembers,
        orgProfile?._id ? { orgId: orgProfile._id, search: "" } : "skip"
    )

    const bootstrapOwner = useMutation(api.enterprise.bootstrapOwnerMember)
    const inviteMember = useMutation(api.enterprise.inviteTeamMember)
    const updateRole = useMutation(api.enterprise.updateTeamMemberRole)
    const removeMember = useMutation(api.enterprise.removeTeamMember)

    const [search, setSearch] = useState("")
    const [showInvite, setShowInvite] = useState(false)
    const [inviteEmail, setInviteEmail] = useState("")
    const [inviteRole, setInviteRole] = useState("agent")

    useEffect(() => {
        if (!orgProfile?._id || !session?.user || !members || members.length > 0) return
        void bootstrapOwner({
            orgId: orgProfile._id,
            ownerName: session.user.name ?? "Owner",
            ownerEmail: session.user.email,
        })
    }, [bootstrapOwner, members, orgProfile?._id, session?.user])

    const filtered = (members ?? []).filter((m: Doc<"team_members">) =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.email.toLowerCase().includes(search.toLowerCase())
    )

    const MAX_MEMBERS = 4
    const totalMembers = (members ?? []).length
    const atLimit = totalMembers >= MAX_MEMBERS

    const changeRole = async (id: Id<"team_members">, role: string) => {
        try {
            await updateRole({ memberId: id, role: role as "owner" | "manager" | "agent" | "viewer" })
        } catch (err: any) {
            const msg: string = err?.message ?? ""
            toast.error("Impossible de modifier le rôle", { description: msg || undefined })
        }
    }

    const remove = async (id: Id<"team_members">) => {
        try {
            await removeMember({ memberId: id })
            toast.success("Membre retiré")
        } catch (err: any) {
            const msg: string = err?.message ?? ""
            toast.error("Impossible de retirer ce membre", { description: msg || undefined })
        }
    }

    const formatLastActive = (value?: number) => {
        if (!value) return "-"
        return new Date(value).toLocaleDateString("fr-FR")
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Équipe" subtitle="Gérez les membres et les niveaux d'accès" />

            <div className="flex-1 p-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Ajoutez des collaborateurs et contrôlez leurs permissions.{" "}
                            <button className="underline underline-offset-2 hover:text-foreground transition-colors">
                                Voir le guide des permissions
                            </button>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${atLimit ? "bg-destructive/10 text-destructive border-destructive/20" : "bg-muted text-muted-foreground border-transparent"}`}>
                            {totalMembers}/{MAX_MEMBERS} membres
                        </span>
                        <Button onClick={() => setShowInvite(true)} disabled={atLimit}>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Inviter un membre
                        </Button>
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher..."
                        className="pl-9"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* Members count */}
                <p className="text-sm text-muted-foreground">{filtered.length} membre{filtered.length > 1 ? "s" : ""} affiché{filtered.length > 1 ? "s" : ""}</p>

                {/* Members list */}
                <Card>
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {members === undefined
                                ? Array.from({ length: 3 }).map((_, i) => <MemberRowSkeleton key={i} />)
                                : filtered.map((member: Doc<"team_members">) => {
                                const role = roleLabels[member.role]
                                const initials = member.name !== "Invitation en attente"
                                    ? member.name.split(" ").map((n: string) => n[0]).join("").toUpperCase()
                                    : "?"
                                const isPending = member.status === "pending"
                                return (
                                        <div key={member._id} className="flex items-center gap-4 px-4 py-3.5 transition-colors duration-150 hover:bg-muted/30">
                                        {/* Avatar */}
                                        <Avatar className="size-9 shrink-0">
                                            <AvatarFallback className={isPending ? "text-muted-foreground bg-muted text-xs" : "text-xs"}>
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className={`text-sm font-medium truncate ${isPending ? "text-muted-foreground italic" : ""}`}>
                                                    {member.name}
                                                </p>
                                                {isPending && (
                                                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                                                        En attente
                                                    </span>
                                                )}
                                            </div>
                                                <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                                                <Mail className="w-3 h-3 shrink-0" />
                                                {member.email}
                                            </p>
                                        </div>

                                        {/* Last active */}
                                        <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground w-28">
                                            <ClockIcon size={12} className="shrink-0" />
                                            {formatLastActive(member.lastActiveAt)}
                                        </div>

                                        {/* Role selector */}
                                        <Select
                                            value={member.role}
                                            onValueChange={(v) => void changeRole(member._id, v || "agent")}
                                            disabled={member.role === "owner"}
                                        >
                                            <SelectTrigger className="w-36 h-8 text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="owner">Propriétaire</SelectItem>
                                                <SelectItem value="manager">Responsable</SelectItem>
                                                <SelectItem value="agent">Agent</SelectItem>
                                                <SelectItem value="viewer">Lecteur</SelectItem>
                                            </SelectContent>
                                        </Select>

                                        {/* Actions */}
                                        <DropdownMenu>
                                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 shrink-0"><MoreHorizontal className="w-4 h-4" /></Button>} />
                                            <DropdownMenuContent align="end">
                                                {isPending && (
                                                    <DropdownMenuItem>
                                                        <Mail className="w-4 h-4 mr-2" />
                                                        Renvoyer l'invitation
                                                    </DropdownMenuItem>
                                                )}
                                                {!isPending && (
                                                    <DropdownMenuItem>
                                                        <Pencil className="w-4 h-4 mr-2" />
                                                        Modifier
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    disabled={member.role === "owner"}
                                                    onClick={() => void remove(member._id)}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    {isPending ? "Annuler l'invitation" : "Retirer"}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Role permissions reference */}
                <Card>
                    <div className="flex items-center gap-2 px-4 pt-4 pb-3 border-b">
                        <Shield className="w-4 h-4 text-muted-foreground" />
                        <p className="text-sm font-medium">Permissions par rôle</p>
                    </div>
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {[
                                {
                                    role: "Propriétaire",
                                    desc: "Accès complet : paramètres société, WhatsApp, facturation et gestion de l'équipe",
                                    perms: ["Tout accès", "Paramètres société", "WhatsApp & Agent IA", "Facturation", "Gestion équipe"],
                                },
                                {
                                    role: "Responsable",
                                    desc: "Gestion opérationnelle : contacts, messages, diffusions, flux, KB, templates et invitations",
                                    perms: ["Contacts", "Messages", "Diffusion", "Flux", "KB & Documents", "Templates", "Inviter des membres"],
                                },
                                {
                                    role: "Agent",
                                    desc: "Traitement des tickets et envoi de messages dans les conversations actives",
                                    perms: ["Messages (envoi)", "Tickets", "Contacts (lecture)"],
                                },
                                {
                                    role: "Lecteur",
                                    desc: "Consultation uniquement, aucune modification possible",
                                    perms: ["Lecture seule"],
                                },
                            ].map((item) => (
                                <div key={item.role} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3">
                                    <div className="sm:w-32 shrink-0">
                                        <p className="text-sm font-medium">{item.role}</p>
                                        <p className="text-xs text-muted-foreground hidden sm:block">{item.desc}</p>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {item.perms.map((p) => (
                                            <Badge key={p} variant="outline" className="text-xs font-normal">{p}</Badge>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Invite Modal */}
            {showInvite && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowInvite(false)}>
                    <div className="bg-background rounded-xl shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b">
                            <p className="font-semibold">Inviter un membre</p>
                            <Button variant="ghost" size="icon" onClick={() => setShowInvite(false)}><X className="w-4 h-4" /></Button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="space-y-1.5">
                                <Label>Adresse e-mail</Label>
                                <Input
                                    type="email"
                                    placeholder="collaborateur@entreprise.bj"
                                    value={inviteEmail}
                                    onChange={e => setInviteEmail(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Rôle</Label>
                                <Select value={inviteRole} onValueChange={(v) => setInviteRole(v || "agent")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manager">Responsable</SelectItem>
                                        <SelectItem value="agent">Agent</SelectItem>
                                        <SelectItem value="viewer">Lecteur</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground">
                                    {inviteRole === "manager" && "Accès à la gestion des contacts, messages et flux."}
                                    {inviteRole === "agent" && "Peut traiter les tickets et messages entrants."}
                                    {inviteRole === "viewer" && "Peut consulter le tableau de bord sans modifier."}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2 p-4 border-t">
                            <Button variant="outline" className="flex-1" onClick={() => setShowInvite(false)}>Annuler</Button>
                            <Button
                                className="flex-1"
                                disabled={!inviteEmail}
                                onClick={async () => {
                                    if (!orgProfile?._id || !session?.user?.id) return
                                    try {
                                        await inviteMember({
                                            orgId: orgProfile._id,
                                            email: inviteEmail,
                                            role: inviteRole as "owner" | "manager" | "agent" | "viewer",
                                            invitedByBetterAuthUserId: session.user.id,
                                            inviterName: session.user.name ?? undefined,
                                        })
                                        toast.success("Invitation envoyée", {
                                            description: `Un email a été envoyé à ${inviteEmail}`
                                        })
                                    } catch (err: any) {
                                        const msg: string = err?.message ?? ""
                                        if (msg.includes("Limite")) {
                                            toast.error("Limite atteinte", { description: msg })
                                        } else if (msg.includes("Permission") || msg.includes("Accès")) {
                                            toast.error("Permission refusée", { description: "Seuls les propriétaires et responsables peuvent inviter des membres." })
                                        } else {
                                            toast.error("Impossible d'envoyer l'invitation", { description: msg || undefined })
                                        }
                                    }
                                    setInviteEmail("")
                                    setShowInvite(false)
                                }}
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Envoyer l'invitation
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
