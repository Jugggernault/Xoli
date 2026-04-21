"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Zap, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants, Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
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

export default function FlowsPage() {
  const [search, setSearch] = useState("");
  const flows = useQuery(api.admin.listPlatformFlows, {
    search: search || undefined,
  });
  const publishFlow = useMutation(api.admin.publishFlow);
  const setAgentEnabled = useMutation(api.admin.setFlowAgentEnabled);
  const deleteFlow = useMutation(api.admin.deletePlatformFlow);

  const handleTogglePublish = async (flowId: any, current: boolean) => {
    try {
      await publishFlow({ flowId, isPublished: !current });
      toast.success(!current ? "Flow publié" : "Flow dépublié");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    }
  };

  const handleToggleAgent = async (flowId: any, current: boolean) => {
    try {
      await setAgentEnabled({ flowId, agentEnabled: !current });
      toast.success("Paramètre agent mis à jour");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    }
  };

  const handleDelete = async (flowId: any) => {
    try {
      await deleteFlow({ flowId });
      toast.success("Flow supprimé");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">Catalog de Flows</h1>
        <Badge variant="outline" className="ml-2 text-xs">
          {flows ? flows.length : "..."}
        </Badge>
        <div className="ml-auto">
          <Link href="/admin/flows/new" className={buttonVariants({ size: "sm" })}>
            <Plus className="h-4 w-4 mr-1" />
            Nouveau flow
          </Link>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un flow..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Nom
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Catégories
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  WABA ID
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Orgs actifs
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Soumissions
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Publié
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Agent IA
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {flows === undefined &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-muted animate-pulse rounded w-16" />
                      </td>
                    ))}
                  </tr>
                ))}
              {flows?.map((flow) => (
                <tr
                  key={flow._id}
                  className="border-b hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <div className="font-medium">{flow.name}</div>
                        {flow.description && (
                          <div className="text-xs text-muted-foreground truncate max-w-48">
                            {flow.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {flow.categories.map((c) => (
                        <Badge key={c} variant="outline" className="text-xs">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {flow.wabaFlowId ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {(flow as any).activeOrgCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {(flow as any).submissionCount ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={flow.isPublished}
                      onCheckedChange={() =>
                        handleTogglePublish(flow._id, flow.isPublished)
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={flow.agentEnabled}
                      onCheckedChange={() =>
                        handleToggleAgent(flow._id, flow.agentEnabled)
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/flows/${flow._id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>Éditer</Link>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          }
                        />
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer « {flow.name} » ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action est irréversible. Le flow sera supprimé du catalogue ainsi que toutes ses configurations d&apos;activation et soumissions.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleDelete(flow._id)}
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
              {flows?.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    Aucun flow dans le catalogue
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
