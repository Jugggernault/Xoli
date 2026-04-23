"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import {
  Activity,
  AlertCircle,
  Clock,
  Coins,
  TrendingUp,
  Zap,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Id } from "@/convex/_generated/dataModel";

// Gemini Flash Lite pricing (USD per 1M tokens, as of 2025)
const INPUT_PRICE_PER_1M = 0.075;
const OUTPUT_PRICE_PER_1M = 0.30;

type Period = "24h" | "7d" | "30d";
type StatusFilter = "all" | "success" | "error";

type TraceRow = {
  _id: Id<"agent_traces">;
  orgName: string;
  model: string;
  personaKey: string;
  triggerReason: string;
  status: "success" | "error";
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  durationMs: number;
  stepCount?: number;
  finishReason?: string;
  lastUserMessage: string;
  outputText?: string;
  stepsJson?: string;
  errorMessage?: string;
  createdAt: number;
};

function TriggerBadge({ reason }: { reason: string }) {
  const reasons = reason.split(",");
  const colors: Record<string, string> = {
    error: "bg-red-100 text-red-700 border-red-200",
    slow: "bg-orange-100 text-orange-700 border-orange-200",
    "max-steps": "bg-yellow-100 text-yellow-700 border-yellow-200",
    escalation: "bg-blue-100 text-blue-700 border-blue-200",
    "parse-failure": "bg-purple-100 text-purple-700 border-purple-200",
  };
  return (
    <div className="flex flex-wrap gap-1">
      {reasons.map((r) => (
        <span
          key={r}
          className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${colors[r] ?? "bg-muted text-muted-foreground"}`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

function StepDetails({ stepsJson }: { stepsJson: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  let steps: any[] = [];
  try {
    steps = JSON.parse(stepsJson);
  } catch {
    return <p className="text-xs text-muted-foreground">Invalid stepsJson</p>;
  }
  if (steps.length === 0) return <p className="text-xs text-muted-foreground">No steps recorded</p>;

  return (
    <div className="space-y-2">
      {steps.map((step, i) => (
        <div key={i} className="border rounded-md overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium hover:bg-muted/50 transition-colors"
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
          >
            <span className="flex items-center gap-2">
              {openIndex === i ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              Step {i + 1} — {step.finishReason ?? "unknown"}
              {step.toolCalls?.length > 0 && (
                <span className="text-muted-foreground">· {step.toolCalls.length} tool call(s)</span>
              )}
            </span>
            {step.usage && (
              <span className="text-muted-foreground">
                {step.usage.promptTokens ?? 0}↑ {step.usage.completionTokens ?? 0}↓
              </span>
            )}
          </button>
          {openIndex === i && (
            <div className="px-3 pb-3 pt-1 space-y-2 bg-muted/20 text-xs">
              {step.toolCalls?.map((tc: any, j: number) => (
                <div key={j} className="space-y-1">
                  <p className="font-medium text-foreground">🔧 {tc.name}</p>
                  <pre className="bg-background border rounded p-2 overflow-auto text-[10px] max-h-40">
                    {JSON.stringify(tc.args, null, 2)}
                  </pre>
                  {step.toolResults?.[j] && (
                    <>
                      <p className="font-medium text-foreground">↩ Result</p>
                      <pre className="bg-background border rounded p-2 overflow-auto text-[10px] max-h-40">
                        {step.toolResults[j].result}
                      </pre>
                    </>
                  )}
                </div>
              ))}
              {(!step.toolCalls || step.toolCalls.length === 0) && (
                <p className="text-muted-foreground">No tool calls in this step</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TraceSheet({
  traceId,
  open,
  onClose,
}: {
  traceId: Id<"agent_traces"> | null;
  open: boolean;
  onClose: () => void;
}) {
  const trace = useQuery(
    api.admin.getAgentTrace,
    traceId ? { traceId } : "skip"
  );

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        {!trace ? (
          <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
            Chargement...
          </div>
        ) : (
          <>
            <SheetHeader className="mb-4">
              <SheetTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4" />
                Trace — {trace.orgName}
              </SheetTitle>
              <div className="flex flex-wrap gap-2 mt-1">
                <TriggerBadge reason={trace.triggerReason} />
                <Badge variant={trace.status === "error" ? "destructive" : "outline"}>
                  {trace.status}
                </Badge>
              </div>
            </SheetHeader>

            <div className="space-y-5 text-sm">
              {/* Meta */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Modèle", trace.model],
                  ["Persona", trace.personaKey],
                  ["Durée", `${trace.durationMs} ms`],
                  ["Étapes", String(trace.stepCount ?? "—")],
                  ["Fin", trace.finishReason ?? "—"],
                  ["Tokens", trace.totalTokens != null ? `${trace.inputTokens ?? 0}↑ ${trace.outputTokens ?? 0}↓` : "—"],
                  ["Date", new Date(trace.createdAt).toLocaleString("fr-FR")],
                  ["Organisation", trace.orgName],
                ].map(([label, value]) => (
                  <div key={label} className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium text-xs">{value}</p>
                  </div>
                ))}
              </div>

              <Separator />

              {/* User message */}
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1.5">Message utilisateur</p>
                <div className="bg-muted rounded-md p-3 text-xs">{trace.lastUserMessage}</div>
              </div>

              {/* Error */}
              {trace.errorMessage && (
                <div>
                  <p className="text-xs font-medium text-red-600 mb-1.5">Erreur</p>
                  <div className="bg-red-50 border border-red-200 rounded-md p-3 text-xs font-mono text-red-700 whitespace-pre-wrap">
                    {trace.errorMessage}
                  </div>
                </div>
              )}

              {/* Output */}
              {trace.outputText && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1.5">Réponse agent</p>
                  <div className="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap">{trace.outputText}</div>
                </div>
              )}

              {/* Steps */}
              {trace.stepsJson && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1.5">Étapes</p>
                  <StepDetails stepsJson={trace.stepsJson} />
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default function MonitoringPage() {
  const [period, setPeriod] = useState<Period>("24h");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedTraceId, setSelectedTraceId] = useState<Id<"agent_traces"> | null>(null);

  const stats = useQuery(api.admin.getAgentTraceStats, { period });
  const traces = useQuery(api.admin.listAgentTraces, {
    status: statusFilter === "all" ? undefined : statusFilter,
    limit: 100,
  }) as TraceRow[] | undefined;

  // Estimated cost (input + output at Gemini Flash Lite rates)
  const estimatedCost =
    stats != null
      ? (
          ((stats.totalTokens * 0.5) / 1_000_000) * INPUT_PRICE_PER_1M * 2 +
          ((stats.totalTokens * 0.5) / 1_000_000) * OUTPUT_PRICE_PER_1M * 2
        ).toFixed(4)
      : null;

  const statCards = [
    {
      label: "Traces capturées",
      value: stats?.total ?? "—",
      icon: Activity,
      sub: `sur les dernières ${period}`,
    },
    {
      label: "Taux d'erreur",
      value: stats != null ? `${stats.errorRate}%` : "—",
      icon: AlertCircle,
      sub: `${stats?.errors ?? 0} erreur(s)`,
      danger: (stats?.errorRate ?? 0) > 10,
    },
    {
      label: "Latence moyenne",
      value: stats != null ? `${(stats.avgLatency / 1000).toFixed(1)}s` : "—",
      icon: Clock,
      sub: `${stats?.slow ?? 0} tour(s) lent(s)`,
      danger: (stats?.avgLatency ?? 0) > 15000,
    },
    {
      label: "Tokens moyens",
      value: stats?.avgTokens ?? "—",
      icon: Coins,
      sub: `${stats?.totalTokens?.toLocaleString() ?? 0} total`,
    },
    {
      label: "Escalades",
      value: stats?.escalations ?? "—",
      icon: TrendingUp,
      sub: `${stats?.maxSteps ?? 0} max-steps`,
    },
    {
      label: "Coût estimé",
      value: estimatedCost != null ? `$${estimatedCost}` : "—",
      icon: Zap,
      sub: "Gemini Flash Lite",
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <Activity className="h-4 w-4 text-muted-foreground" />
        <h1 className="font-semibold text-base">Monitoring IA</h1>
        <div className="ml-auto flex items-center gap-2">
          <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <SelectTrigger className="h-8 text-xs w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">24 heures</SelectItem>
              <SelectItem value="7d">7 jours</SelectItem>
              <SelectItem value="30d">30 jours</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-6">
          {/* Stats cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {statCards.map(({ label, value, icon: Icon, sub, danger }) => (
              <Card key={label} className={danger ? "border-red-200" : ""}>
                <CardHeader className="pb-1 pt-3 px-3">
                  <CardTitle className="text-xs text-muted-foreground font-normal flex items-center gap-1.5">
                    <Icon className={`h-3.5 w-3.5 ${danger ? "text-red-500" : ""}`} />
                    {label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <p className={`text-xl font-bold ${danger ? "text-red-600" : ""}`}>{value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filters + table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium">Traces récentes</h2>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                <SelectTrigger className="h-7 text-xs w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="success">Succès</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-muted/40 text-left">
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Date</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Organisation</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Déclencheur</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Modèle</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Tokens</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Durée</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Fin</th>
                    <th className="px-3 py-2.5 font-medium text-muted-foreground">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {traces === undefined ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                        Chargement...
                      </td>
                    </tr>
                  ) : traces.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                        Aucune trace enregistrée pour le moment.
                        <br />
                        <span className="text-[10px]">
                          Les traces apparaissent uniquement lors d'erreurs, de lenteurs, d'escalades ou d'échecs de parsing.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    traces.map((trace) => (
                      <tr
                        key={trace._id}
                        className="border-b last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => setSelectedTraceId(trace._id)}
                      >
                        <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">
                          {new Date(trace.createdAt).toLocaleString("fr-FR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-3 py-2.5 font-medium max-w-35 truncate">{trace.orgName}</td>
                        <td className="px-3 py-2.5">
                          <TriggerBadge reason={trace.triggerReason} />
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">
                          {trace.model.replace("gemini-", "").replace("-preview", "")}
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">
                          {trace.totalTokens != null
                            ? `${trace.inputTokens ?? 0}↑ ${trace.outputTokens ?? 0}↓`
                            : "—"}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <span className={trace.durationMs > 15000 ? "text-orange-600 font-medium" : "text-muted-foreground"}>
                            {(trace.durationMs / 1000).toFixed(1)}s
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">{trace.finishReason ?? "—"}</td>
                        <td className="px-3 py-2.5">
                          <Badge
                            variant={trace.status === "error" ? "destructive" : "outline"}
                            className="text-[10px] h-5"
                          >
                            {trace.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <TraceSheet
        traceId={selectedTraceId}
        open={selectedTraceId !== null}
        onClose={() => setSelectedTraceId(null)}
      />
    </div>
  );
}
