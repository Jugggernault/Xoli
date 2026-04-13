"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";
import type { Id } from "@/convex/_generated/dataModel";
import {
  ArrowLeft,
  Building2,
  Users,
  Wifi,
  Bot,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const PLAN_LABELS: Record<string, string> = {
  gratuit: "Gratuit",
  independant: "Indépendant",
  organisation: "Organisation",
};

export default function OrgDetailPage() {
  const params = useParams();
  const orgId = params.orgId as Id<"org_profiles">;
  const detail = useQuery(api.admin.getOrgDetail, { orgId });
  const updateOrgPlan = useMutation(api.admin.updateOrgPlan);

  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const handleSavePlan = async () => {
    if (!selectedPlan) return;
    setSaving(true);
    try {
      await updateOrgPlan({
        orgId,
        plan: selectedPlan as any,
        planExpiresAt: expiresAt
          ? new Date(expiresAt).getTime()
          : undefined,
      });
      toast.success("Plan mis à jour");
      setSelectedPlan("");
      setExpiresAt("");
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    } finally {
      setSaving(false);
    }
  };

  if (detail === undefined) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Chargement...
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Organisation introuvable
      </div>
    );
  }

  const { org, wabaConfigs, agentConfig, teamMembers, activeFlowCount } = detail;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <Link href="/admin/enterprises" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Entreprises
        </Link>
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">{org.name}</h1>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Org Profile */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Profil Organisation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Nom" value={org.name} />
              <Row label="Type" value={org.accountType} />
              <Row label="Secteur" value={org.industry ?? "—"} />
              <Row label="Pays" value={org.country ?? "—"} />
              <Row label="Langue" value={org.language} />
              <Row
                label="Créé le"
                value={new Date(org.createdAt).toLocaleString("fr-FR")}
              />
            </CardContent>
          </Card>

          {/* Plan Management */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Plan de facturation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Plan actuel :</span>
                <Badge>
                  {PLAN_LABELS[org.plan ?? "gratuit"] ?? org.plan}
                </Badge>
              </div>
              {org.planExpiresAt && (
                <Row
                  label="Expire le"
                  value={new Date(org.planExpiresAt).toLocaleDateString(
                    "fr-FR"
                  )}
                />
              )}
              <Separator />
              <div className="space-y-3">
                <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                  Modifier le plan
                </Label>
                <Select value={selectedPlan} onValueChange={(v) => v !== null && setSelectedPlan(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gratuit">Gratuit</SelectItem>
                    <SelectItem value="independant">Indépendant</SelectItem>
                    <SelectItem value="organisation">Organisation</SelectItem>
                  </SelectContent>
                </Select>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    Date d&apos;expiration (optionnel)
                  </Label>
                  <Input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                  />
                </div>
                <Button
                  size="sm"
                  onClick={handleSavePlan}
                  disabled={!selectedPlan || saving}
                >
                  {saving ? "Enregistrement..." : "Appliquer"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* WhatsApp Configs */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wifi className="h-4 w-4" />
                Intégrations WhatsApp ({wabaConfigs.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {wabaConfigs.length === 0 && (
                <p className="text-muted-foreground">Aucune intégration</p>
              )}
              {wabaConfigs.map((c) => (
                <div key={c._id} className="p-3 border rounded-lg space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.phoneNumber}</span>
                    <WabaStatusBadge status={c.status} />
                  </div>
                  <Row label="WABA ID" value={c.wabaId} />
                  <Row label="Token (masqué)" value={c.accessToken} />
                  {c.connectedAt && (
                    <Row
                      label="Connecté le"
                      value={new Date(c.connectedAt).toLocaleDateString(
                        "fr-FR"
                      )}
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Agent Config */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bot className="h-4 w-4" />
                Agent IA
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row
                label="Activé"
                value={agentConfig?.agentEnabled ? "Oui" : "Non"}
              />
              <Row label="Persona" value={agentConfig?.agentPersona ?? "—"} />
              <Row label="Flows actifs" value={activeFlowCount.toString()} />
            </CardContent>
          </Card>

          {/* Team Members */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4" />
                Membres de l&apos;équipe ({teamMembers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {teamMembers.length === 0 && (
                <p className="text-sm text-muted-foreground">Aucun membre</p>
              )}
              <div className="divide-y">
                {teamMembers.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <div>
                      <div className="font-medium">{m.name}</div>
                      <div className="text-muted-foreground text-xs">
                        {m.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize">
                        {m.role}
                      </Badge>
                      <Badge
                        variant={
                          m.status === "active" ? "secondary" : "outline"
                        }
                      >
                        {m.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-right font-mono text-xs break-all">{value}</span>
    </div>
  );
}

function WabaStatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    connected: "secondary",
    disconnected: "destructive",
    pending: "outline",
  };
  return (
    <Badge variant={variants[status] ?? "outline"} className="capitalize">
      {status}
    </Badge>
  );
}
