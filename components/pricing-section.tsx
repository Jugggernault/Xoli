import { Button } from "@/components/ui/button"
import { Check, Star } from "lucide-react"
import Link from "next/link"

const plans = [
  {
    name: "Débutant",
    price: "$29",
    period: "/mois",
    description: "Parfait pour les petites entreprises qui débutent avec l'automatisation WhatsApp",
    features: [
      "Jusqu'à 1 000 messages/mois",
      "1 numéro WhatsApp",
      "Modèles de chatbot de base",
      "Support par e-mail",
      "Analyses de base",
      "Intégration CRM",
    ],
    buttonText: "Essai Gratuit",
    buttonVariant: "outline" as const,
    popular: false,
  },
  {
    name: "Professionnel",
    price: "$79",
    period: "/mois",
    description: "Idéal pour les entreprises en croissance avec des besoins d'automatisation avancés",
    features: [
      "Jusqu'à 10 000 messages/mois",
      "3 numéros WhatsApp",
      "Constructeur de chatbot avancé",
      "Support prioritaire",
      "Analyses avancées",
      "Intégrations personnalisées",
      "Collaboration en équipe",
      "Tests A/B",
    ],
    buttonText: "Essai Gratuit",
    buttonVariant: "default" as const,
    popular: true,
  },
  {
    name: "Entreprise",
    price: "$199",
    period: "/mois",
    description: "Pour les grandes organisations nécessitant une évolutivité et un contrôle maximum",
    features: [
      "Messages illimités",
      "Numéros WhatsApp illimités",
      "Développement de chatbot personnalisé",
      "Support dédié 24/7",
      "Analyses d'entreprise",
      "Intégrations personnalisées",
      "Solution en marque blanche",
      "Garantie SLA",
      "Sécurité avancée",
      "Formation personnalisée",
    ],
    buttonText: "Contacter les Ventes",
    buttonVariant: "outline" as const,
    popular: false,
  },
]

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-content">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 animate-content">Tarification Simple et Transparente</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto animate-content">
            Choisissez le plan parfait pour votre entreprise. Tous les plans incluent un essai gratuit de 14 jours.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-2xl shadow-lg p-8 ${
                plan.popular ? "ring-2 ring-[#2a5c8c] scale-105" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-[#2a5c8c] text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1">
                    <Star className="w-4 h-4" />
                    <span>Le Plus Populaire</span>
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600 ml-1">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-[#5a716a] mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="block">
                <Button
                  className={`w-full ${
                    plan.buttonVariant === "default"
                      ? "bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white"
                      : "border-[#5a716a] text-[#5a716a] hover:bg-[#5a716a]/10"
                  }`}
                  variant={plan.buttonVariant}
                  size="lg"
                >
                  {plan.buttonText}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">
            Tous les plans incluent un essai gratuit de 14 jours. Aucune carte de crédit requise.
          </p>
          <p className="text-sm text-gray-500">
            Besoin d'une solution personnalisée?{" "}
            <Link href="/contact" className="text-[#5a716a] hover:underline">
              Contacter notre équipe de vente
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
