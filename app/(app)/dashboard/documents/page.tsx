"use client"

import { useRef, useState } from "react"
import { useConvex, useMutation, useQuery } from "convex/react"
import { TopNav } from "@/components/app/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MoreVertical, Trash2, Pencil, Eye, EyeOff, Download } from "lucide-react"
import { FileTextIcon } from "@/components/ui/file-text"
import { UploadIcon } from "@/components/ui/upload"
import { SearchIcon } from "@/components/ui/search"
import { Input } from "@/components/ui/input"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import type { Id } from "@/convex/_generated/dataModel"
import { DocRowSkeleton } from "@/components/ui/skeletons"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Mirrors ALLOWED_MIME_TYPES in app/api/kb/upload/route.ts — keep in sync.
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

type DocStatus = "uploading" | "processing" | "indexed" | "failed"

type DocRow = {
    _id: string
    name: string
    sizeBytes: number
    createdAt: number
    status: DocStatus
    disabled?: boolean
    processingError?: string
}

const STATUS_BADGE: Record<DocStatus, { label: string; className: string }> = {
    indexed:    { label: "Prêt",       className: "bg-green-100 text-green-700" },
    uploading:  { label: "Indexation", className: "bg-blue-100 text-blue-700" },
    processing: { label: "Indexation", className: "bg-blue-100 text-blue-700" },
    failed:     { label: "Échec",      className: "bg-red-100 text-red-700" },
}

