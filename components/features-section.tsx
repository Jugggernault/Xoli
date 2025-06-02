"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Check, ArrowRight } from "lucide-react"
import dynamic from "next/dynamic"

const IPhoneMockup = dynamic(
    () => import("react-device-mockup").then((mod) => mod.IPhoneMockup),
    { ssr: false }
)

const features = [
  {
    id: 1,
    title: "Automatisation Intelligente",
    subtitle: "Créez des conversations engageantes et des nudges intelligents",
    description:
        "Concevez et déployez des nudges contextuels qui guident les utilisateurs à découvrir et adopter des fonctionnalités, atteindre le succès et réduire les frictions. Le tout sans quitter votre identité de marque.",
    points: [
      "Créez en quelques secondes sans aucun code",
      "Personnalisez les expériences avec des variables dynamiques",
      "Customisez le design pour un look et une sensation natifs",
    ],
    phoneContent: {
      title: "Automatisation WhatsApp",
      interface: "automation",
      messages: [
        { type: "received", text: "Bienvenue ! 👋 Comment puis-je vous aider aujourd'hui ?" },
        { type: "sent", text: "J'aimerais en savoir plus sur vos services" },
        { type: "received", text: "Parfait ! Voici nos principales offres..." },
      ],
    },
  },
  {
    id: 2,
    title: "Analytiques Avancées",
    subtitle: "Suivez et optimisez vos performances en temps réel",
    description:
        "Obtenez des insights détaillés sur vos conversations, taux de conversion et satisfaction client. Utilisez ces données pour optimiser continuellement vos flux d'automatisation.",
    points: [
      "Tableaux de bord en temps réel",
      "Métriques de performance détaillées",
      "Rapports d'engagement personnalisables",
    ],
    phoneContent: {
      title: "Analytiques",
      interface: "analytics",
      messages: [
        { type: "system", text: "📊 Conversations: 1,247 (+12%)" },
        { type: "system", text: "⏱️ Temps de réponse: 1.2s" },
        { type: "system", text: "😊 Satisfaction: 96%" },
      ],
    },
  },
  {
    id: 3,
    title: "Intégration CRM",
    subtitle: "Connectez tous vos outils en un seul endroit",
    description:
        "Synchronisez automatiquement vos données client avec votre CRM existant. Créez un écosystème unifié pour une expérience client sans couture.",
    points: [
      "Synchronisation automatique des données",
      "Intégrations avec les CRM populaires",
      "API flexible pour les intégrations personnalisées",
    ],
    phoneContent: {
      title: "Profil Client",
      interface: "crm",
      messages: [
        { type: "system", text: "👤 Marie Dubois" },
        { type: "system", text: "📧 marie@entreprise.com" },
        { type: "system", text: "🛒 Dernière commande: 450€" },
      ],
    },
  },
]

