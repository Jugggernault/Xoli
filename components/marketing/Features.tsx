"use client"

import { useState } from "react"
import { ArrowRight, MessageCircle, Zap, TrendingUp } from "lucide-react"
import ScrollPhoneAnimation from "./ScrollPhoneAnimation"

const features = [
    {
        id: 0,
        title: "Réponse Instantanée",
        description: "Répondez à vos clients en quelques secondes, 24/7, sans intervention humaine.",
        icon: Zap,
        alignment: "left",
        screenContent: (
            <div className="flex flex-col h-full justify-center items-center p-6 space-y-4">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center animate-bounce">
                    <Zap className="text-white w-8 h-8" />
                </div>
                <div className="bg-gray-100 p-4 rounded-lg w-full">
                    <p className="text-sm font-semibold text-gray-800">Client:</p>
                    <p className="text-sm text-gray-600">Quels sont vos horaires ?</p>
                </div>
                <div className="bg-blue-500 p-4 rounded-lg w-full text-white self-end">
                    <p className="text-sm font-semibold">Xoli Bot:</p>
                    <p className="text-sm">Nous sommes ouverts 24h/24 et 7j/7 pour vous servir !</p>
                </div>
            </div>
        ),
    },
    {
        id: 1,
        title: "Support Multilingue",
        description: "Communiquez avec vos clients dans leur langue maternelle automatiquement.",
        icon: MessageCircle,
        alignment: "left",
        screenContent: (
            <div className="flex flex-col h-full justify-center items-center p-6 space-y-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center animate-pulse">
                    <MessageCircle className="text-white w-8 h-8" />
                </div>
                <div className="bg-gray-100 p-4 rounded-lg w-full">
                    <p className="text-sm font-semibold text-gray-800">Client:</p>
                    <p className="text-sm text-gray-600">Hola, ¿tienen envíos a España?</p>
                </div>
                <div className="bg-green-500 p-4 rounded-lg w-full text-white self-end">
                    <p className="text-sm font-semibold">Xoli Bot:</p>
                    <p className="text-sm">¡Sí! Realizamos envíos a toda España en 24-48 horas.</p>
                </div>
            </div>
        ),
    },
    {
        id: 2,
        title: "Augmentation des Ventes",
        description: "Convertissez plus de prospects grâce à des recommandations personnalisées.",
        icon: TrendingUp,
        alignment: "right",
        screenContent: (
            <div className="flex flex-col h-full justify-center items-center p-6 space-y-4">
                <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center animate-spin-slow">
                    <TrendingUp className="text-white w-8 h-8" />
                </div>
                <div className="bg-gray-100 p-4 rounded-lg w-full">
                    <p className="text-sm font-semibold text-gray-800">Client:</p>
                    <p className="text-sm text-gray-600">Je cherche des chaussures de running.</p>
                </div>
                <div className="bg-purple-500 p-4 rounded-lg w-full text-white self-end">
                    <p className="text-sm font-semibold">Xoli Bot:</p>
                    <p className="text-sm">Voici nos modèles les plus populaires pour la course : [Lien Produit]</p>
                </div>
            </div>
        ),
    },
]

export default function Features() {
    const [activeFeature, setActiveFeature] = useState(0)

    return (
        <section id="features" className="container py-24 bg-muted/50">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Fonctionnalités Clés</h2>
                <p className="mx-auto mt-4 max-w-[700px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-gray-400">
                    Découvrez comment Xoli transforme votre relation client.
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 items-center">
                {/* Left Features */}
                <div className="space-y-8">
                    {features.filter(f => f.alignment === 'left').map((feature) => (
                        <div
                            key={feature.id}
                            className={`p-6 rounded-xl cursor-pointer transition-all duration-300 border hover:border-primary/50 ${activeFeature === feature.id ? 'bg-background shadow-lg border-primary ring-2 ring-primary/20' : 'bg-background/50 border-transparent'}`}
                            onMouseEnter={() => setActiveFeature(feature.id)}
                            onClick={() => setActiveFeature(feature.id)}
                        >
                            <div className="flex items-center gap-4 mb-2">
                                <div className={`p-2 rounded-lg ${activeFeature === feature.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold">{feature.title}</h3>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 pl-[3.5rem]">{feature.description}</p>
                        </div>
                    ))}
                </div>

                {/* Center Phone */}
                <div className="flex justify-center py-8 lg:py-0">
                    <div className="relative">
                        <ScrollPhoneAnimation />
                        {/* Dynamic arrows could go here, simplified for now */}
                    </div>
                </div>

                {/* Right Feature */}
                <div className="space-y-8">
                    {features.filter(f => f.alignment === 'right').map((feature) => (
                        <div
                            key={feature.id}
                            className={`p-6 rounded-xl cursor-pointer transition-all duration-300 border hover:border-primary/50 ${activeFeature === feature.id ? 'bg-background shadow-lg border-primary ring-2 ring-primary/20' : 'bg-background/50 border-transparent'}`}
                            onMouseEnter={() => setActiveFeature(feature.id)}
                            onClick={() => setActiveFeature(feature.id)}
                        >
                            <div className="flex items-center gap-4 mb-2">
                                <div className={`p-2 rounded-lg ${activeFeature === feature.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold">{feature.title}</h3>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 pl-[3.5rem]">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
