"use client"

import { useRef, useState } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Trash2, AlertCircle, CheckCircle2,
    Loader2, CloudUpload
} from "lucide-react"
import { FileTextIcon } from "@/components/ui/file-text"
import { UploadIcon } from "@/components/ui/upload"
import { toast } from "sonner"
import type { Id } from "@/convex/_generated/dataModel"
import { DocRowSkeleton } from "@/components/ui/skeletons"

function StatusBadge({ status }: { status: string }) {
    if (status === "indexed") {
        return (
            <Badge variant="outline" className="text-green-600 border-green-300 gap-1">
                <CheckCircle2 className="w-3 h-3" /> Indexé
            </Badge>
        )
    }
    if (status === "uploading" || status === "processing") {
        return (
            <Badge variant="outline" className="text-blue-600 border-blue-300 gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> {status === "processing" ? "Indexation..." : "En cours"}
            </Badge>
        )
    }
    return (
        <Badge variant="outline" className="text-red-600 border-red-300 gap-1">
            <AlertCircle className="w-3 h-3" /> Échec
        </Badge>
    )
}

const ACCEPTED = [
    "application/pdf",
    "text/plain",
    "text/markdown",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/html",
    "text/csv",
].join(",")

export default function GuidesPage() {
    const inputRef = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)
    const [dragging, setDragging] = useState(false)

    const { data: session } = authClient.useSession()
    const profile = useQuery(api.queries.getMyOrgProfile)
    const docs = useQuery(
        api.kb.listDocuments,
        profile?._id ? { orgId: profile._id, resourceType: "guide" as const } : "skip"
    )
    const deleteDoc = useMutation(api.kb.deleteDocument)

    async function handleFiles(files: FileList | null) {
        if (!files || files.length === 0 || !profile?._id || !session?.user?.id) return
        const file = files[0]

        setUploading(true)
        try {
            const form = new FormData()
            form.append("file", file)
            form.append("orgId", profile._id)
            form.append("resourceType", "guide")
            form.append("uploadedByBetterAuthUserId", session.user.id)

            const res = await fetch("/api/kb/upload", { method: "POST", body: form })
            if (!res.ok) {
                const { error } = await res.json() as { error: string }
                throw new Error(error)
            }
            toast.success(`${file.name} téléversé avec succès.`)
        } catch (err) {
            toast.error(`Échec du téléversement : ${err instanceof Error ? err.message : "Erreur inconnue"}`)
        } finally {
            setUploading(false)
        }
    }

    async function handleDelete(docId: string) {
        try {
            await deleteDoc({ docId: docId as Id<"kb_documents"> })
            toast.success("Document supprimé.")
        } catch {
            toast.error("Échec de la suppression.")
        }
    }

    const allDocs = docs ?? []

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Guides" subtitle="Guides internes indexés dans la base de connaissances de l\u2019agent IA" />

            <div className="flex-1 p-6 space-y-6">
                {/* Drop zone */}
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault()
                        setDragging(false)
                        void handleFiles(e.dataTransfer.files)
                    }}
                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
                        ${dragging
                            ? "border-primary bg-primary/5"
                            : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/30"
                        }`}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept={ACCEPTED}
                        className="hidden"
                        onChange={(e) => void handleFiles(e.target.files)}
                    />
                    <CloudUpload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                    <p className="font-medium text-sm">
                        Glissez un fichier ici ou{" "}
                        <span className="text-primary underline">cliquez pour choisir</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        PDF, Word, Markdown, TXT, HTML, CSV — max 50 Mo
                    </p>
                </div>

                {/* Document list */}
                {docs === undefined ? (
                    <Card>
                        <CardContent className="pt-4 space-y-2">
                            {Array.from({ length: 3 }).map((_, i) => <DocRowSkeleton key={i} />)}
                        </CardContent>
                    </Card>
                ) : allDocs.length > 0 && (
                    <Card>
                        <CardContent className="pt-4 space-y-2">
                            {allDocs.map((doc: { _id: string; name: string; sizeBytes: number; status: string }) => (
                                <div
                                    key={doc._id}
                                    className="flex items-center gap-3 p-3 rounded-lg border bg-card transition-colors duration-150 hover:bg-muted/30"
                                >
                                    <FileTextIcon size={20} className="text-muted-foreground shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{doc.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {(doc.sizeBytes / 1024).toFixed(0)} Ko
                                        </p>
                                    </div>
                                    <StatusBadge status={doc.status} />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive"
                                        onClick={() => void handleDelete(doc._id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {allDocs.length === 0 && !uploading && (
                    <div className="text-center py-12 text-muted-foreground">
                        <UploadIcon size={32} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm">Aucun guide indexé pour le moment.</p>
                        <p className="text-xs mt-1">
                            Les guides téléversés seront disponibles pour l\u2019agent IA.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
