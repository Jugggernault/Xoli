import { Button } from "@/components/ui/button"
import { Check, ArrowRight } from "lucide-react"
import Link from "next/link"

const plans = [
  {
    name: "Basic",
    price: "50 000",
    currency: "FCFA",
    period: "/mois",
    description: "Assistant WhatsApp disponible 24 h/24 avec réponses personnalisées",
    features: [
      "Assistant WhatsApp disponible 24 h/24 avec réponses personnalisées",
      "Présentation de vos produits ou services directement dans la conversation",
      "Indication de la position géographique pour faciliter les livraisons",
      "Tableau de bord simple pour suivre le nombre de messages et vos dépenses"
    ],
    buttonText: "Commencer",
    popular: false,
  },
  {
    name: "Plus",
    price: "150 000",
    currency: "FCFA",
    period: "/mois",
    description: "Pour des entreprises qui veulent plus d'interactivité et de contrôle",
    features: [
      "Toutes les fonctionnalités du plan Basic",
      "Boutons et menus interactifs pour guider vos clients en un clic",
      "Organiseur de conversations adaptant le parcours client",
      "Alertes et rapports automatiques pour suivre l'activité"
    ],
    buttonText: "Commencer",
    popular: true,
  }
]

export function PricingSection() {
  return (
      <section id="pricing" className="py-20 bg-gradient-to-br from-blue-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6">
              Automatisez. Engagez. Convertissez.
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              La magie de l'automatisation WhatsApp rencontre la puissance de l'IA conversationnelle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
            {plans.map((plan, index) => (
                <div
                    key={index}
                    className={`relative rounded-3xl p-8 transition-all duration-300 hover:scale-105 ${
                        plan.popular
                            ? "bg-gradient-to-br from-primary to-primary/90 text-white shadow-2xl"
                            : "bg-white text-slate-800 shadow-lg border border-slate-200"
                    }`}
                >
                  <div className="mb-8">
                    <h3 className={`text-2xl font-bold mb-3 ${plan.popular ? "text-white" : "text-slate-800"}`}>
                      {plan.name}
                    </h3>
                    <p className={`mb-6 leading-relaxed ${plan.popular ? "text-blue-100" : "text-slate-600"}`}>
                      {plan.description}
                    </p>

                    <div className="flex items-baseline mb-2">
                  <span className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-slate-800"}`}>
                    {plan.price}
                  </span>
                      <span className={`ml-2 text-lg ${plan.popular ? "text-blue-100" : "text-slate-600"}`}>
                    {plan.currency} {plan.period}
                  </span>
                    </div>
                  </div>

                  <Link href="/signup" className="block mb-8">
                    <Button
                        className={`w-full py-4 text-lg font-semibold rounded-2xl transition-all duration-300 ${
                            plan.popular
                                ? "bg-white text-primary hover:bg-blue-50 shadow-lg"
                                : "bg-primary text-white hover:bg-primary/90 shadow-lg"
                        }`}
                        size="lg"
                    >
                  <span className="flex items-center justify-center gap-2">
                    {plan.buttonText}
                    <ArrowRight className="w-5 h-5" />
                  </span>
                    </Button>
                  </Link>

                  <div className={`text-sm mb-6 ${plan.popular ? "text-blue-100" : "text-slate-600"}`}>
                    {plan.popular ? "Plateforme d'entreprise puissante." : "Fonctionnalités principales."}
                  </div>

                  <ul className="space-y-4">
                    {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start space-x-3">
                          <Check className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                              plan.popular ? "text-blue-200" : "text-primary"
                          }`} />
                          <span className={`leading-relaxed ${
                              plan.popular ? "text-blue-50" : "text-slate-700"
                          }`}>
                      {feature}
                    </span>
                        </li>
                    ))}
                  </ul>
                </div>
            ))}
          </div>

          {/* Custom Offer Section */}
          <div className="bg-gradient-to-r from-blue-50 to-white rounded-3xl p-8 text-center shadow-lg border border-slate-100">
            <h3 className="text-2xl font-bold text-slate-800 mb-4">
              Solution Sur-Mesure
            </h3>
            <p className="text-slate-600 mb-6 max-w-3xl mx-auto leading-relaxed">
              Pour des besoins spécifiques (intégrations avancées, volumes plus importants, accompagnement dédié),
              contactez-nous pour une offre personnalisée.
            </p>
            <p className="text-slate-500 mb-6">
              Exigences personnalisées, tarification personnalisée
            </p>
            <Link href="/contact">
              <Button
                  className="bg-secondary text-white hover:bg-secondary/90 px-8 py-4 text-lg font-semibold rounded-2xl shadow-lg transition-all duration-300"
                  size="lg"
              >
              <span className="flex items-center gap-2">
                Discutons ensemble
                <ArrowRight className="w-5 h-5" />
              </span>
              </Button>
            </Link>
          </div>

          <div className="text-center mt-12">
            <p className="text-slate-600 mb-4">
              Tous les plans incluent un essai gratuit de 14 jours. Aucune carte de crédit requise.
            </p>
            <p className="text-sm text-slate-500">
              Des questions sur nos tarifs ?{" "}
              <Link href="/contact" className="text-primary hover:underline font-medium">
                Contactez notre équipe commerciale
              </Link>
            </p>
          </div>
        </div>
      </section>
  )
}

