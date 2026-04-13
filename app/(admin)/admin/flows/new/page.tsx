"use client";

import { FlowEditorForm } from "@/components/admin/FlowEditorForm";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewFlowPage() {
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
        <h1 className="font-semibold text-base">Nouveau flow</h1>
      </div>
      <FlowEditorForm />
    </div>
  );
}
