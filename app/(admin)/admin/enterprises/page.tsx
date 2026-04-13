"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import Link from "next/link";
import { Building2, Search, ChevronRight, Wifi, WifiOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const PLAN_LABELS: Record<string, string> = {
  gratuit: "Gratuit",
  independant: "Indépendant",
  organisation: "Organisation",
};

const PLAN_VARIANTS: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  gratuit: "outline",
  independant: "secondary",
  organisation: "default",
};

function WabaStatusDot({ status }: { status: string | null }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const colors: Record<string, string> = {
    connected: "bg-green-500",
    pending: "bg-yellow-500",
    disconnected: "bg-red-500",
  };
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={`h-2 w-2 rounded-full ${colors[status] ?? "bg-gray-400"}`}
      />
      <span className="text-xs text-muted-foreground capitalize">{status}</span>
    </div>
  );
}

export default function EnterprisesPage() {
  const [search, setSearch] = useState("");
  const orgs = useQuery(api.admin.listAllOrgs, { search: search || undefined });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">Entreprises</h1>
        <Badge variant="outline" className="ml-2 text-xs">
          {orgs ? orgs.length : "..."}
        </Badge>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom, téléphone, pays..."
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
                  Organisation
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Plan
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  WhatsApp
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Membres
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Expiration
                </th>
                <th className="px-4 py-3 font-medium text-muted-foreground">
                  Créé le
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {orgs === undefined &&
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-muted animate-pulse rounded w-20" />
                      </td>
                    ))}
                  </tr>
                ))}
              {orgs?.map((org) => (
                <tr
                  key={org._id}
                  className="border-b hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <div className="font-medium">{org.name}</div>
                        {org.country && (
                          <div className="text-xs text-muted-foreground">
                            {org.country}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={PLAN_VARIANTS[org.plan] ?? "outline"}>
                      {PLAN_LABELS[org.plan] ?? org.plan}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <WabaStatusDot status={org.wabaStatus} />
                      {org.wabaPhoneNumber && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {org.wabaPhoneNumber}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {org.teamMemberCount}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {org.planExpiresAt
                      ? new Date(org.planExpiresAt).toLocaleDateString("fr-FR")
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(org.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/enterprises/${org._id}`}
                      className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span className="sr-only">Voir</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
              {orgs?.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    Aucune organisation trouvée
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
