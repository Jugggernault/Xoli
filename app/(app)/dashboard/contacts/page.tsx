"use client"

import { useState } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id, Doc } from "@/convex/_generated/dataModel"
import { TopNav } from "@/components/app/TopNav"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet"
import { Phone, X, Lock } from "lucide-react"
import { SearchIcon } from "@/components/ui/search"
import { UsersIcon } from "@/components/ui/users"
import { MessageSquareIcon } from "@/components/ui/message-square"
import { PlusIcon } from "@/components/ui/plus"
import { Skeleton } from "@/components/ui/skeleton"

const TAG_STYLES: Record<string, string> = {
    VIP: "bg-amber-100 text-amber-700",
    Lead: "bg-blue-100 text-blue-700",
    Client: "bg-green-100 text-green-700",
    Inactif: "bg-gray-100 text-gray-600",
    Support: "bg-red-100 text-red-700",
    Nouveau: "bg-purple-100 text-purple-700",
}

const AUTO_TAGS = ["Inactif", "Nouveau"]
const PRESET_TAGS = ["VIP", "Lead", "Client", "Support"]

function formatRelative(ts?: number) {
    if (!ts) return "—"
    const diff = Date.now() - ts
    if (diff < 60_000) return "maintenant"
    if (diff < 3_600_000) return `il y a ${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `il y a ${Math.floor(diff / 3_600_000)}h`
    return `il y a ${Math.floor(diff / 86_400_000)}j`
}

function initials(name?: string, waId?: string) {
    if (name) {
        const parts = name.split(" ")
        return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
    }
    return (waId ?? "?")[0].toUpperCase()
}

export default function ContactsPage() {
    const [search, setSearch] = useState("")
    const [selectedContact, setSelectedContact] = useState<{
        _id: Id<"contacts">
        name?: string
        waId: string
        displayPhone?: string
        tags: string[]
    } | null>(null)
    const [tagInput, setTagInput] = useState("")

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const orgId = orgProfile?._id

    const contacts = useQuery(
        api.conversations.getContacts,
        orgId ? { orgId } : "skip"
    )

    const addTag = useMutation(api.contacts.addContactTag)
    const removeTag = useMutation(api.contacts.removeContactTag)

    const filtered = (contacts ?? []).filter(
        (c: Doc<"contacts">) =>
            !search ||
            (c.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
            (c.waId ?? "").includes(search) ||
            (c.displayPhone ?? "").includes(search)
    )

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Contacts" subtitle={`${contacts?.length ?? "—"} contacts WhatsApp`} />

            <div className="flex-1 p-6 space-y-5">
                {/* Stats bar */}
                <div className="grid gap-4 md:grid-cols-3">
                    {contacts === undefined ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-3 p-4 border rounded-lg bg-card">
                                <Skeleton className="w-5 h-5 rounded-full shrink-0" />
                                <div className="space-y-1.5">
                                    <Skeleton className="h-7 w-12" />
                                    <Skeleton className="h-3 w-20" />
                                </div>
                            </div>
                        ))
                    ) : (
                        <>
                        <div className="flex items-center gap-3 p-4 border rounded-lg bg-card transition-shadow duration-200 hover:shadow-sm">
                            <UsersIcon size={20} className="text-muted-foreground" />
                            <div>
                                <p className="text-2xl font-bold">{contacts?.length ?? "—"}</p>
                                <p className="text-xs text-muted-foreground">Total Contacts</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 border rounded-lg bg-card transition-shadow duration-200 hover:shadow-sm">
                            <MessageSquareIcon size={20} className="text-green-500" />
                            <div>
                                <p className="text-2xl font-bold">{contacts?.filter((c: Doc<"contacts">) => c.optedIn).length ?? "—"}</p>
                                <p className="text-xs text-muted-foreground">Opt-in actifs</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 border rounded-lg bg-card transition-shadow duration-200 hover:shadow-sm">
                            <Phone className="w-5 h-5 text-blue-500" />
                            <div>
                                <p className="text-2xl font-bold">
                                    {contacts?.reduce((sum: number, c: Doc<"contacts">) => sum + (c.messageCount ?? 0), 0) ?? "—"}
                                </p>
                                <p className="text-xs text-muted-foreground">Messages total</p>
                            </div>
                        </div>
                        </>
                    )}
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher un contact…"
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Contacts table */}
                <div className="border rounded-lg overflow-hidden">
                    {/* Header */}
                    <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 bg-muted/30 border-b text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        <span className="w-10" />
                        <span>Contact</span>
                        <span className="hidden md:block">Tags</span>
                        <span className="hidden md:block">Messages</span>
                        <span>Dernière activité</span>
                    </div>

                    {!contacts ? (
                        <div className="divide-y">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 items-center">
                                    <Skeleton className="w-9 h-9 rounded-full" />
                                    <div className="space-y-1.5">
                                        <Skeleton className="h-4 w-36" />
                                        <Skeleton className="h-3 w-24" />
                                    </div>
                                    <Skeleton className="h-4 w-16 hidden md:block" />
                                    <Skeleton className="h-4 w-8 hidden md:block" />
                                    <Skeleton className="h-3 w-14" />
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="py-12 text-center text-muted-foreground text-sm">
                            Aucun contact trouvé
                        </div>
                    ) : (
                        filtered.map((contact: Doc<"contacts">) => (
                            <div
                                key={contact._id}
                                className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b transition-colors duration-150 hover:bg-muted/30 items-center cursor-pointer"
                                onClick={() => setSelectedContact(contact)}
                            >
                                <Avatar className="w-9 h-9">
                                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                        {initials(contact.name, contact.waId)}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="min-w-0">
                                    <p className="font-medium text-sm truncate">{contact.name ?? contact.waId}</p>
                                    <p className="text-xs text-muted-foreground">{contact.displayPhone ?? contact.waId}</p>
                                </div>

                                <div className="hidden md:flex gap-1 flex-wrap justify-end">
                                    {contact.tags.slice(0, 2).map((tag: string) => (
                                        <Badge
                                            key={tag}
                                            variant="secondary"
                                            className={`text-[10px] h-4 px-1.5 ${TAG_STYLES[tag] ?? ""}`}
                                        >
                                            {tag}
                                        </Badge>
                                    ))}
                                    {contact.tags.length > 2 && (
                                        <span className="text-[10px] text-muted-foreground">+{contact.tags.length - 2}</span>
                                    )}
                                </div>

                                <span className="hidden md:block text-sm text-muted-foreground text-right">
                                    {contact.messageCount}
                                </span>

                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {formatRelative(contact.lastMessageAt)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Tag editor sheet */}
            <Sheet open={!!selectedContact} onOpenChange={(open) => { if (!open) setSelectedContact(null) }}>
                <SheetContent side="right">
                    <SheetHeader>
                        <SheetTitle>
                            {selectedContact?.name ?? selectedContact?.waId}
                        </SheetTitle>
                        <SheetDescription>
                            {selectedContact?.displayPhone ?? selectedContact?.waId}
                        </SheetDescription>
                    </SheetHeader>

                    <div className="p-4 space-y-4">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tags</p>

                        {/* Current tags */}
                        <div className="flex flex-wrap gap-2">
                            {selectedContact?.tags.map((tag) => {
                                const isAuto = AUTO_TAGS.includes(tag)
                                return (
                                    <Badge
                                        key={tag}
                                        variant="secondary"
                                        className={`text-xs px-2 py-0.5 ${TAG_STYLES[tag] ?? ""}`}
                                    >
                                        {isAuto && <Lock className="w-3 h-3 mr-1 opacity-50" />}
                                        {tag}
                                        {!isAuto && (
                                            <button
                                                className="ml-1 hover:text-destructive"
                                                onClick={async () => {
                                                    await removeTag({ contactId: selectedContact._id, tag })
                                                    setSelectedContact((prev) =>
                                                        prev ? { ...prev, tags: prev.tags.filter((t) => t !== tag) } : null
                                                    )
                                                }}
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        )}
                                    </Badge>
                                )
                            })}
                            {selectedContact?.tags.length === 0 && (
                                <p className="text-sm text-muted-foreground">Aucun tag</p>
                            )}
                        </div>

                        {/* Quick add preset tags */}
                        <div>
                            <p className="text-xs text-muted-foreground mb-2">Ajouter un tag</p>
                            <div className="flex flex-wrap gap-1.5">
                                {PRESET_TAGS.filter(
                                    (t) => !selectedContact?.tags.includes(t)
                                ).map((tag) => (
                                    <Button
                                        key={tag}
                                        variant="outline"
                                        size="sm"
                                        className="text-xs h-7"
                                        onClick={async () => {
                                            await addTag({ contactId: selectedContact!._id, tag })
                                            setSelectedContact((prev) =>
                                                prev ? { ...prev, tags: [...prev.tags, tag] } : null
                                            )
                                        }}
                                    >
                                        <PlusIcon size={12} className="mr-1" />
                                        {tag}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Custom tag input */}
                        <div className="flex gap-2">
                            <Input
                                placeholder="Tag personnalisé…"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={async (e) => {
                                    if (e.key === "Enter" && tagInput.trim()) {
                                        const tag = tagInput.trim()
                                        if (!selectedContact?.tags.includes(tag) && !AUTO_TAGS.includes(tag)) {
                                            await addTag({ contactId: selectedContact!._id, tag })
                                            setSelectedContact((prev) =>
                                                prev ? { ...prev, tags: [...prev.tags, tag] } : null
                                            )
                                        }
                                        setTagInput("")
                                    }
                                }}
                                className="flex-1"
                            />
                            <Button
                                size="sm"
                                disabled={!tagInput.trim()}
                                onClick={async () => {
                                    const tag = tagInput.trim()
                                    if (tag && !selectedContact?.tags.includes(tag) && !AUTO_TAGS.includes(tag)) {
                                        await addTag({ contactId: selectedContact!._id, tag })
                                        setSelectedContact((prev) =>
                                            prev ? { ...prev, tags: [...prev.tags, tag] } : null
                                        )
                                    }
                                    setTagInput("")
                                }}
                            >
                                Ajouter
                            </Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    )
}