export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement[]>([])
  const tlRef = useRef<import("gsap").core.Timeline | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    const gsap = require("gsap").default
    const { ScrollTrigger } = require("gsap/ScrollTrigger")
    gsap.registerPlugin(ScrollTrigger)

    const section = sectionRef.current!
    const phone = phoneRef.current!

    // On définit la longueur du scroll pour que chaque feature ait sa "zone"
    const scrollLength = window.innerHeight * features.length

    tlRef.current = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: `+=${scrollLength}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          // Détermine l'index courant en fonction de la progression globale
          const idx = Math.min(
              features.length - 1,
              Math.floor(self.progress * features.length)
          )
          setActiveFeature(idx)
        },
      },
    })

    features.forEach((_, i) => {
      const el = featuresRef.current[i]
      if (!el) return

      // 1) On place d'abord l'élément sous l'écran (y: 50px, opacity:0), puis on le fait monter (y:0, opacity:1)
      // 2) Puis on le fait disparaître vers le haut (y: -50px, opacity:0).
      const enterTime = i * 1 // chaque feature commence à i seconde dans la timeline
      const visibleDuration = 0.7
      const exitTime = enterTime + visibleDuration

      tlRef.current!
          // entrée
          .fromTo(
              el,
              { y: 50, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
              enterTime
          )
          // sortie
          .to(
              el,
              { y: -50, opacity: 0, duration: 0.5, ease: "power2.in" },
              exitTime
          )
    })

    // On fait apparaître le téléphone au tout début
    tlRef.current.fromTo(
        phone,
        { opacity: 0, y: 80 },
        { opacity: 1, y: 0, duration: 1, ease: "power2.out" },
        0
    )

    return () => {
      tlRef.current?.kill()
      ScrollTrigger.getAll().forEach((t: any) => t.kill())
    }
  }, [])

  return (
      <section ref={sectionRef} className="relative bg-white ">
        <div id={"features"} className="h-screen  flex items-center container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
            {/* ← Contenu des features (stack) → */}
            <div className="relative h-screen w-full">
              {features.map((feature, idx) => (
                  <div
                      key={feature.id}
                      ref={(el) => el && (featuresRef.current[idx] = el)}
                      className="absolute inset-0 flex items-center justify-center px-4 lg:px-0 transition-none"
                      style={{
                        // par défaut, on cache tout : GSAP gérera opacité et y
                        opacity: 0,
                        pointerEvents: idx === activeFeature ? "auto" : "none",
                        zIndex: idx === activeFeature ? 10 : 1,
                      }}
                  >
                    <div className="max-w-md space-y-6">
                      <div className="space-y-4">
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                          {feature.title}
                        </h2>
                        <h3 className="text-xl text-[#2a5c8c] font-semibold">
                          {feature.subtitle}
                        </h3>
                        <p className="text-lg text-gray-600">{feature.description}</p>
                      </div>
                      <div className="space-y-4">
                        {feature.points.map((p, i) => (
                            <div key={i} className="flex items-start space-x-3">
                              <div className="w-6 h-6 bg-[#5a716a] rounded-full flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                              <span className="text-gray-700 font-medium">{p}</span>
                            </div>
                        ))}
                      </div>
                      <Button className="bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white px-8 py-3 text-lg">
                        Essayer Gratuitement
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </div>
              ))}
            </div>

            {/* ← Mockup téléphone sticky → */}
            <div className="h-screen sticky top-0 flex items-center justify-center">
              <div ref={phoneRef} className="relative w-80 h-[600px] opacity-0">
                <IPhoneMockup
                    screenWidth={280}
                    screenType={"island"}
                    frameColor={"#0B1824"}
                >
                  <div className="w-full h-full flex flex-col">
                    {/* Header du phone */}
                    <div className="bg-[#25D366] px-4 py-3 flex items-center space-x-3">
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        {features[activeFeature]?.phoneContent.interface ===
                            "automation" && (
                                <MessageCircle className="w-5 h-5 text-white" />
                            )}
                        {features[activeFeature]?.phoneContent.interface ===
                            "analytics" && (
                                <BarChart3 className="w-5 h-5 text-white" />
                            )}
                        {features[activeFeature]?.phoneContent.interface ===
                            "crm" && <Bot className="w-5 h-5 text-white" />}
                      </div>
                      <div>
                        <div className="text-white font-semibold text-sm">
                          {features[activeFeature]?.phoneContent.title}
                        </div>
                        <div className="text-white/80 text-xs">En ligne</div>
                      </div>
                    </div>

                    {/* Messages dans le phone */}
                    <div className="p-4 flex-1 space-y-3 bg-gray-50 overflow-auto">
                      {features[activeFeature]?.phoneContent.messages.map(
                          (m, i) => (
                              <div
                                  key={i}
                                  className={`flex ${
                                      m.type === "sent" ? "justify-end" : "justify-start"
                                  }`}
                                  style={{
                                    animation: `slideIn 0.6s ease-out ${i * 0.15}s both`,
                                  }}
                              >
                                <div
                                    className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                                        m.type === "sent"
                                            ? "bg-[#2a5c8c] text-white"
                                            : m.type === "system"
                                                ? "bg-blue-100 text-gray-800 border border-blue-200"
                                                : "bg-white text-gray-800 shadow-sm"
                                    }`}
                                >
                                  {m.text}
                                </div>
                              </div>
                          )
                      )}
                    </div>
                  </div>
                </IPhoneMockup>
              </div>
            </div>
          </div>
        </div>

        {/* Animation slideIn pour les messages */}
        <style jsx>{`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </section>
  )
}
