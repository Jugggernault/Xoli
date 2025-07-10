"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Check, ArrowRight, Shield, Zap, Users, Sparkles } from "lucide-react"
import dynamic from "next/dynamic"
import React from "react"

const IPhoneMockup = dynamic(
  () => import("react-device-mockup").then((mod) => mod.IPhoneMockup),
  { ssr: false }
)

const features = [
  {
    id: 1,
    title: "IA Conversationnelle Avancée",
    subtitle: "Réponses intelligentes basées sur votre expertise",
    description:
      "Notre IA analyse votre base de connaissances et génère des réponses contextuelles personnalisées pour chaque client, 24h/24 et 7j/7.",
    icon: <Zap className="w-6 h-6" />,
    color: "from-blue-500 to-primary",
    gradient: "bg-gradient-to-br from-blue-50 to-primary/10",
    points: [
      "Apprentissage continu de votre business",
      "Réponses contextuelles en temps réel",
      "Intégration native avec vos systèmes",
    ],
    phoneContent: {
      title: "Assistant IA",
      interface: "aiChat",
      messages: [
        { type: "received", text: "Bonjour, j'aimerais connaître vos services" },
        {
          type: "sent",
          text: "Bonjour ! Je suis ravi de vous aider. Nous proposons des solutions d'automatisation WhatsApp pour les entreprises. Quel est votre secteur d'activité ?",
        },
        { type: "received", text: "Je gère un restaurant" },
        {
          type: "sent",
          text: "Parfait ! Pour les restaurants, nous pouvons automatiser les réservations, les commandes à emporter et le service client. Souhaitez-vous une démonstration ?",
        },
      ],
    },
  },
  {
    id: 2,
    title: "Flux Conversationnels Intelligents",
    subtitle: "Guidez vos clients vers la conversion",
    description:
      "Créez des parcours personnalisés avec notre éditeur visuel intuitif. Chaque interaction guide naturellement vers l'achat ou la réservation.",
    icon: <Users className="w-6 h-6" />,
    color: "from-secondary to-green-500",
    gradient: "bg-gradient-to-br from-green-50 to-secondary/10",
    points: ["Éditeur drag-and-drop visuel", "Branchements conditionnels avancés", "Boutons et menus interactifs"],
    phoneContent: {
      title: "Flux Intelligent",
      interface: "smartFlow",
      messages: [
        { type: "received", text: "Je veux commander un taxi" },
        { type: "sent", text: "🚗 Parfait ! Où souhaitez-vous être pris en charge ?" },
        { type: "received", text: "Aéroport de Cotonou" },
        { type: "sent", text: "📍 Aéroport noté. Quelle est votre destination ?" },
        { type: "received", text: "Centre-ville" },
        { type: "sent", text: "✅ Course confirmée ! Un chauffeur sera là dans 10 minutes. Coût estimé: 3000 FCFA" },
      ],
    },
  },
  {
    id: 3,
    title: "Sécurité & Conformité",
    subtitle: "Protection maximale de vos données",
    description:
      "Sécurité de niveau entreprise avec chiffrement de bout en bout, conformité RGPD et contrôles d'accès granulaires pour protéger vos données sensibles.",
    icon: <Shield className="w-6 h-6" />,
    color: "from-purple-500 to-pink-500",
    gradient: "bg-gradient-to-br from-purple-50 to-pink-50",
    points: ["Chiffrement AES-256 de bout en bout", "Conformité RGPD et ISO 27001", "Audit de sécurité en temps réel"],
    phoneContent: {
      title: "Sécurité",
      interface: "security",
      messages: [
        { type: "system", text: "🔒 Connexion sécurisée établie" },
        { type: "system", text: "🛡️ Chiffrement activé" },
        { type: "system", text: "✅ Conformité RGPD vérifiée" },
        { type: "system", text: "📊 Audit de sécurité: OK" },
      ],
    },
  },
]

