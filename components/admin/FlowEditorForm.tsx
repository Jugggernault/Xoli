"use client";

import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, X } from "lucide-react";

// Monaco must be loaded client-side only
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-muted/30 text-sm text-muted-foreground">
      Chargement de l&apos;éditeur...
    </div>
  ),
});

export interface FlowFormData {
  flowId?: Id<"flows">;
  name: string;
  description: string;
  categories: string[];
  flowJson: string;
  whenToUse: string;
  triggerConditions: string;
  agentEnabled: boolean;
  isPublished: boolean;
  wabaFlowId?: string;
}

interface FlowEditorFormProps {
  initial?: FlowFormData;
}

const CATEGORY_OPTIONS = [
  "SIGN_UP",
  "SIGN_IN",
  "CONTACT_US",
  "CUSTOMER_SUPPORT",
  "SURVEY",
  "BOOK_APPOINTMENT",
  "MAKE_APPOINTMENT",
  "SHOPPING",
  "LEAD_GENERATION",
  "APPOINTMENT_BOOKING",
  "OTHER",
];

function isValidJson(str: string) {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

export function FlowEditorForm({ initial }: FlowEditorFormProps) {
  const router = useRouter();
  const upsertFlow = useMutation(api.admin.upsertFlow);
  const publishFlow = useMutation(api.admin.publishFlow);

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categories, setCategories] = useState<string[]>(initial?.categories ?? []);
  const [categoryInput, setCategoryInput] = useState("");
  const [flowJson, setFlowJson] = useState(
    initial?.flowJson
      ? JSON.stringify(JSON.parse(initial.flowJson), null, 2)
      : '{\n  "version": "6.0",\n  "screens": []\n}'
  );
  const [whenToUse, setWhenToUse] = useState(initial?.whenToUse ?? "");
  const [triggerConditions, setTriggerConditions] = useState(
    initial?.triggerConditions
      ? JSON.stringify(JSON.parse(initial.triggerConditions), null, 2)
      : ""
  );
  const [agentEnabled, setAgentEnabled] = useState(
    initial?.agentEnabled ?? true
  );
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? false);
  const [wabaFlowId, setWabaFlowId] = useState(initial?.wabaFlowId ?? "");
  const [saving, setSaving] = useState(false);

  const jsonError = flowJson && !isValidJson(flowJson);
  const triggerError =
    triggerConditions.trim() && !isValidJson(triggerConditions);

  const handleSave = async (publish?: boolean) => {
    if (!name.trim()) {
      toast.error("Le nom est obligatoire");
      return;
    }
    if (!isValidJson(flowJson)) {
      toast.error("Le JSON du flow est invalide");
      return;
    }
    if (triggerConditions.trim() && !isValidJson(triggerConditions)) {
      toast.error("Les conditions de déclenchement contiennent du JSON invalide");
      return;
    }

    setSaving(true);
    try {
      const savedId = await upsertFlow({
        flowId: initial?.flowId,
        name: name.trim(),
        description: description.trim() || undefined,
        categories,
        flowJson,
        whenToUse: whenToUse.trim() || undefined,
        triggerConditions: triggerConditions.trim() || undefined,
        agentEnabled,
        isPublished: publish !== undefined ? publish : isPublished,
        wabaFlowId: wabaFlowId.trim() || undefined,
      });

      toast.success(
        initial?.flowId ? "Flow mis à jour" : "Flow créé"
      );
      router.push(`/admin/flows/${savedId}`);
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    } finally {
      setSaving(false);
    }
  };

  const addCategory = (cat: string) => {
    if (cat && !categories.includes(cat)) {
      setCategories((prev) => [...prev, cat]);
    }
    setCategoryInput("");
  };

  const removeCategory = (cat: string) => {
    setCategories((prev) => prev.filter((c) => c !== cat));
  };

  return (
    <div className="flex flex-1 overflow-hidden gap-0">
      {/* Left panel — metadata */}
      <div className="w-80 shrink-0 flex flex-col border-r overflow-auto">
        <div className="p-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nom *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom du flow"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description courte"
              rows={3}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Catégories</Label>
            <div className="flex flex-wrap gap-1 min-h-8">
              {categories.map((cat) => (
                <Badge key={cat} variant="secondary" className="gap-1 pr-1">
                  {cat}
                  <button
                    onClick={() => removeCategory(cat)}
                    className="hover:bg-destructive/20 rounded-full p-0.5"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-1">
              <Input
                list="category-options"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCategory(categoryInput.trim().toUpperCase());
                  }
                }}
                placeholder="Ajouter une catégorie..."
                className="text-xs"
              />
              <datalist id="category-options">
                {CATEGORY_OPTIONS.map((o) => (
                  <option key={o} value={o} />
                ))}
              </datalist>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addCategory(categoryInput.trim().toUpperCase())}
                disabled={!categoryInput.trim()}
              >
                +
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wabaFlowId">WhatsApp Flow ID (WABA)</Label>
            <Input
              id="wabaFlowId"
              value={wabaFlowId}
              onChange={(e) => setWabaFlowId(e.target.value)}
              placeholder="1234567890"
              className="font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">
              ID du flow créé dans Meta Business Suite. Requis pour l&apos;envoi par l&apos;agent.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="whenToUse">
              Quand utiliser (hint agent IA)
            </Label>
            <Textarea
              id="whenToUse"
              value={whenToUse}
              onChange={(e) => setWhenToUse(e.target.value)}
              placeholder="Décris quand l'agent doit déclencher ce flow..."
              rows={3}
              className="text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="triggerConditions">
              Conditions déclenchement (JSON)
            </Label>
            <Textarea
              id="triggerConditions"
              value={triggerConditions}
              onChange={(e) => setTriggerConditions(e.target.value)}
              placeholder='{"intent": "..."}'
              rows={3}
              className={`font-mono text-xs ${triggerError ? "border-destructive" : ""}`}
            />
            {triggerError && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                JSON invalide
              </p>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm">Agent IA activé</Label>
              <p className="text-xs text-muted-foreground">
                L&apos;agent peut déclencher ce flow
              </p>
            </div>
            <Switch
              checked={agentEnabled}
              onCheckedChange={setAgentEnabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm">Publié</Label>
              <p className="text-xs text-muted-foreground">
                Visible dans le catalogue des orgs
              </p>
            </div>
            <Switch
              checked={isPublished}
              onCheckedChange={setIsPublished}
            />
          </div>

          <Separator />

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleSave(false)}
              disabled={saving || !!jsonError}
            >
              {saving ? "..." : "Sauver brouillon"}
            </Button>
            <Button
              className="flex-1"
              onClick={() => handleSave(true)}
              disabled={saving || !!jsonError}
            >
              {saving ? "..." : "Sauver & Publier"}
            </Button>
          </div>
        </div>
      </div>

      {/* Right panel — Monaco JSON editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/20">
          <span className="text-xs font-medium text-muted-foreground">
            Flow JSON (pywa FlowJSON)
          </span>
          {jsonError && (
            <span className="text-xs text-destructive flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              JSON invalide
            </span>
          )}
          {!jsonError && flowJson && (
            <span className="text-xs text-green-600">✓ JSON valide</span>
          )}
        </div>
        <div className="flex-1">
          <MonacoEditor
            height="100%"
            language="json"
            value={flowJson}
            onChange={(val) => setFlowJson(val ?? "")}
            theme="vs-light"
            options={{
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              lineNumbers: "on",
              wordWrap: "on",
              formatOnPaste: true,
              formatOnType: true,
              automaticLayout: true,
            }}
          />
        </div>
      </div>
    </div>
  );
}
