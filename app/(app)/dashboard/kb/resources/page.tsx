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
    Loader2, CloudUpload, Download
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
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/html",
    "text/csv",
].join(",")

export default function ResourcesPage() {
    const inputRef = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)
    const [dragging, setDragging] = useState(false)

    const { data: session } = authClient.useSession()
    const profile = useQuery(api.queries.getMyOrgProfile)
    const docs = useQuery(
        api.kb.listDocuments,
        profile?._id ? { orgId: profile._id, resourceType: "resource" as const } : "skip"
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
            form.append("resourceType", "resource")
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
            <TopNav title="Ressources" subtitle="Documents et fichiers indexés dans la base de connaissances de l\u2019agent IA" />

            <div className="flex-1 p-6 space-y-6">
                {/* Upload button row */}
                <div className="flex justify-end">
                    <Button onClick={() => inputRef.current?.click()} disabled={uploading || !profile}>
                        <UploadIcon size={16} className="mr-2" />
                        Ajouter une ressource
                    </Button>
                    <input
                        ref={inputRef}
                        type="file"
                        accept={ACCEPTED}
                        className="hidden"
                        onChange={(e) => void handleFiles(e.target.files)}
                    />
                </div>

                {/* Drop zone */}
                <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault()
                        setDragging(false)
                        void handleFiles(e.dataTransfer.files)
                    }}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors
                        ${dragging
                            ? "border-primary bg-primary/5"
                            : "border-muted-foreground/20 hover:border-primary/40"
                        }`}
                >
                    <CloudUpload className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-60" />
                    <p className="text-sm text-muted-foreground">
                        Ou glissez un fichier ici
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                        PDF, Word, PowerPoint, Markdown, TXT, HTML, CSV — max 50 Mo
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
                                    <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                                        <FileTextIcon size={20} className="text-primary" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{doc.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {(doc.sizeBytes / 1024).toFixed(0)} Ko
                                        </p>
                                    </div>
                                    <StatusBadge status={doc.status} />
                                    <Button variant="ghost" size="icon" className="text-muted-foreground">
                                        <Download className="w-4 h-4" />
                                    </Button>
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
                    <div className="text-center py-10 text-muted-foreground">
                        <FileTextIcon size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">Aucune ressource indexée pour le moment.</p>
                        <p className="text-xs mt-1">
                            Téléversez des documents pour les rendre disponibles à l\u2019agent IA.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
