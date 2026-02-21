"use client"

import { useState } from "react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
    Search, Plus, Download, Upload, Users, Tag, Filter,
    MessageSquare, Trash2, MoreHorizontal, CheckSquare, Square,
    UserCheck, UserX, Star, Phone, Clock, ChevronDown
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type ContactTag = "VIP" | "Lead" | "Client" | "Inactif" | "Support" | "Nouveau"

const tagConfig: Record<ContactTag, string> = {
    VIP: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    Lead: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    Client: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    Inactif: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    Support: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    Nouveau: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
}

interface Contact {
    id: number
    name: string
    phone: string
    tags: ContactTag[]
    lastMessage: string
    lastActive: string
    segment: string
    messageCount: number
    optedIn: boolean
}

const contacts: Contact[] = [
    { id: 1, name: "Amina Diallo", phone: "+229 96 11 22 33", tags: ["VIP", "Client"], lastMessage: "Merci pour la livraison rapide !", lastActive: "Il y a 2h", segment: "premium", messageCount: 34, optedIn: true },
    { id: 2, name: "Kofi Asante", phone: "+229 97 44 55 66", tags: ["Lead"], lastMessage: "Est-ce que vous avez le produit X en stock ?", lastActive: "Il y a 5h", segment: "standard", messageCount: 7, optedIn: true },
    { id: 3, name: "Félicité Honvou", phone: "+229 95 77 88 99", tags: ["Client", "Support"], lastMessage: "Mon colis n'est toujours pas arrivé...", lastActive: "Il y a 1j", segment: "standard", messageCount: 12, optedIn: true },
    { id: 4, name: "Jérôme Agossou", phone: "+229 96 33 44 55", tags: ["Nouveau"], lastMessage: "Bonjour, quels sont vos horaires d'ouverture ?", lastActive: "Il y a 2j", segment: "standard", messageCount: 2, optedIn: true },
    { id: 5, name: "Mariama Touré", phone: "+229 97 66 77 88", tags: ["VIP", "Lead"], lastMessage: "Je souhaite commander en gros.", lastActive: "Il y a 3j", segment: "premium", messageCount: 21, optedIn: true },
    { id: 6, name: "Basile Kpadé", phone: "+229 95 12 23 34", tags: ["Inactif"], lastMessage: "D'accord, je reviendrai.", lastActive: "Il y a 2 sem", segment: "standard", messageCount: 4, optedIn: false },
    { id: 7, name: "Prudence Amoussou", phone: "+229 96 45 56 67", tags: ["Client"], lastMessage: "Parfait, merci !", lastActive: "Il y a 4j", segment: "standard", messageCount: 18, optedIn: true },
    { id: 8, name: "Théodore Loko", phone: "+229 97 23 34 45", tags: ["Lead", "Nouveau"], lastMessage: "Quels sont vos tarifs de livraison ?", lastActive: "Il y a 6h", segment: "standard", messageCount: 3, optedIn: true },
]

const segments = [
    { id: "all", label: "Tous les contacts", count: contacts.length, icon: Users },
    { id: "VIP", label: "VIP", count: contacts.filter(c => c.tags.includes("VIP")).length, icon: Star },
    { id: "Lead", label: "Leads", count: contacts.filter(c => c.tags.includes("Lead")).length, icon: UserCheck },
    { id: "Client", label: "Clients", count: contacts.filter(c => c.tags.includes("Client")).length, icon: UserCheck },
    { id: "Support", label: "Support actif", count: contacts.filter(c => c.tags.includes("Support")).length, icon: MessageSquare },
    { id: "Inactif", label: "Inactifs", count: contacts.filter(c => c.tags.includes("Inactif")).length, icon: UserX },
    { id: "Nouveau", label: "Nouveaux", count: contacts.filter(c => c.tags.includes("Nouveau")).length, icon: Plus },
]

