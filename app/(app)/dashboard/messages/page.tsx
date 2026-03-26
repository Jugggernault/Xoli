"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { usePaginatedQuery, useQuery, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { TopNav } from "@/components/app/TopNav"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Bot, User, RefreshCw, Send } from "lucide-react"
import { ConvRowSkeleton } from "@/components/ui/skeletons"

const STATUS_LABELS: Record<string, string> = {
    bot: "Bot",
    open: "Ouvert",
    human: "Escaladé",
    pending: "En attente",
    resolved: "Résolu",
}

const STATUS_STYLES: Record<string, string> = {
    bot: "bg-green-100 text-green-700",
    open: "bg-blue-100 text-blue-700",
    human: "bg-orange-100 text-orange-700",
    pending: "bg-yellow-100 text-yellow-700",
    resolved: "bg-gray-100 text-gray-600",
}

function formatRelative(ts: number) {
    const diff = Date.now() - ts
    if (diff < 60_000) return "maintenant"
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`
    return `${Math.floor(diff / 86_400_000)}j`
}

function formatTime(ts: number) {
    return new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
}

export default function MessagesPage() {
    const [search, setSearch] = useState("")
    const [selectedConvId, setSelectedConvId] = useState<Id<"conversations"> | null>(null)
    const [messageText, setMessageText] = useState("")
    const [sending, setSending] = useState(false)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const sentinelRef = useRef<HTMLDivElement>(null)

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const orgId = orgProfile?._id

    const {
        results: conversations,
        status: convStatus,
        loadMore,
    } = usePaginatedQuery(
        api.conversations.getConversationsPaginated,
        orgId ? { orgId } : "skip",
        { initialNumItems: 20 }
    )

    // Infinite scroll — load more conversations when sentinel enters viewport
    useEffect(() => {
        const el = sentinelRef.current
        if (!el) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && convStatus === "CanLoadMore") {
                    loadMore(20)
                }
            },
            { threshold: 0.1 }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [convStatus, loadMore])

    const messages = useQuery(
        api.conversations.getMessages,
        selectedConvId ? { conversationId: selectedConvId } : "skip"
    )

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const sendMessage = useAction(api.conversations.sendHumanMessage)

    const handleSend = useCallback(async () => {
        const text = messageText.trim()
        if (!text || !selectedConvId || sending) return
        setSending(true)
        setMessageText("")
        try {
            await sendMessage({ conversationId: selectedConvId, text })
        } finally {
            setSending(false)
        }
    }, [messageText, selectedConvId, sending, sendMessage])

    const filtered = (conversations ?? []).filter(
        (c) =>
            !search ||
            c.contactName.toLowerCase().includes(search.toLowerCase()) ||
            c.contactPhone.includes(search) ||
            (c.lastMessagePreview ?? "").toLowerCase().includes(search.toLowerCase())
    )

    const selectedConv = (conversations ?? []).find((c) => c._id === selectedConvId)

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Messages" subtitle="Conversations WhatsApp" />

            <div className="flex-1 flex overflow-hidden">
                {/* Conversations List */}
                <div className="w-80 border-r flex flex-col shrink-0">
                    <div className="p-4 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher des conversations..."
                                className="pl-9"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {convStatus === "LoadingFirstPage" ? (
                            <div className="flex flex-col">
                                {Array.from({ length: 8 }).map((_, i) => <ConvRowSkeleton key={i} />)}
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">
                                Aucune conversation
                            </div>
                        ) : (
                            <>
                                {filtered.map((conv) => (
                                    <div
                                        key={conv._id}
                                        onClick={() => setSelectedConvId(conv._id as Id<"conversations">)}
                                        className={`p-4 border-b transition-colors duration-150 hover:bg-muted/50 active:bg-muted ${
                                            selectedConvId === conv._id ? "bg-muted/50" : ""
                                        }`}
                                    >
                                        <div className="flex items-start justify-between mb-1">
                                            <div className="font-semibold text-sm truncate flex-1">{conv.contactName}</div>
                                            <div className="text-xs text-muted-foreground ml-2 shrink-0">
                                                {formatRelative(conv.lastMessageAt)}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="text-xs text-muted-foreground truncate flex-1">
                                                {conv.lastMessagePreview ?? "—"}
                                            </div>
                                            {conv.unreadCount > 0 && (
                                                <div className="size-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs shrink-0">
                                                    {conv.unreadCount}
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-1">
                                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[conv.status] ?? "bg-gray-100 text-gray-600"}`}>
                                                {STATUS_LABELS[conv.status] ?? conv.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {/* Infinite scroll sentinel */}
                                <div ref={sentinelRef} className="py-2 flex justify-center">
                                    {convStatus === "LoadingMore" && (
                                        <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground" />
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Message Thread */}
                <div className="flex-1 flex flex-col min-w-0">
                    {!selectedConv ? (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground">
                            <p className="text-sm">Sélectionnez une conversation</p>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b">
                                <h3 className="font-semibold">{selectedConv.contactName}</h3>
                                <p className="text-sm text-muted-foreground">{selectedConv.contactPhone}</p>
                            </div>

                            <div className="flex-1 p-6 overflow-y-auto space-y-3">
                                {!messages ? (
                                    <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Chargement…
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="text-center text-muted-foreground text-sm py-8">
                                        Aucun message
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isOutbound = msg.direction === "outbound"
                                        return (
                                            <div key={msg._id} className={`flex items-end gap-2 ${isOutbound ? "justify-end" : "justify-start"}`}>
                                                {!isOutbound && (
                                                    <div className="size-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                                                        <User className="w-3 h-3" />
                                                    </div>
                                                )}
                                                <div className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-2 ${
                                                    isOutbound
                                                        ? "bg-primary text-primary-foreground rounded-br-sm"
                                                        : "bg-muted rounded-bl-sm"
                                                }`}>
                                                    <p className="text-sm">{msg.text ?? `[${msg.type}]`}</p>
                                                    <div className={`text-[10px] mt-1 ${isOutbound ? "text-primary-foreground/70 text-right" : "text-muted-foreground"}`}>
                                                        {formatTime(msg.waTimestamp)}
                                                        {isOutbound && (msg.sentByAgent ? " · IA" : " · Humain")}
                                                    </div>
                                                </div>
                                                {isOutbound && (
                                                    <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                                        <Bot className="w-3 h-3 text-primary" />
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Send input */}
                            <div className="p-4 border-t flex gap-2">
                                <Input
                                    placeholder="Tapez un message…"
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault()
                                            handleSend()
                                        }
                                    }}
                                    disabled={sending}
                                    className="flex-1"
                                />
                                <Button
                                    size="icon"
                                    onClick={handleSend}
                                    disabled={!messageText.trim() || sending}
                                >
                                    {sending ? (
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Send className="w-4 h-4" />
                                    )}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}


const STATUS_LABELS: Record<string, string> = {
    bot: "Bot",
    open: "Ouvert",
    human: "Escaladé",
    pending: "En attente",
    resolved: "Résolu",
}

const STATUS_STYLES: Record<string, string> = {
    bot: "bg-green-100 text-green-700",
    open: "bg-blue-100 text-blue-700",
    human: "bg-orange-100 text-orange-700",
    pending: "bg-yellow-100 text-yellow-700",
    resolved: "bg-gray-100 text-gray-600",
}

function formatRelative(ts: number) {
    const diff = Date.now() - ts
    if (diff < 60_000) return "maintenant"
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`
    return `${Math.floor(diff / 86_400_000)}j`
}

function formatTime(ts: number) {
    return new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
}

export default function MessagesPage() {
    const [search, setSearch] = useState("")
    const [selectedConvId, setSelectedConvId] = useState<Id<"conversations"> | null>(null)

    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const orgId = orgProfile?._id

    const conversations = useQuery(
        api.conversations.getConversations,
        orgId ? { orgId } : "skip"
    )

    const messages = useQuery(
        api.conversations.getMessages,
        selectedConvId ? { conversationId: selectedConvId } : "skip"
    )

    const filtered = (conversations ?? []).filter(
        (c) =>
            !search ||
            c.contactName.toLowerCase().includes(search.toLowerCase()) ||
            c.contactPhone.includes(search) ||
            (c.lastMessagePreview ?? "").toLowerCase().includes(search.toLowerCase())
    )

    const selectedConv = (conversations ?? []).find((c) => c._id === selectedConvId)

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Messages" subtitle="Conversations WhatsApp" />

            <div className="flex-1 flex overflow-hidden">
                {/* Conversations List */}
                <div className="w-80 border-r flex flex-col shrink-0">
                    <div className="p-4 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher des conversations..."
                                className="pl-9"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {!conversations ? (
                            <div className="p-8 text-center text-muted-foreground">
                                <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2" />
                                Chargement…
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">
                                Aucune conversation
                            </div>
                        ) : (
                            filtered.map((conv) => (
                                <div
                                    key={conv._id}
                                    onClick={() => setSelectedConvId(conv._id as Id<"conversations">)}
                                    className={`p-4 border-b cursor-pointer hover:bg-muted/50 ${
                                        selectedConvId === conv._id ? "bg-muted/50" : ""
                                    }`}
                                >
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="font-semibold text-sm truncate flex-1">{conv.contactName}</div>
                                        <div className="text-xs text-muted-foreground ml-2 shrink-0">
                                            {formatRelative(conv.lastMessageAt)}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="text-xs text-muted-foreground truncate flex-1">
                                            {conv.lastMessagePreview ?? "—"}
                                        </div>
                                        {conv.unreadCount > 0 && (
                                            <div className="size-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs shrink-0">
                                                {conv.unreadCount}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-1">
                                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_STYLES[conv.status] ?? "bg-gray-100 text-gray-600"}`}>
                                            {STATUS_LABELS[conv.status] ?? conv.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Message Thread */}
                <div className="flex-1 flex flex-col min-w-0">
                    {!selectedConv ? (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground">
                            <p className="text-sm">Sélectionnez une conversation</p>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b">
                                <h3 className="font-semibold">{selectedConv.contactName}</h3>
                                <p className="text-sm text-muted-foreground">{selectedConv.contactPhone}</p>
                            </div>

                            <div className="flex-1 p-6 overflow-y-auto space-y-3">
                                {!messages ? (
                                    <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Chargement…
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="text-center text-muted-foreground text-sm py-8">
                                        Aucun message
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isOutbound = msg.direction === "outbound"
                                        return (
                                            <div key={msg._id} className={`flex items-end gap-2 ${isOutbound ? "justify-end" : "justify-start"}`}>
                                                {!isOutbound && (
                                                    <div className="size-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                                                        <User className="w-3 h-3" />
                                                    </div>
                                                )}
                                                <div className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-2 ${
                                                    isOutbound
                                                        ? "bg-primary text-primary-foreground rounded-br-sm"
                                                        : "bg-muted rounded-bl-sm"
                                                }`}>
                                                    <p className="text-sm">{msg.text ?? `[${msg.type}]`}</p>
                                                    <div className={`text-[10px] mt-1 ${isOutbound ? "text-primary-foreground/70 text-right" : "text-muted-foreground"}`}>
                                                        {formatTime(msg.waTimestamp)}
                                                        {isOutbound && (msg.sentByAgent ? " · IA" : " · Humain")}
                                                    </div>
                                                </div>
                                                {isOutbound && (
                                                    <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                                        <Bot className="w-3 h-3 text-primary" />
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
