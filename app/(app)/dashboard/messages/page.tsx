import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Send } from "lucide-react"
import { Button } from "@/components/ui/button"

const conversations = [
    { name: "Alice Martin", message: "Quels sont vos horaires ?", time: "5m", unread: 2, status: "Actif" },
    { name: "Bob Dupont", message: "Je voudrais commander...", time: "1h", unread: 0, status: "Actif" },
    { name: "Charlie Nkosi", message: "Problème de livraison", time: "3h", unread: 1, status: "Escaladé" },
    { name: "Diana Santos", message: "Merci pour votre aide", time: "1j", unread: 0, status: "Fermé" },
]

const messages = [
    { sender: "customer", text: "Bonjour, je voudrais avoir des informations", time: "14:23" },
    { sender: "bot", text: "Bonjour ! Comment puis-je vous aider aujourd'hui ?", time: "14:23" },
    { sender: "customer", text: "Quels sont vos horaires d'ouverture ?", time: "14:24" },
    { sender: "bot", text: "Nous sommes ouverts du lundi au vendredi de 9h à 18h, et le samedi de 10h à 16h.", time: "14:24" },
]

export default function MessagesPage() {
    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Messages" subtitle="Conversations WhatsApp" />

            <div className="flex-1 flex overflow-hidden">
                {/* Conversations List */}
                <div className="w-80 border-r flex flex-col">
                    <div className="p-4 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input placeholder="Rechercher des conversations..." className="pl-9" />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {conversations.map((conv, i) => (
                            <div
                                key={i}
                                className={`p-4 border-b cursor-pointer hover:bg-muted/50 ${i === 0 ? 'bg-muted/50' : ''}`}
                            >
                                <div className="flex items-start justify-between mb-1">
                                    <div className="font-semibold">{conv.name}</div>
                                    <div className="text-xs text-muted-foreground">{conv.time}</div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-muted-foreground truncate">{conv.message}</div>
                                    {conv.unread > 0 && (
                                        <div className="ml-2 size-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">
                                            {conv.unread}
                                        </div>
                                    )}
                                </div>
                                <div className="mt-2">
                                    <span className={`text-xs px-2 py-0.5 rounded ${conv.status === 'Actif' ? 'bg-green-100 text-green-700' :
                                            conv.status === 'Escaladé' ? 'bg-orange-100 text-orange-700' :
                                                'bg-gray-100 text-gray-700'
                                        }`}>
                                        {conv.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Message Thread */}
                <div className="flex-1 flex flex-col">
                    <div className="p-4 border-b">
                        <h3 className="font-semibold">Alice Martin</h3>
                        <p className="text-sm text-muted-foreground">+229 97 XX XX XX</p>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto space-y-4">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.sender === 'bot' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-md rounded-lg p-3 ${msg.sender === 'bot'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted'
                                    }`}>
                                    <p className="text-sm">{msg.text}</p>
                                    <p className={`text-xs mt-1 ${msg.sender === 'bot' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                                        }`}>
                                        {msg.time}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 border-t">
                        <div className="flex gap-2">
                            <Input placeholder="Écrivez un message..." className="flex-1" />
                            <Button size="icon">
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
