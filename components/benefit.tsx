"use client"

import { useRef, useEffect, useState } from "react"
import { TrendingUp, Clock, Users, Shield, Zap, BarChart3 } from "lucide-react"

const benefits = [
    {
        icon: <TrendingUp className="w-8 h-8" />,
        title: "Croissance des Ventes",
        description: "Augmentez vos conversions de 300% grâce à un suivi personnalisé 24/7",
        stat: "+300%",
        color: "from-green-500 to-emerald-600",
    },
    {
        icon: <Clock className="w-8 h-8" />,
        title: "Gain de Temps",
        description: "Automatisez 80% de vos interactions client et libérez votre équipe",
        stat: "80%",
        color: "from-blue-500 to-cyan-600",
    },
    {
        icon: <Users className="w-8 h-8" />,
        title: "Satisfaction Client",
        description: "Réponses instantanées qui améliorent l'expérience client",
        stat: "99.9%",
        color: "from-purple-500 to-violet-600",
    },
    {
        icon: <Shield className="w-8 h-8" />,
        title: "Sécurité Garantie",
        description: "Protection maximale avec chiffrement de bout en bout",
        stat: "100%",
        color: "from-orange-500 to-red-600",
    },
    {
        icon: <Zap className="w-8 h-8" />,
        title: "Déploiement Rapide",
        description: "Mise en place en moins de 2 minutes, sans compétences techniques",
        stat: "2min",
        color: "from-yellow-500 to-orange-600",
    },
    {
        icon: <BarChart3 className="w-8 h-8" />,
        title: "ROI Mesurable",
        description: "Tableaux de bord détaillés pour suivre vos performances",
        stat: "ROI+",
        color: "from-pink-500 to-rose-600",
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
            { threshold: 0.2 },
        )

        const items = sectionRef.current?.querySelectorAll(".benefit-item")
        items?.forEach((item) => observer.observe(item))

        return () => observer.disconnect()
    }, [])

    return (
        <section ref={sectionRef} className="px-8 md:px-12 lg:px-16 py-20 md:py-32 bg-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23000000' fillOpacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }}
                ></div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
                {/* Section Header */}
                <div className="text-center mb-20">
                    <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                        Pourquoi Choisir{" "}
                        <span className="bg-gradient-to-r mt-2 from-primary to-secondary bg-clip-text text-transparent">
                            XOLI ?
                        </span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Des résultats concrets qui transforment votre business et ravissent vos clients.
                    </p>
                </div>

                {/* Benefits Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                    {benefits.map((benefit, index) => (
                        <div
                            key={index}
                            data-index={index}
                            className={`benefit-item group relative p-8 rounded-3xl bg-white border border-gray-200 hover:border-transparent hover:shadow-2xl transition-all duration-500 ${
                                visibleItems.includes(index) ? "animate-in slide-in-from-bottom-4 duration-700" : "opacity-0"
                            }`}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            {/* Gradient Background on Hover */}
                            <div
                                className={`absolute inset-0 bg-gradient-to-br ${benefit.color} rounded-3xl opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                            ></div>

                            {/* Content */}
                            <div className="relative z-10">
                                {/* Icon */}
                                <div
                                    className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${benefit.color} text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                                >
                                    {benefit.icon}
                                </div>

                                {/* Stat */}
                                <div
                                    className={`text-4xl font-bold bg-gradient-to-r ${benefit.color} bg-clip-text text-transparent mb-4 group-hover:scale-105 transition-transform duration-300`}
                                >
                                    {benefit.stat}
                                </div>

                                {/* Title */}
                                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-gray-800 transition-colors">
                                    {benefit.title}
                                </h3>

                                {/* Description */}
                                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors">
                                    {benefit.description}
                                </p>
                            </div>

                            {/* Hover Effect Border */}
                            <div
                                className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}
                            ></div>
                            <div className="absolute inset-[2px] rounded-3xl bg-white group-hover:bg-white/95 transition-colors duration-500 -z-10"></div>
                        </div>
                    ))}
                </div>

                {/* Bottom CTA 
                <div className="text-center mt-20">
                    <div className="inline-flex items-center gap-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl px-8 py-6 border border-primary/20">
                        <div className="text-2xl">🚀</div>
                        <div>
                            <div className="font-bold text-gray-900 text-lg">Prêt à transformer votre business ?</div>
                            <div className="text-gray-600">Rejoignez plus de 10,000 entreprises qui nous font confiance</div>
                        </div>
                    </div>
                </div>
                */}
            </div>
        </section>
    )
}
