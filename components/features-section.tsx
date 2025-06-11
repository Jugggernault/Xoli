"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Check, ArrowRight } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link";

const IPhoneMockup = dynamic(
    () => import("react-device-mockup").then((mod) => mod.IPhoneMockup),
    { ssr: false }
)
const features = [
  {
    id: 1,
    title: "Réponses Automatiques en Temps Réel",
    subtitle: "Réactivité basée sur la connaissance de votre entreprise",
    description:
        "Notre solution analyse instantanément votre base de connaissances (produits, services, FAQ) et génère des réponses pertinentes à vos clients, 24h/24. Fini les temps d’attente : chaque question reçoit une réponse précise, alignée sur votre expertise métier.",
    points: [
      "Accès immédiat à votre knowledge base sans intervention humaine",
      "Réponses contextualisées selon l’historique et les données client",
      "Adaptation continue grâce à l’apprentissage des interactions",
    ],
    phoneContent: {
      title: "Réponses Automatiques",
      interface: "realTimeResponses",
      messages: [
        { type: "received", text: "Bonjour, quels sont vos horaires d'ouverture ?" },
        { type: "sent", text: "Nous sommes ouverts de 8h à 20h, du lundi au samedi. Besoin d’autre chose ?" },
        { type: "received", text: "Oui, où se situe votre boutique ?" },
        { type: "sent", text: "Notre magasin principal se trouve à Cotonou, Avenue du Commerce 123." },
      ],
    },
  },
  {
    id: 2,
    title: "Guidage Personnalisé par Flux",
    subtitle: "Conduisez vos clients pas à pas selon leurs besoins",
    description:
        "Créez des parcours adaptés à chaque utilisateur pour le guider vers l’achat, la réservation ou l’assistance. Grâce à un éditeur intuitif, vous construisez des étapes claires pour chaque scénario, garantissant une expérience fluide et engageante.",
    points: [
      "Éditeur drag-and-drop pour concevoir des scénarios sur mesure",
      "Branchements conditionnels basés sur les réponses et le profil client",
      "Possibilité d’ajouter des boutons et menus pour accélérer les choix",
    ],
    phoneContent: {
      title: "Flux Personnalisé",
      interface: "customFlows",
      messages: [
        { type: "received", text: "Je souhaite réserver un taxi." },
        { type: "sent", text: "Très bien. Pour quelle date et heure ?" },
        { type: "received", text: "Demain à 15h." },
        { type: "sent", text: "Parfait. Où souhaitez-vous être pris en charge ?" },
        { type: "received", text: "Aéroport de Cotonou." },
        { type: "sent", text: "C’est noté. Votre course est confirmée pour demain, 15h. Merci !" },
      ],
    },
  },
  {
    id: 3,
    title: "Sécurité & Confiance",
    subtitle: "Protection des données et conformité réglementaire",
    description:
        "Nous garantissons la confidentialité des échanges clients et la protection des informations sensibles. Notre plateforme respecte les standards les plus stricts de sécurité et de conformité, pour que vos données restent entre de bonnes mains.",
    points: [
      "Chiffrement de bout en bout des messages et des bases de données",
      "Conformité aux normes RGPD et réglementations locales",
      "Contrôles d'accès granulaires pour protéger l’information",
    ],
    phoneContent: {
      title: "Sécurité",
      interface: "securityOverview",
      messages: [
        { type: "system", text: "🔒 Connexion sécurisée établie." },
        { type: "system", text: "✔️ Vos données sont protégées." },
        { type: "system", text: "🛡️ Conformité aux normes en vigueur." },
      ],
    },
  },
];


export function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement[]>([])
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const isMobileRef = useRef<boolean>(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const gsap = require("gsap").default
    const { ScrollTrigger } = require("gsap/ScrollTrigger")
    gsap.registerPlugin(ScrollTrigger)

    // Check if we're on mobile
    isMobileRef.current = window.innerWidth < 768

    const section = sectionRef.current!
    const phone = phoneRef.current!

    // Handle window resize to update mobile state
    const handleResize = () => {
      const wasMobile = isMobileRef.current
      isMobileRef.current = window.innerWidth < 768

      // If mobile status changed, need to refresh animations
      if (wasMobile !== isMobileRef.current) {
        ScrollTrigger.getAll().forEach((t: any) => t.kill())
        if (tlRef.current) {
          tlRef.current.kill()
          tlRef.current = null
        }
        initAnimations()
      }
    }

    window.addEventListener('resize', handleResize)

    const initAnimations = () => {
      // On mobile, we'll use a simpler animation approach without scroll pinning
      if (isMobileRef.current) {
        features.forEach((_, i) => {
          const el = featuresRef.current[i]
          if (!el) return

          // Simple scroll animation for each feature element
          gsap.fromTo(
            el,
            { y: 50, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              scrollTrigger: {
                trigger: el,
                start: "top bottom-=100",
                end: "bottom bottom",
                toggleActions: "play none none none"
              }
            }
          )
        })

        // No phone animation needed on mobile as it's hidden
        return
      }

      // Desktop animations with pin and scroll trigger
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
          onUpdate: (self: any) => {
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
      if (phone && tlRef.current) {
        tlRef.current.fromTo(
          phone,
          { opacity: 0, y: 80 },
          { opacity: 1, y: 0, duration: 1, ease: "power2.out" },
          0
        )
      }
    }

    initAnimations()

    return () => {
      window.removeEventListener('resize', handleResize)
      if (tlRef.current) {
        tlRef.current.kill()
      }
      ScrollTrigger.getAll().forEach((t: any) => t.kill())
    }
  }, [])

  return (
      <section ref={sectionRef} className="relative bg-white">
        <div id={"features"} className="h-auto md:h-screen flex items-center container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
            {/* ← Contenu des features (stack) → */}
            <div className="relative h-auto md:h-screen w-full py-16 md:py-0">
              {features.map((feature, idx) => (
                  <div
                      key={feature.id}
                      ref={(el) => {
                        if (el) featuresRef.current[idx] = el;
                      }}
                      className="md:absolute md:inset-0 flex items-center justify-center px-4 lg:px-0 transition-none mb-20 md:mb-0"
                      style={{
                        // par défaut, on cache tout sur desktop : GSAP gérera opacité et y
                        opacity: typeof window !== 'undefined' && window.innerWidth >= 768 ? 0 : 1,
                        pointerEvents: idx === activeFeature ? "auto" : "none",
                        zIndex: idx === activeFeature ? 10 : 1,
                      }}
                  >
                    <div className="max-w-md space-y-6">
                      <div className="space-y-4">
                        <h2 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
                          {feature.title}
                        </h2>
                        <h3 className="text-xl text-[#2a5c8c] font-semibold">
                          {feature.subtitle}
                        </h3>
                        <p className="text-lg text-gray-600">{feature.description}</p>
                      </div>
                      <Button className="bg-[#2a5c8c] md:flex hidden hover:bg-[#2a5c8c]/90 text-white px-8 py-3 text-lg w-full md:w-auto">
                        Essayer Gratuitement
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </div>
              ))}
              <Button className="bg-[#2a5c8c] md:hidden hover:bg-[#2a5c8c]/90 text-white px-8 py-3 text-lg w-full md:w-auto">
                Essayer Gratuitement
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* ← Mockup téléphone sticky - Hidden on mobile → */}
            <div className="hidden md:flex h-screen sticky top-0 items-center justify-center">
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