export default function ContactsPage() {
    const [search, setSearch] = useState("")
    const [activeSegment, setActiveSegment] = useState("all")
    const [sortBy, setSortBy] = useState("lastActive")
    const [selected, setSelected] = useState<number[]>([])
    const [optFilter, setOptFilter] = useState<string>("all")

    const filtered = contacts.filter(c => {
        const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.phone.includes(search) ||
            c.lastMessage.toLowerCase().includes(search.toLowerCase())
        const matchSeg = activeSegment === "all" || c.tags.includes(activeSegment as ContactTag)
        const matchOpt = optFilter === "all" || (optFilter === "opted" ? c.optedIn : !c.optedIn)
        return matchSearch && matchSeg && matchOpt
    })

    const toggleSelect = (id: number) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
    const toggleAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(c => c.id))

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Contacts" subtitle="Gérez et segmentez vos contacts WhatsApp" />

            <div className="flex-1 flex min-h-0">
                {/* Left: Segments Sidebar */}
                <div className="hidden lg:flex flex-col w-56 border-r p-4 gap-1 shrink-0">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Segments</p>
                    {segments.map((seg) => {
                        const Icon = seg.icon
                        return (
                            <button
                                key={seg.id}
                                onClick={() => setActiveSegment(seg.id)}
                                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                                    activeSegment === seg.id
                                        ? "bg-primary text-primary-foreground"
                                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <Icon className="w-3.5 h-3.5" />
                                    {seg.label}
                                </span>
                                <span className={`text-xs rounded-full px-1.5 py-0.5 font-medium ${
                                    activeSegment === seg.id ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                                }`}>{seg.count}</span>
                            </button>
                        )
                    })}

                    <Separator className="my-3" />

                    <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                        <Plus className="w-3.5 h-3.5" />
                        Nouveau segment
                    </Button>
                </div>

                {/* Main content */}
                <div className="flex-1 flex flex-col min-w-0 p-6 gap-4">
                    {/* Toolbar */}
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                        <div className="flex gap-2 flex-1 flex-wrap">
                            <div className="relative flex-1 min-w-48">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input placeholder="Nom, téléphone, message..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
                            </div>
                            <Select value={optFilter} onValueChange={(v) => setOptFilter(v || "all")}>
                                <SelectTrigger className="w-36"><SelectValue placeholder="Opt-in" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous</SelectItem>
                                    <SelectItem value="opted">Opt-in ✓</SelectItem>
                                    <SelectItem value="nopt">Non opt-in</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={sortBy} onValueChange={(v) => setSortBy(v || "lastActive")}>
                                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="lastActive">Dernière activité</SelectItem>
                                    <SelectItem value="name">Nom A–Z</SelectItem>
                                    <SelectItem value="messages">Nb messages</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline">
                                <Upload className="w-4 h-4 mr-2" />
                                Importer CSV
                            </Button>
                            <Button variant="outline">
                                <Download className="w-4 h-4 mr-2" />
                                Exporter
                            </Button>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Ajouter
                            </Button>
                        </div>
                    </div>

                    {/* Bulk actions bar */}
                    {selected.length > 0 && (
                        <div className="flex items-center gap-3 px-4 py-2.5 bg-primary/5 border border-primary/20 rounded-lg">
                            <p className="text-sm font-medium">{selected.length} contact(s) sélectionné(s)</p>
                            <div className="flex gap-2 ml-auto">
                                <Button variant="outline" size="sm">
                                    <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                                    Envoyer un message
                                </Button>
                                <Button variant="outline" size="sm">
                                    <Tag className="w-3.5 h-3.5 mr-1.5" />
                                    Ajouter un tag
                                </Button>
                                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                                    Supprimer
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Contact Table */}
                    <Card className="flex-1">
                        <CardContent className="p-0">
                            {/* Table header */}
                            <div className="flex items-center gap-4 px-4 py-3 border-b bg-muted/30 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                <button onClick={toggleAll} className="shrink-0">
                                    {selected.length === filtered.length && filtered.length > 0
                                        ? <CheckSquare className="w-4 h-4 text-primary" />
                                        : <Square className="w-4 h-4" />
                                    }
                                </button>
                                <span className="flex-1 min-w-0">Contact</span>
                                <span className="hidden sm:block w-28">Tags</span>
                                <span className="hidden md:block flex-1 min-w-0">Dernier message</span>
                                <span className="hidden lg:block w-24 text-right">Activité</span>
                                <span className="w-8" />
                            </div>

                            {/* Rows */}
                            <div className="divide-y">
                                {filtered.length === 0 ? (
                                    <div className="py-16 text-center text-muted-foreground">
                                        <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                        <p className="text-sm">Aucun contact trouvé</p>
                                    </div>
                                ) : filtered.map((contact) => {
                                    const initials = contact.name.split(" ").map(n => n[0]).join("")
                                    const isSelected = selected.includes(contact.id)
                                    return (
                                        <div
                                            key={contact.id}
                                            className={`flex items-center gap-4 px-4 py-3 hover:bg-muted/20 transition-colors ${isSelected ? "bg-primary/5" : ""}`}
                                        >
                                            <button onClick={() => toggleSelect(contact.id)} className="shrink-0">
                                                {isSelected
                                                    ? <CheckSquare className="w-4 h-4 text-primary" />
                                                    : <Square className="w-4 h-4 text-muted-foreground" />
                                                }
                                            </button>

                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <Avatar className="size-9 shrink-0">
                                                    <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <p className="text-sm font-medium truncate">{contact.name}</p>
                                                        {!contact.optedIn && (
                                                            <span className="text-[10px] text-muted-foreground bg-muted px-1 rounded">No opt-in</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Phone className="w-3 h-3" />
                                                        {contact.phone}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="hidden sm:flex w-28 flex-wrap gap-1">
                                                {contact.tags.map(tag => (
                                                    <span key={tag} className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${tagConfig[tag]}`}>{tag}</span>
                                                ))}
                                            </div>

                                            <div className="hidden md:block flex-1 min-w-0">
                                                <p className="text-sm text-muted-foreground truncate">{contact.lastMessage}</p>
                                                <p className="text-xs text-muted-foreground">{contact.messageCount} messages</p>
                                            </div>

                                            <div className="hidden lg:flex items-center gap-1 w-24 justify-end text-xs text-muted-foreground">
                                                <Clock className="w-3 h-3" />
                                                {contact.lastActive}
                                            </div>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 shrink-0"><MoreHorizontal className="w-4 h-4" /></Button>} />
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>
                                                        <MessageSquare className="w-4 h-4 mr-2" />
                                                        Envoyer un message
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Tag className="w-4 h-4 mr-2" />
                                                        Gérer les tags
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <UserCheck className="w-4 h-4 mr-2" />
                                                        Voir l'historique
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-destructive">
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        Supprimer
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <p>{filtered.length} contact(s) affiché(s) sur {contacts.length}</p>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled>Précédent</Button>
                            <Button variant="outline" size="sm" disabled>Suivant</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
