"use client";

import { UserPlus, FileText, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Step {
  id: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}

const steps: Step[] = [
  {
    id: 1,
    icon: <UserPlus className="w-8 h-8" />,
    title: "Création de compte",
    description: "Inscrivez-vous facilement et configurez votre profil entreprise",
  },
  {
    id: 2,
    icon: <FileText className="w-8 h-8" />,
    title: "Téléverser des documents",
    description: "Importez vos données et documents pour personnaliser l'IA",
  },
  {
    id: 3,
    icon: <MessageCircle className="w-8 h-8" />,
    title: "Connecter WhatsApp",
    description: "Reliez votre compte WhatsApp pour activer les réponses automatiques",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 md:py-28 bg-secondary text-secondary-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16">

          <h2 className="text-3xl md:text-4xl font-extrabold mb-6 text-foreground">
            Commencez maintenant
          </h2>

          <p className="text-base md:text-lg text-secondary-foreground/80 max-w-2xl mx-auto leading-relaxed">
            Configurez votre plateforme XOLI,{" "}
            <span className="font-semibold text-primary">personnalisez</span> votre IA, et commencez à{" "}
            <span className="font-semibold text-primary">automatiser</span> vos communications avec{" "}
            <span className="font-semibold text-primary">succès</span>.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {steps.map((step) => (
            <div
              key={step.id}
              className="bg-card/80 border border-border rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-300 hover:shadow-xl"
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center mb-6 text-primary-foreground shadow-lg">
                {step.icon}
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-foreground mb-3">
                {step.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-secondary-foreground/80 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-sm md:text-base text-secondary-foreground/80 max-w-xl mx-auto mb-6">
            Prêt à commencer ? Rejoignez des centaines de petites et moyennes entreprises qui automatisent déjà leurs communications.
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Commencer gratuitement
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
