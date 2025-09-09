"use client"

import { useState, useRef, useEffect } from "react"
import { gsap } from "gsap"
import { Button } from "@/components/ui/button"
import { Check, ArrowRight, Shield, Zap, Users, Sparkles } from "lucide-react"
import dynamic from "next/dynamic"
import React from "react"
import Link from "next/link"

const IPhoneMockup = dynamic(
  () => import("react-device-mockup").then((mod) => mod.IPhoneMockup),
  { ssr: false }
)

const features = [
  {
    id: 1,
    title: "IA Conversationnelle",
    subtitle: "Réponses automatiques 24h/24",
    description: "Votre assistant virtuel répond à vos clients instantanément, même la nuit.",
    color: "from-primary to-primary-dark",
    gradient: "bg-gradient-to-br from-primary/5 to-primary/10",
    points: [
      "Réponses instantanées",
      "Toujours disponible",
      "S'améliore avec le temps",
    ],
    phoneContent: {
      title: "Assistant IA",
      interface: "aiChat",
      messages: [
        { type: "received", text: "Bonjour, j'aimerais connaître vos services" },
        {
          type: "sent",
          text: "Bonjour ! Je peux vous aider avec nos solutions WhatsApp. Quel est votre secteur ?",
        },
        { type: "received", text: "Je gère un restaurant" },
        {
          type: "sent",
          text: "Parfait ! Nous automatisons les réservations et commandes. Intéressé par une démo ?",
        },
      ],
    },
  },
  {
    id: 2,
    title: "Ventes Automatiques",
    subtitle: "Convertit vos visiteurs en clients",
    description: "Guidez automatiquement vos prospects vers l'achat sans intervention humaine.",
    color: "from-secondary to-primary",
    gradient: "bg-gradient-to-br from-secondary/5 to-primary/10",
    points: ["Plus de ventes", "Zéro effort", "Résultats garantis"],
    phoneContent: {
      title: "Flux Intelligent",
      interface: "smartFlow",
      messages: [
        { type: "received", text: "Je veux commander un taxi" },
        { type: "sent", text: "🚗 Où souhaitez-vous être pris en charge ?" },
        { type: "received", text: "Aéroport de Cotonou" },
        { type: "sent", text: "📍 Destination ?" },
        { type: "received", text: "Centre-ville" },
        { type: "sent", text: "✅ Taxi confirmé ! Arrivée dans 10 min. Coût: 3000 FCFA" },
      ],
    },
  },
  {
    id: 3,
    title: "100% Sécurisé",
    subtitle: "Vos données protégées",
    description: "Sécurité bancaire pour protéger vos conversations et données clients.",
    color: "from-primary-dark to-secondary",
    gradient: "bg-gradient-to-br from-primary/10 to-secondary/5",
    points: ["Protection maximale", "Conformité RGPD", "Zéro risque"],
    phoneContent: {
      title: "Sécurité",
      interface: "security",
      messages: [
        { type: "system", text: "🔒 Connexion sécurisée" },
        { type: "system", text: "🛡️ Chiffrement activé" },
        { type: "system", text: "✅ Conformité RGPD OK" },
        { type: "system", text: "📊 Audit sécurité validé" },
      ],
    },
  },
]

export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(0)
  const [centeredFeatures, setCenteredFeatures] = useState<number[]>([])
  const featureRefs = useRef<(HTMLDivElement | null)[]>([])
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          container.children,
          {
            opacity: 0,
            y: 30,
            scale: 0.9,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.2,
            overwrite: "auto",
          }
        )
      }, container)
      return () => ctx.revert()
    }
  }, [activeFeature])

  const currentFeature = features[activeFeature]

  return (
    <section id="features" className="px-8 md:px-12 lg:px-16 py-20 md:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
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
          <div className="space-y-24 md:space-y-96 relative">
            {/* Connection Line */}

            {features.map((feature, idx) => (
              <React.Fragment key={feature.id}>
                <div
                  ref={(el) => {
                    featureRefs.current[idx] = el
                  }}
                  className={`relative p-4 md:p-8 rounded-3xl border-2 transition-all duration-500 ease-out bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 shadow-lg ${centeredFeatures.includes(idx) ? 'scale-105' : 'scale-100'}`}
                >
                  {/* Removed indicator dot */}

                  <div className="flex items-start space-x-6">
                    <div className="flex-1">
                      <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3">{feature.title}</h3>
                      <p className="text-gray-600 mb-4 md:mb-6 text-base md:text-lg">{feature.subtitle}</p>
                      <p className="text-gray-700 leading-relaxed text-sm md:text-base">{feature.description}</p>
                      <div className="space-y-2 md:space-y-3 mt-3 md:mt-4">
                        {feature.points.map((point, i) => (
                          <div key={i} className="flex items-center gap-3 md:gap-4">
                            <div className="w-2 h-2 rounded-full bg-primary"></div>
                            <span className="text-gray-600 font-medium text-sm md:text-base">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Render a line after each card except the last, as a child of the card */}
                  {idx < features.length - 1 && (
                    <div className="absolute left-1/2 top-full transform -translate-x-1/2 w-1 h-12 md:h-96 bg-gradient-to-b from-primary via-secondary to-primary opacity-20 z-0" />
                  )}
                </div>
              </React.Fragment>
            ))}

            <div className="pt-8 md:pt-16">
              <Link href="/signup">
                <Button className="bg-primary hover:scale-105 transition-all duration-300 text-white px-6 md:px-10 py-4 md:py-6 text-lg md:text-xl font-bold rounded-xl w-full md:w-auto">
                  <span className="flex items-center gap-3 justify-center">
                    Essayer Maintenant
                    <ArrowRight className="w-5 md:w-6 h-5 md:h-6" />
                  </span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:block hidden sticky top-32 self-start">
            <div className="relative w-72 h-[500px] mx-auto">
              <div className="relative z-10 transform transition-transform duration-500 hover:scale-105">
                <IPhoneMockup screenWidth={260} screenType={"island"} frameColor={"#1a1a1a"}>
                  <div className="w-full h-full flex flex-col bg-white overflow-hidden">
                    <div className="bg-primary px-4 py-4 flex items-center space-x-3 shadow-xl">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                        <div className="text-white text-sm font-bold">XL</div>
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">{currentFeature.phoneContent.title}</div>
                        <div className="text-white/90 text-xs flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-lg"></div>
                          En ligne
                        </div>
                      </div>
                    </div>
                    <div ref={messagesContainerRef} className="p-4 flex-1 space-y-3 bg-gradient-to-b from-gray-50 to-white overflow-auto">
                      {currentFeature.phoneContent.messages.map((msg, i) => (
                        <div
                          key={i}
                          className={`flex ${msg.type === "sent" ? "justify-end" : "justify-start"}`}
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
    </section>
  )
}