// ─────────────────────────────────────────────────────────────────────────────
// DocumentRow
// ─────────────────────────────────────────────────────────────────────────────
function DocumentRow({
    doc,
    onView,
    onToggleDisabled,
    onDelete,
}: {
    doc: DocRow
    onView: (docId: string) => void
    onToggleDisabled: (docId: string, disabled: boolean) => void
    onDelete: (docId: string) => void
}) {
    const status = STATUS_BADGE[doc.status]
    const isIndexed = doc.status === "indexed"
    const isDisabled = !!doc.disabled

    return (
        <div
            className={`flex items-center gap-4 p-4 border rounded-lg transition-colors duration-150 hover:bg-muted/40 ${
                isDisabled ? "opacity-60" : ""
            }`}
        >
            <FileTextIcon size={32} className={isDisabled ? "text-muted-foreground" : "text-primary"} />
            <div className="flex-1 min-w-0">
                <h4 className="font-medium truncate">{doc.name}</h4>
                <p className="text-sm text-muted-foreground">
                    {(doc.sizeBytes / 1024).toFixed(0)} Ko • Ajouté le{" "}
                    {new Date(doc.createdAt).toLocaleDateString("fr-FR")}
                </p>
                {doc.status === "failed" && doc.processingError && (
                    <p className="text-xs text-red-600 mt-1 truncate" title={doc.processingError}>
                        {doc.processingError}
                    </p>
                )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
                {isDisabled && (
                    <span className="px-2 py-1 text-xs font-medium rounded bg-gray-100 text-gray-700">
                        Désactivé
                    </span>
                )}
                <span className={`px-2 py-1 text-xs font-medium rounded ${status.className}`}>
                    {status.label}
                </span>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button variant="ghost" size="icon">
                                <MoreVertical className="w-4 h-4" />
                            </Button>
                        }
                    />
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem className="gap-2" onClick={() => onView(doc._id)}>
                            <Download className="w-4 h-4" />
                            Voir / Télécharger
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2" disabled>
                            <Pencil className="w-4 h-4" />
                            Renommer
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {isIndexed && (
                            <DropdownMenuItem
                                className="gap-2"
                                onClick={() => onToggleDisabled(doc._id, !isDisabled)}
                            >
                                {isDisabled ? (
                                    <>
                                        <Eye className="w-4 h-4" />
                                        Réactiver
                                    </>
                                ) : (
                                    <>
                                        <EyeOff className="w-4 h-4" />
                                        Désactiver
                                    </>
                                )}
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            className="gap-2 text-destructive focus:text-destructive"
                            onClick={() => onDelete(doc._id)}
                        >
                            <Trash2 className="w-4 h-4" />
                            Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// useViewDocument — opens the Convex Storage signed URL in a new tab.
// Google's File Search API doesn't return original bytes; we serve from our
// own copy on Convex Storage.
// ─────────────────────────────────────────────────────────────────────────────
function useViewDocument() {
    const convex = useConvex()
    return async (docId: string) => {
        try {
            const result = await convex.query(api.kb.getDocumentDownloadUrl, {
                docId: docId as Id<"kb_documents">,
            })
            if (!result?.url) {
                toast.error("Fichier indisponible")
                return
            }
            window.open(result.url, "_blank", "noopener,noreferrer")
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Erreur d'ouverture")
        }
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function DocumentsPage() {
    const inputRef = useRef<HTMLInputElement>(null)
    const [search, setSearch] = useState("")
    const [uploading, setUploading] = useState(false)
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

    const { data: session } = authClient.useSession()
    const profile = useQuery(api.queries.getMyOrgProfile)
    const guides = useQuery(
        api.kb.listDocuments,
        profile?._id ? { orgId: profile._id, resourceType: "guide" as const } : "skip"
    )
    const resources = useQuery(
        api.kb.listDocuments,
        profile?._id ? { orgId: profile._id, resourceType: "resource" as const } : "skip"
    )
    const deleteDoc = useMutation(api.kb.deleteDocument)
    const setDocDisabled = useMutation(api.kb.setDocumentDisabled)
    const handleView = useViewDocument()

    const documents = [...(guides ?? []), ...(resources ?? [])]
        .filter((doc) => doc.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => b.createdAt - a.createdAt)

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
                const payload = await res.json() as { error?: string }
                throw new Error(payload.error ?? "Upload error")
            }
            toast.success(`${file.name} téléversé`)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erreur de téléversement")
        } finally {
            setUploading(false)
        }
    }

    async function handleDelete(docId: string) {
        try {
            await deleteDoc({ docId: docId as Id<"kb_documents"> })
            toast.success("Document supprimé")
        } catch {
            toast.error("Impossible de supprimer le document")
        } finally {
            setPendingDeleteId(null)
        }
    }

    async function handleToggleDisabled(docId: string, disabled: boolean) {
        try {
            await setDocDisabled({ docId: docId as Id<"kb_documents">, disabled })
            toast.success(disabled ? "Document désactivé" : "Document réactivé")
        } catch {
            toast.error("Échec de la mise à jour")
        }
    }

    return (
        <div className="flex-1 flex flex-col">
            <TopNav title="Documents" subtitle="Gérez vos documents de base de connaissances" />

            <div className="flex-1 p-6 space-y-6">
                {/* Upload Area */}
                <Card>
                    <CardContent className="pt-6">
                        <input
                            ref={inputRef}
                            type="file"
                            accept={ACCEPTED}
                            className="hidden"
                            onChange={(e) => void handleFiles(e.target.files)}
                        />
                        <div
                            className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer"
                            onClick={() => inputRef.current?.click()}
                        >
                            <UploadIcon size={48} className="mx-auto text-muted-foreground mb-4" />
                            <h3 className="font-semibold mb-2">Glissez et déposez des fichiers ici</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                ou cliquez pour parcourir (PDF, DOCX, TXT, CSV, HTML, PPTX, MD)
                            </p>
                            <Button disabled={uploading}>
                                {uploading ? "Téléversement…" : "Choisir les Fichiers"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Documents List */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Documents Téléchargés</CardTitle>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                <Input placeholder="Rechercher..." className="pl-9 w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {(guides === undefined || resources === undefined)
                                ? Array.from({ length: 3 }).map((_, i) => <DocRowSkeleton key={i} />)
                                : documents.map((doc) => (
                                    <DocumentRow
                                        key={doc._id}
                                        doc={doc as DocRow}
                                        onView={handleView}
                                        onToggleDisabled={handleToggleDisabled}
                                        onDelete={(id) => setPendingDeleteId(id)}
                                    />
                                ))}
                            {guides !== undefined && resources !== undefined && documents.length === 0 && (
                                <div className="text-sm text-muted-foreground">Aucun document disponible.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Delete confirmation dialog */}
            <AlertDialog
                open={!!pendingDeleteId}
                onOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer ce document ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible. Le document sera retiré de la base de connaissances et de la mémoire de l&apos;agent.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => pendingDeleteId && void handleDelete(pendingDeleteId)}
                        >
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}

