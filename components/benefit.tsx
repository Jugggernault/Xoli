"use client"

import { useRef, useEffect, useState } from "react"
import { TrendingUp, Clock, Users, Shield, Zap, BarChart3 } from "lucide-react"
import Image from "next/image"

const benefits = [
    {
        icon: <TrendingUp className="w-6 h-6" />,
        title: "Croissance des Ventes",
        description: "Augmentez vos conversions de 300% grâce à un suivi personnalisé 24/7",
        stat: "+300%",
        color: "from-primary to-primary-dark",
        size: "large",
        image: "/growth_sales.png"
    },
    {
        icon: <Clock className="w-6 h-6" />,
        title: "Gain de Temps",
        description: "Automatisez 80% de vos interactions client et libérez votre équipe",
        stat: "80%",
        color: "from-secondary to-primary",
        size: "medium",
        image: "/placeholder.svg"
    },
    {
        icon: <Users className="w-6 h-6" />,
        title: "Satisfaction Client",
        description: "Réponses instantanées qui améliorent l'expérience client",
        stat: "99.9%",
        color: "from-primary to-secondary",
        size: "small",
        image: "/placeholder.svg"
    },
    {
        icon: <Shield className="w-6 h-6" />,
        title: "Sécurité Garantie",
        description: "Protection maximale avec chiffrement de bout en bout",
        stat: "100%",
        color: "from-primary-dark to-primary",
        size: "medium",
        image: "/placeholder.svg"
    },
    {
        icon: <Zap className="w-6 h-6" />,
        title: "Déploiement Rapide",
        description: "Mise en place en moins de 2 minutes, sans compétences techniques",
        stat: "2min",
        color: "from-secondary to-primary-dark",
        size: "small",
        image: "/placeholder.svg"
    },
    {
        icon: <BarChart3 className="w-6 h-6" />,
        title: "ROI Mesurable",
        description: "Tableaux de bord détaillés pour suivre vos performances",
        stat: "ROI+",
        color: "from-primary to-secondary",
        size: "large",
        image: "/placeholder.svg"
    },
]

export function BenefitsSection() {
    const sectionRef = useRef<HTMLDivElement>(null)
    const [visibleItems, setVisibleItems] = useState<number[]>([])

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const index = Number.parseInt(entry.target.getAttribute("data-index") || "0")
                        setVisibleItems((prev) => [...prev, index])
                    }
                })
            },
            { threshold: 0.1 },
        )

        const items = sectionRef.current?.querySelectorAll(".benefit-item")
        items?.forEach((item) => observer.observe(item))

        return () => observer.disconnect()
    }, [])

    const getSizeClasses = (size: string) => {
        switch (size) {
            case "large":
                return "md:col-span-2 md:row-span-2"
            case "medium":
                return "md:col-span-1 md:row-span-2"
            case "small":
                return "md:col-span-1 md:row-span-1"
            default:
                return "md:col-span-1 md:row-span-1"
        }
    }

    return (
        <section ref={sectionRef} className="px-4 sm:px-6 lg:px-8 py-16 md:py-24 bg-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-xl"></div>
                <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full blur-xl"></div>
                <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full blur-xl"></div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative max-w-7xl">
                {/* Section Header */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                        Pourquoi Choisir{" "}
                        <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            XOLI ?
                        </span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                        Des résultats concrets qui transforment votre business et ravissent vos clients.
                    </p>
                </div>

                {/* Dense Benefits Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-fr">
                    {benefits.map((benefit, index) => (
                        <div
                            key={index}
                            data-index={index}
                            className={`benefit-item group relative p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-primary/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${
                                getSizeClasses(benefit.size)
                            } ${
                                visibleItems.includes(index) ? "animate-in slide-in-from-bottom-4 duration-700" : "opacity-0"
                            }`}
                            style={{ animationDelay: `${index * 150}ms` }}
                        >
                            {/* Gradient Background */}
                            <div
                                className={`absolute inset-0 bg-gradient-to-br ${benefit.color} rounded-xl opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                            ></div>

                            {/* Content */}
                            <div className="relative z-10 h-full flex flex-col">
                                {/* Title */}
                                <h3 className="text-base md:text-lg font-bold text-gray-900 mb-2">
                                    {benefit.title}
                                </h3>

                                {/* Description */}
                                <p className="text-sm text-gray-600 leading-relaxed mb-3">
                                    {benefit.description}
                                </p>

                                {/* Image - only show for larger cards and hidden on mobile */}
                                {benefit.image && (benefit.size === "large" || benefit.size === "medium") && (
                                    <div className="relative w-full flex-grow rounded-lg overflow-hidden hidden md:block">
                                        <Image
                                            src={benefit.image}
                                            alt={benefit.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom CTA */}
                <div className="text-center mt-16">
                    <div className="inline-flex items-center gap-4 bg-white/60 backdrop-blur-sm rounded-2xl px-8 py-6 border border-white/50 hover:bg-white/80 transition-colors duration-300">
                        <div className=" hidden md:block  text-2xl">🚀</div>
                        <div className="text-center md:text-left">
                            <div className="font-bold text-gray-900 text-lg">Prêt à transformer votre business ?</div>
                            <div className="text-gray-600">Rejoignez plus de 10,000 entreprises qui nous font confiance</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}