export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(0)
  const [centeredFeatures, setCenteredFeatures] = useState<number[]>([])
  const featureRefs = useRef<(HTMLDivElement | null)[]>([])
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }

      scrollTimeoutRef.current = setTimeout(() => {
        const windowHeight = window.innerHeight
        const screenCenter = windowHeight / 2
        const newCenteredFeatures: number[] = []

        featureRefs.current.forEach((ref, index) => {
          if (ref) {
            const rect = ref.getBoundingClientRect()
            const featureCenter = rect.top + rect.height / 2
            if (Math.abs(featureCenter - screenCenter) < rect.height / 2) {
              newCenteredFeatures.push(index)
              setActiveFeature(index)
            }
          }
        })

        setCenteredFeatures(newCenteredFeatures)
      }, 16)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  const currentFeature = features[activeFeature]

  return (
    <section id="features" className="px-8 md:px-12 lg:px-16 py-20 md:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full px-6 py-3 border border-primary/20 mb-6">
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-semibold text-gray-700">Fonctionnalités Avancées</span>
          </div>
          <h2 className="text-xl md:text-3xl font-bold text-gray-900 mb-6 leading-tight">
            Automatisation{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent ">
              Intelligente
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Découvrez comment notre plateforme révolutionne votre communication client avec des fonctionnalités conçues
            pour maximiser vos conversions.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-20 items-start max-w-7xl mx-auto">
          <div className="space-y-96 relative">
            {/* Connection Line */}

            {features.map((feature, idx) => (
              <React.Fragment key={feature.id}>
                <div
                  ref={(el) => {
                    featureRefs.current[idx] = el
                  }}
                  className={`relative p-8 rounded-3xl border-2 transition-all duration-500 ease-out bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 shadow-lg ${centeredFeatures.includes(idx) ? 'scale-105' : 'scale-100'}`}
                >
                  {/* Removed indicator dot */}

                  <div className="flex items-start space-x-6">
                    <div className="p-4 rounded-2xl bg-primary shadow-xl flex-shrink-0 transition-transform duration-500 text-white">
                      {feature.icon}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                      <p className="text-gray-600 mb-6 text-lg">{feature.subtitle}</p>
                      <p className="text-gray-700 leading-relaxed text-base">{feature.description}</p>
                      <div className="space-y-3 mt-4">
                        {feature.points.map((point, i) => (
                          <div key={i} className="flex items-center gap-4">
                            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-lg">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                            <span className="text-gray-600 font-medium">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Render a line after each card except the last, as a child of the card */}
                  {idx < features.length - 1 && (
                    <div className="absolute left-1/2 top-full transform -translate-x-1/2 w-1 h-96 bg-gradient-to-b from-primary via-secondary to-primary opacity-20 z-0" />
                  )}
                </div>
              </React.Fragment>
            ))}

            <div className="pt-16">
              <Button className="bg-primary hover:scale-105 transition-all duration-300 text-white px-10 py-6 text-xl font-bold rounded-3xl">
                <span className="flex items-center gap-3">
                  Essayer Maintenant
                  <ArrowRight className="w-6 h-6" />
                </span>
              </Button>
            </div>
          </div>

          <div className="lg:block hidden sticky top-32 self-start">
            <div className="relative w-72 h-[500px] mx-auto">
              <div className="relative z-10 transform transition-transform duration-500 hover:scale-105">
                <IPhoneMockup screenWidth={260} screenType={"island"} frameColor={"#1a1a1a"}>
                  <div className="w-full h-full flex flex-col bg-white overflow-hidden">
                    <div className="bg-primary px-4 py-4 flex items-center space-x-3 shadow-xl">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                        <div className="text-white text-sm">{currentFeature.icon}</div>
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">{currentFeature.phoneContent.title}</div>
                        <div className="text-white/90 text-xs flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-lg"></div>
                          En ligne
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex-1 space-y-3 bg-gradient-to-b from-gray-50 to-white overflow-auto">
                      {currentFeature.phoneContent.messages.map((msg, i) => (
                        <div
                          key={i}
                          className={`flex ${msg.type === "sent" ? "justify-end" : "justify-start"}`}
                          style={{ animation: `slideInMessage 0.6s ease-out ${i * 0.2}s both` }}
                        >
                          <div
                            className={`max-w-[85%] px-3 py-2 rounded-xl text-xs font-medium shadow-lg transition-all duration-300 ${
                              msg.type === "sent"
                                ? `bg-primary text-white border border-white/20`
                                : msg.type === "system"
                                ? "bg-gradient-to-r from-blue-50 to-indigo-50 text-gray-800 border-2 border-blue-200/50"
                                : "bg-white text-gray-800 border border-gray-100"
                            }`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </IPhoneMockup>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideInMessage {
          from { opacity: 0; transform: translateY(30px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </section>
  )
}