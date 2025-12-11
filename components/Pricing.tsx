"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

interface PricingPlan {
  name: string;
  badge: string;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  buttonText: string;
  isPopular?: boolean;
}

interface Pricing4Props {
  title?: string;
  description?: string;
  plans?: PricingPlan[];
  className?: string;
}

const Pricing4 = ({
  title = "Tarifs",
  description = "Découvrez nos offres adaptées à tous les besoins pour automatiser votre support WhatsApp avec Xoli.",
  plans = [
    {
      name: "Découverte",
      badge: "Gratuit",
      monthlyPrice: "0 FCFA",
      yearlyPrice: "0 FCFA",
      features: [
        "Jusqu'à 50 conversations/mois",
        "1 agent WhatsApp",
        "Réponses automatiques IA",
        "Support par email",
      ],
      buttonText: "Commencer gratuitement",
    },
    {
      name: "Pro",
      badge: "Populaire",
      monthlyPrice: "19 000 FCFA",
      yearlyPrice: "190 000 FCFA",
      features: [
        "Jusqu'à 2 000 conversations/mois",
        "3 agents WhatsApp",
        "Intégration CRM",
        "Support prioritaire",
        "Statistiques avancées",
      ],
      buttonText: "Choisir Pro",
      isPopular: true,
    },
    {
      name: "Entreprise",
      badge: "Entreprise",
      monthlyPrice: "Sur devis",
      yearlyPrice: "Sur devis",
      features: [
        "Conversations illimitées",
        "Agents illimités",
        "Personnalisation avancée",
        "Gestion multi-comptes",
        "Accompagnement dédié",
      ],
      buttonText: "Contactez-nous",
    },
  ],
  className = "",
}: Pricing4Props) => {
  const [isAnnually, setIsAnnually] = useState(false);
  return (
    <section className={`py-32 flex bg-background justify-center items-center text-foreground ${className}`}>
      <div className="container flex justify-center items-center">
        <div className="mx-auto flex flex-col gap-6">
          <h2 className="text-4xl font-bold lg:text-6xl text-foreground">
            {title}
          </h2>
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <p className="text-muted-foreground max-w-3xl lg:text-xl">
              {description}
            </p>
            <div className="bg-card/70 flex h-11 w-fit shrink-0 items-center rounded-md border border-border p-1 text-lg">
              <RadioGroup
                defaultValue="monthly"
                className="h-full grid-cols-2"
                onValueChange={(value) => {
                  setIsAnnually(value === "annually");
                }}
              >
                <div className='has-[button[data-state="checked"]]:bg-secondary/20  h-full rounded-md transition-all'>
                  <RadioGroupItem
                    value="monthly"
                    id="monthly"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="monthly"
                    className="text-muted-foreground peer-data-[state=checked]:text-primary flex h-full cursor-pointer items-center justify-center px-7 font-semibold"
                  >
                    Mensuel
                  </Label>
                </div>
                <div className='has-[button[data-state="checked"]]:bg-secondary/20 h-full rounded-md transition-all'>
                  <RadioGroupItem
                    value="annually"
                    id="annually"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="annually"
                    className="text-muted-foreground peer-data-[state=checked]:text-primary flex h-full cursor-pointer items-center justify-center gap-1 px-7 font-semibold"
                  >
                    Annuel
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <div className="flex w-full flex-col items-stretch gap-6 md:flex-row">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`flex w-full flex-col rounded-2xl border p-8 text-left transition-all duration-300 ${
                  plan.isPopular
                    ? "bg-secondary border-primary shadow-2xl scale-[1.01] text-secondary-foreground"
                    : "bg-card border-border hover:border-primary/60"
                }`}
              >
                <Badge
                  className={`mb-8 block w-fit uppercase ${
                    plan.isPopular
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-foreground border border-border/50"
                  }`}
                >
                  {plan.badge}
                </Badge>
                <span
                  className={`text-4xl font-semibold ${
                    plan.isPopular ? "text-secondary-foreground" : "text-foreground"
                  }`}
                >
                  {isAnnually ? plan.yearlyPrice : plan.monthlyPrice}
                </span>
                <p className="text-muted-foreground">
                  {isAnnually ? "Par an" : "Par mois"}
                </p>
                <Separator className="my-6" />
                <div className="flex h-full flex-col justify-between gap-20">
                  <ul className="text-muted-foreground space-y-4">
                    {plan.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-center gap-2"
                      >
                        <Check className="size-4 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.isPopular
                        ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                        : "bg-primary/90 hover:bg-primary text-primary-foreground"
                    }`}
                  >
                    {plan.buttonText}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { Pricing4 };
