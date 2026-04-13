"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Settings } from "lucide-react";

// Defaults if no platform settings exist yet
const DEFAULT_MAX_TURNS = 8;
const DEFAULT_THRESHOLD = 0.75;

export default function AgentSettingsPage() {
  const settings = useQuery(api.admin.getPlatformAgentSettings);
  const updateSettings = useMutation(api.admin.updatePlatformAgentSettings);

  const [maxTurns, setMaxTurns] = useState<number>(DEFAULT_MAX_TURNS);
  const [threshold, setThreshold] = useState<number>(DEFAULT_THRESHOLD);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Sync from Convex once loaded
  useEffect(() => {
    if (settings !== undefined && settings !== null) {
      setMaxTurns(settings.maxTurnsBeforeEscalation);
      setThreshold(settings.escalationConfidenceThreshold);
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings({
        maxTurnsBeforeEscalation: maxTurns,
        escalationConfidenceThreshold: threshold,
      });
      toast.success("Paramètres sauvegardés");
      setDirty(false);
    } catch (err: any) {
      toast.error("Erreur", { description: err?.message });
    } finally {
      setSaving(false);
    }
  };

  const loading = settings === undefined;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-4 border-b">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <h1 className="font-semibold text-base">Paramètres Agent IA Global</h1>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-lg space-y-6">
          <p className="text-sm text-muted-foreground">
            Ces paramètres s&apos;appliquent à tous les agents de toutes les organisations.
            Si aucun enregistrement n&apos;existe, les valeurs par défaut du code sont utilisées
            (<code>maxTurns={DEFAULT_MAX_TURNS}</code>, <code>threshold={DEFAULT_THRESHOLD}</code>).
          </p>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Escalade vers un agent humain
              </CardTitle>
              <CardDescription className="text-xs">
                Contrôle quand l&apos;IA transfère la conversation à un humain
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Max turns */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="maxTurns" className="text-sm">
                    Tours max avant escalade
                  </Label>
                  <span className="text-sm font-mono font-semibold text-primary">
                    {maxTurns}
                  </span>
                </div>
                <Input
                  id="maxTurns"
                  type="number"
                  min={1}
                  max={50}
                  value={loading ? "" : maxTurns}
                  disabled={loading}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 1) {
                      setMaxTurns(val);
                      setDirty(true);
                    }
                  }}
                  className="w-24"
                  placeholder="..."
                />
                <p className="text-xs text-muted-foreground">
                  Nombre de tours de conversation avant que l&apos;agent cesse d&apos;escalader
                  automatiquement. Chaque message entrant + réponse de l&apos;agent = 1 tour.
                </p>
              </div>

              <Separator />

              {/* Confidence threshold */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">
                    Seuil de confiance pour escalade
                  </Label>
                  <span className="text-sm font-mono font-semibold text-primary">
                    {threshold.toFixed(2)}
                  </span>
                </div>
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={loading ? [DEFAULT_THRESHOLD] : [threshold]}
                  disabled={loading}
                  onValueChange={([val]) => {
                    setThreshold(val);
                    setDirty(true);
                  }}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0 — escalade très facile</span>
                  <span>1 — escalade très difficile</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Score de confiance en dessous duquel l&apos;agent décide d&apos;escalader. Un
                  seuil plus bas signifie que l&apos;agent tente de gérer plus lui-même.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={!dirty || saving || loading}
            >
              {saving ? "Enregistrement..." : "Sauvegarder"}
            </Button>
            {dirty && (
              <Button
                variant="outline"
                onClick={() => {
                  if (settings) {
                    setMaxTurns(settings.maxTurnsBeforeEscalation);
                    setThreshold(settings.escalationConfidenceThreshold);
                  } else {
                    setMaxTurns(DEFAULT_MAX_TURNS);
                    setThreshold(DEFAULT_THRESHOLD);
                  }
                  setDirty(false);
                }}
              >
                Annuler
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
