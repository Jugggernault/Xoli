"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Building2,
  MessageSquare,
  AlertTriangle,
  FileText,
  Wifi,
  TrendingUp,
  CreditCard,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

function StatCard({
  title,
  value,
  icon: Icon,
  alert,
  description,
}: {
  title: string;
  value: number | string | undefined;
  icon: React.ElementType;
  alert?: boolean;
  description?: string;
}) {
  return (
    <Card className={alert ? "border-destructive/50 bg-destructive/5" : ""}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon
          className={`h-4 w-4 ${alert ? "text-destructive" : "text-muted-foreground"}`}
        />
      </CardHeader>
      <CardContent>
        <div
          className={`text-2xl font-bold ${alert ? "text-destructive" : ""}`}
        >
          {value ?? "—"}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminOverviewPage() {
  const stats = useQuery(api.admin.getPlatformStats);

  const loading = stats === undefined;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">Vue d&apos;ensemble Plateforme</h1>
        <div className="ml-auto">
          <Badge variant="outline" className="text-xs">
            Temps réel
          </Badge>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Alert banners */}
        {!loading && stats.failedMessages24h > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-destructive/50 bg-destructive/5 text-destructive text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              <strong>{stats.failedMessages24h}</strong> message
              {stats.failedMessages24h > 1 ? "s" : ""} en échec dans les 24 dernières heures
            </span>
          </div>
        )}
        {!loading && stats.stuckKbCount > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-orange-300 bg-orange-50 text-orange-700 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              <strong>{stats.stuckKbCount}</strong> document
              {stats.stuckKbCount > 1 ? "s" : ""} KB bloqué
              {stats.stuckKbCount > 1 ? "s" : ""} (processing/failed)
            </span>
          </div>
        )}
        {!loading && stats.problematicWabaCount > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-orange-300 bg-orange-50 text-orange-700 text-sm">
            <Wifi className="h-4 w-4 shrink-0" />
            <span>
              <strong>{stats.problematicWabaCount}</strong> intégration
              {stats.problematicWabaCount > 1 ? "s" : ""} WhatsApp en statut pending/disconnected
            </span>
          </div>
        )}

        {/* KPI Grid */}
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Entreprises
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total organisations"
              value={loading ? "..." : stats.totalOrgs}
              icon={Building2}
              description="Tous comptes confondus"
            />
            <StatCard
              title="Abonnements actifs"
              value={loading ? "..." : stats.paidOrgs}
              icon={CreditCard}
              description="Indépendant ou Organisation"
            />
            <StatCard
              title="En essai gratuit"
              value={loading ? "..." : stats.trialOrgs}
              icon={Users}
              description="Trial en cours"
            />
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Conversations & Agent IA
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatCard
              title="Conversations actives"
              value={loading ? "..." : stats.activeConversations}
              icon={MessageSquare}
              description="bot + open + human (live)"
            />
            <StatCard
              title="Escalades cette semaine"
              value={loading ? "..." : stats.escalatedThisWeek}
              icon={TrendingUp}
              description="aiPaused=true, 7 derniers jours"
            />
            <StatCard
              title="Messages échoués (24h)"
              value={loading ? "..." : stats.failedMessages24h}
              icon={AlertTriangle}
              alert={!loading && stats.failedMessages24h > 0}
            />
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Intégrations & Données
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatCard
              title="WABA problématiques"
              value={loading ? "..." : stats.problematicWabaCount}
              icon={Wifi}
              alert={!loading && stats.problematicWabaCount > 0}
              description="pending ou disconnected"
            />
            <StatCard
              title="Docs KB bloqués"
              value={loading ? "..." : stats.stuckKbCount}
              icon={FileText}
              alert={!loading && stats.stuckKbCount > 0}
              description="processing ou failed"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
