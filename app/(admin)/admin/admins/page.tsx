"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ShieldCheck, Trash2, Plus, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export default function AdminsPage() {
  const { data: session } = authClient.useSession();
  const admins = useQuery(api.admin.listPlatformAdmins);
  const addAdmin = useMutation(api.admin.addPlatformAdmin);
  const removeAdmin = useMutation(api.admin.removePlatformAdmin);

  const [newEmail, setNewEmail] = useState("");
  const [newUserId, setNewUserId] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!newEmail.trim() || !newUserId.trim()) return;
    setAdding(true);
    try {
      await addAdmin({
        email: newEmail.trim().toLowerCase(),
        betterAuthUserId: newUserId.trim(),
      });
      toast.success("Admin ajouté");
      setNewEmail("");
      setNewUserId("");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (adminId: any) => {
    try {
      await removeAdmin({ adminId });
      toast.success("Admin supprimé");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    }
  };

  const currentUserId = (session?.user as any)?.id ?? "";

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">Administrateurs Plateforme</h1>
        <Badge variant="outline" className="ml-2 text-xs">
          {admins ? admins.length : "..."}
        </Badge>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-800 text-sm">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <strong>Accès super-admin.</strong> Ces comptes ont un accès total à toutes les
            organisations et données de la plateforme. N&apos;ajoutez que des comptes de confiance.
            Le premier admin doit être seedé directement via le dashboard Convex.
          </div>
        </div>

        {/* Current admins list */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Admins actuels
            </CardTitle>
          </CardHeader>
          <CardContent>
            {admins === undefined && (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-10 bg-muted animate-pulse rounded" />
                ))}
              </div>
            )}
            {admins?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucun admin. Seedez le premier via le dashboard Convex.
              </p>
            )}
            <div className="divide-y">
              {admins?.map((admin) => {
                const isSelf = admin.betterAuthUserId === currentUserId;
                return (
                  <div
                    key={admin._id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {admin.email}
                        {isSelf && (
                          <Badge variant="secondary" className="text-xs">
                            Vous
                          </Badge>
                        )}
                      </div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {admin.betterAuthUserId}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Ajouté le{" "}
                        {new Date(admin.createdAt).toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                    {!isSelf && (
                      <AlertDialog>
                        <AlertDialogTrigger>
                          <span className="inline-flex items-center justify-center rounded-md p-1.5 text-sm text-destructive hover:bg-accent hover:text-destructive cursor-pointer">
                            <Trash2 className="h-4 w-4" />
                          </span>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Supprimer cet admin ?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              <strong>{admin.email}</strong> n&apos;aura plus
                              accès à l&apos;interface d&apos;administration.
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleRemove(admin._id)}
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Add new admin */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Ajouter un admin
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="adminEmail" className="text-xs">
                Email
              </Label>
              <Input
                id="adminEmail"
                type="email"
                placeholder="admin@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adminUserId" className="text-xs">
                Better Auth User ID
              </Label>
              <Input
                id="adminUserId"
                placeholder="ID Better Auth de l'utilisateur"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
                className="font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Trouvez l&apos;ID dans le dashboard Convex → table{" "}
                <code>betterAuth_users</code> ou dans les logs d&apos;une session.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={adding || !newEmail.trim() || !newUserId.trim()}
            >
              {adding ? "Ajout..." : "Ajouter"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
