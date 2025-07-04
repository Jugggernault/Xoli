"use client"

import { useRef, useEffect, useState } from "react"
import { Upload, Settings, Zap, ArrowRight, CheckCircle, FileText, Smartphone, Bot } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const steps = [
  {
    id: 1,
    title: "Uploadez vos informations",
    description:
      "Envoyez les éléments de base dont votre assistant aura besoin : description de votre entreprise, offres, questions fréquentes ou documentation existante. Nous nous occupons du reste.",
    icon: <Upload className="w-8 h-8" />,
    color: "from-blue-500 to-primary",
    bgColor: "from-blue-50 to-primary/10",
    features: [
      "Description de votre entreprise",
      "Catalogue produits/services",
      "FAQ existante",
      "Documentation métier",
    ],
    illustration: <FileText className="w-16 h-16" />,
  },
  {
    id: 2,
    title: "Obtenez vos identifiants WhatsApp Business",
    description:
      "Nous vous accompagnons pour connecter votre numéro WhatsApp via l'API officielle Meta. Vous recevez vos identifiants d'accès en quelques clics.",
    icon: <Settings className="w-8 h-8" />,
    color: "from-secondary to-green-500",
    bgColor: "from-green-50 to-secondary/10",
    features: [
      "Connexion API Meta officielle",
      "Configuration automatisée",
      "Accompagnement personnalisé",
      "Identifiants sécurisés",
    ],
    illustration: <Smartphone className="w-16 h-16" />,
  },
  {
    id: 3,
    title: "Activez votre assistant intelligent",
    description:
      "Votre assistant est prêt ! Il peut désormais répondre automatiquement à vos clients, leur proposer des boutons cliquables et déclencher des parcours personnalisés selon leur demande.",
    icon: <Zap className="w-8 h-8" />,
    color: "from-purple-500 to-pink-500",
    bgColor: "from-purple-50 to-pink-50",
    features: [
      "Réponses automatiques 24/7",
      "Boutons interactifs",
      "Parcours personnalisés",
      "Analytics en temps réel",
    ],
    illustration: <Bot className="w-16 h-16" />,
  },
]

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [visibleSteps, setVisibleSteps] = useState<number[]>([])
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-step"))
            setVisibleSteps((prev) => prev.includes(index) ? prev : [...prev, index])
          }
        })
      },
      { threshold: 0.3 }
    )

    sectionRef.current?.querySelectorAll(".step-item").forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section ref={sectionRef} className="px-8 md:px-12 lg:px-16 py-20 md:py-32 bg-white relative">
      {/* Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center mb-20">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full px-6 py-3 border border-primary/20 mb-6">
          <CheckCircle className="w-4 h-4 text-primary animate-pulse" />
          <span className="text-sm font-semibold text-gray-700">Simple et Efficace</span>
        </div>
        <h2 className="text-xl md:text-3xl font-bold text-gray-900 mb-6 leading-tight">
          Comment ça{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Marche ?</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Trois étapes simples pour transformer votre communication WhatsApp et automatiser votre service client.
        </p>
      </div>

      {/* Steps Alternating Layout */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {steps.map((step, idx) => {
          const isLeft = idx % 2 === 0
          return (
            <div key={step.id} className="relative lg:flex lg:items-center lg:justify-between mb-16">
              {/* Connector Path */}
              {idx < steps.length - 1 && (
                <svg
                  className={`hidden lg:block absolute top-1/2 transform -translate-y-1/2 ${isLeft ? 'left-1/2' : 'right-1/2'}`}
                  width="50%"
                  height="4"
                  viewBox="0 0 100 4"
                >
                  <path d="M0,2 L100,2" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
                </svg>
              )}

              {/* Vertical Link between rows */}
              {idx < steps.length - 1 && (
                <svg
                  className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 top-full"
                  width="4"
                  height="80"
                  viewBox="0 0 4 80"
                >
                  <path d="M2,0 L2,80" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
                </svg>
              )}

              {/* Step Card */}
              <div className={`${isLeft ? 'lg:order-1 lg:w-5/12' : 'lg:order-2 lg:w-5/12'} step-item`} data-step={idx}>
                <div
                  className={`relative p-8 rounded-3xl border-2 transition-all duration-500 hover:scale-105 ${
                    activeStep === idx
                      ? `bg-gradient-to-br ${step.bgColor} border-primary/30 shadow-2xl`
                      : 'bg-white border-gray-200 hover:border-primary/30 hover:shadow-xl'
                  }`}
                >
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-white rounded-full border-4 border-gray-100 flex items-center justify-center shadow-lg">
                    <span className="text-lg font-bold text-primary">{step.id}</span>
                  </div>
                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${step.color} text-white mb-6 shadow-lg`}>
                    {step.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
                  <p className="text-gray-600 mb-6">{step.description}</p>
                  <div className="space-y-2">
                    {step.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center`}>
                          <CheckCircle className="w-2.5 h-2.5 text-white" />
                        </div>
                        <span className="text-sm text-gray-600">{feat}</span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute top-4 right-4 opacity-10">
                    {step.illustration}
                  </div>
                </div>
              </div>

              {/* Spacer for opposite side */}
              <div className={`${isLeft ? 'lg:order-2 lg:w-5/12' : 'lg:order-1 lg:w-5/12'}`}></div>
            </div>
          )
        })}

        {/* Final CTA with Arrow */}
        <div className="relative text-center mt-12">
          <svg
            className="mx-auto mb-4"
            width="50"
            height="50"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4A5568"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
          <Link href="/signup">
            <Button size="lg" className="bg-gradient-to-r from-primary to-secondary text-white px-8 py-4 rounded-2xl">
              Démarrer Maintenant
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
