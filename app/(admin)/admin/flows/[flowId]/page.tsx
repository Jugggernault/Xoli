"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import { FlowEditorForm, type FlowFormData } from "@/components/admin/FlowEditorForm";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function EditFlowPage() {
  const params = useParams();
  const flowId = params.flowId as string;

  // listPlatformFlows returns all flows; we find ours by ID
  const flows = useQuery(api.admin.listPlatformFlows, {});

  if (flows === undefined) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Chargement...
      </div>
    );
  }

  const flow = flows.find((f) => f._id === flowId);

  if (!flow) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Flow introuvable
      </div>
    );
  }

  const initial: FlowFormData = {
    flowId: flow._id as Id<"flows">,
    name: flow.name,
    description: flow.description ?? "",
    categories: flow.categories,
    flowJson: flow.flowJson,
    whenToUse: flow.whenToUse ?? "",
    triggerConditions: flow.triggerConditions ?? "",
    agentEnabled: flow.agentEnabled,
    isPublished: flow.isPublished,
    wabaFlowId: flow.wabaFlowId ?? "",
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <Link href="/admin/flows" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Flows
        </Link>
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base truncate">{flow.name}</h1>
        {flow.isPublished && (
          <Badge variant="secondary" className="ml-1">
            Publié
          </Badge>
        )}
        {flow.wabaFlowId && (
          <Badge variant="outline" className="font-mono text-xs ml-1">
            {flow.wabaFlowId}
          </Badge>
        )}
      </div>
      <FlowEditorForm initial={initial} />
    </div>
  );
}
