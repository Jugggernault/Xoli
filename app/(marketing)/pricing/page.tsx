"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, Minus } from "lucide-react";
import { CheckIcon } from "@/components/ui/check";
import { cn } from "@/lib/utils";
import { PRICING_PLANS, PRICING_FEATURES } from "@/lib/pricing-data";

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <div className="container mx-auto py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-16">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl mb-4">
          Choisissez Votre Plan
        </h1>
        <p className="text-muted-foreground text-lg">
          Découvrez nos offres adaptés à vos besoins.
        </p>
      </div>

      {/* ── Desktop layout ── */}
      <div className="hidden lg:block max-w-5xl mx-auto">

        {/* Plan header row */}
        <div className="grid grid-cols-3">
          {/* Left: billing toggle */}
          <div className="flex items-end pb-10 pl-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Facturation</span>
              <span className={cn("text-sm transition-colors", isAnnual ? "font-bold text-foreground" : "text-muted-foreground")}>Annuel</span>
              <Switch checked={!isAnnual} onCheckedChange={(c) => setIsAnnual(!c)} />
              <span className={cn("text-sm transition-colors", !isAnnual ? "font-bold text-foreground" : "text-muted-foreground")}>Mensuel</span>
            </div>
          </div>

          {/* Plan cards */}
          {PRICING_PLANS.map((plan) => (
            <div key={plan.name} className="border-l border-r px-8 pb-10 text-center flex flex-col items-center hover:bg-muted/20 transition-colors duration-150">
              <h3 className="text-lg font-bold uppercase tracking-wider mb-3">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-8 leading-relaxed h-10 flex items-center">{plan.description}</p>
              <div className="mb-8">
                <span className="text-5xl font-bold tracking-tight">
                  ${isAnnual ? (plan.price * 12 * 0.8).toFixed(0) : plan.price}
                </span>
                <span className="text-muted-foreground text-sm font-medium">/{isAnnual ? "an" : "mois"}</span>
              </div>
              <Button className="w-full max-w-48" variant="default">
                Commencer
              </Button>
            </div>
          ))}
        </div>

        {/* Feature sections */}
        {PRICING_FEATURES.map((section) => (
          <div key={section.category}>
            {/* Category header row */}
            <div className="grid grid-cols-3 py-4">
              <div className="pl-2">
                <h3 className="font-bold text-base">{section.category}</h3>
              </div>
              {PRICING_PLANS.map((plan) => (
                <div key={plan.name} className="border-l border-r" />
              ))}
            </div>

            {/* Feature rows — label and values are in the SAME grid row */}
            {section.items.map((item) => (
              <div key={item.name} className="grid grid-cols-3 hover:bg-muted/30 transition-colors duration-100 rounded-sm">
                <div className="pl-2 py-4 flex items-center gap-2">
                  <span className="text-sm">{item.name}</span>
                  <TooltipProvider delay={100}>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{item.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {PRICING_PLANS.map((plan) => (
                  <div key={plan.name} className="border-l border-r py-4 flex items-center justify-center">
                    {renderTierValue((item.tiers as any)[plan.name.toLowerCase()])}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}

        {/* Bottom vertical cap */}
        <div className="grid grid-cols-3">
          <div />
          {PRICING_PLANS.map((plan) => (
            <div key={plan.name} className="border-l border-r h-4" />
          ))}
        </div>
      </div>

      {/* ── Mobile layout ── */}
      <div className="lg:hidden">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3 bg-background border shadow p-3 rounded-full">
            <span className={cn("text-sm transition-colors", isAnnual ? "font-bold text-foreground" : "text-muted-foreground")}>Annuel</span>
            <Switch checked={!isAnnual} onCheckedChange={(c) => setIsAnnual(!c)} />
            <span className={cn("text-sm transition-colors", !isAnnual ? "font-bold text-foreground" : "text-muted-foreground")}>Mensuel</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {PRICING_PLANS.map((plan) => (
            <div key={plan.name} className="border p-8 hover:border-primary/40 hover:shadow-md transition-all duration-200">
              <h3 className="text-lg font-bold uppercase tracking-wider mb-2">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold tracking-tight">
                  ${isAnnual ? (plan.price * 12 * 0.8).toFixed(0) : plan.price}
                </span>
                <span className="text-muted-foreground text-sm font-medium">/{isAnnual ? "an" : "mois"}</span>
              </div>
              <Button className="w-full mb-8" variant="default">Commencer</Button>
              <div className="space-y-6">
                {PRICING_FEATURES.map((section) => (
                  <div key={section.category}>
                    <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider border-b pb-2 mb-3">
                      {section.category}
                    </h4>
                    {section.items.map((item) => (
                      <div key={item.name} className="flex justify-between items-center py-2.5 border-b border-border/40 last:border-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{item.name}</span>
                          <TooltipProvider delay={100}>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3 w-3 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent><p>{item.tooltip}</p></TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        {renderTierValue((item.tiers as any)[plan.name.toLowerCase()])}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function renderTierValue(value: boolean | string | undefined) {
  if (value === true) return <CheckIcon size={20} className="text-foreground" />;
  if (value === false || value === undefined) return <Minus className="h-5 w-5 text-muted-foreground/30" />;
  return <span className="text-sm font-medium">{value}</span>;
}
