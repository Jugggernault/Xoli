"use client"

import React, { useRef, useEffect, useState } from "react"
import {  ArrowRight, CheckCircle, FileText, Smartphone, Bot } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const steps = [
	{
		id: 1,
		title: "Uploadez vos informations",
		description:
			"Envoyez les éléments de base dont votre assistant aura besoin : description de votre entreprise, offres, questions fréquentes ou documentation existante.",
		color: "from-primary to-primary-dark",
		bgColor: "from-primary/5 to-primary/10",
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
		color: "from-secondary to-primary",
		bgColor: "from-secondary/5 to-primary/10",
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
			"Votre assistant est prêt ! Il peut désormais répondre automatiquement à vos clients, leur proposer des boutons cliquables et déclencher des parcours personnalisés.",
		color: "from-primary-dark to-secondary",
		bgColor: "from-primary/10 to-secondary/5",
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

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						const index = Number(entry.target.getAttribute("data-step"))
						setVisibleSteps((prev) =>
							prev.includes(index) ? prev : [...prev, index]
						)
					}
				})
			},
			{ threshold: 0.3 }
		)

		sectionRef.current
			?.querySelectorAll(".step-item")
			.forEach((el) => observer.observe(el))
		return () => observer.disconnect()
	}, [])


	return (
		<section
			ref={sectionRef}
			className="px-4 md:px-8 lg:px-16 py-12 md:py-20 lg:py-32 bg-white relative"
		>
			{/* Header */}
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center mb-12 md:mb-20">
				<h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
					Comment ça{" "}
					<span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
						Marche ?
					</span>
				</h2>
				<p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto">
					Trois étapes simples pour transformer votre communication WhatsApp et
					automatiser votre service client.
				</p>
			</div>

			{/* Steps Layout */}
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
				{steps.map((step, idx) => {
					const isLeft = idx % 2 === 0
					return (
						<div
							key={step.id}
							className="relative lg:flex lg:items-center lg:justify-between mb-24 md:mb-48"
						>
							{/* Desktop Connector Path */}
							{idx < steps.length - 1 && (
								<svg
									className={`hidden lg:block absolute top-1/2 transform -translate-y-1/2 ${
										isLeft ? "left-1/2" : "right-1/2"
									}`}
									width="50%"
									height="4"
									viewBox="0 0 100 4"
								>
									<path
										d="M0,2 L100,2"
										stroke="#2a5c8c"
										strokeWidth="4"
										strokeLinecap="round"
										opacity="0.3"
									/>
								</svg>
							)}

							{/* Desktop Vertical Link between rows */}
							{idx < steps.length - 1 && (
								<svg
									className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 top-full"
									width="4"
									height="240"
									viewBox="0 0 4 240"
								>
									<path
										d="M2,0 L2,240"
										stroke="#2a5c8c"
										strokeWidth="4"
										strokeLinecap="round"
										opacity="0.3"
									/>
								</svg>
							)}

							{/* Step Card */}
							<div
								className={`${
									isLeft ? "lg:order-1 lg:w-5/12" : "lg:order-2 lg:w-5/12"
								} step-item w-full`}
								data-step={idx}
							>
								<div className="relative p-4 md:p-6 lg:p-8 rounded-2xl md:rounded-3xl border-2 transition-all duration-500 hover:scale-105 bg-white border-primary/20 shadow-lg hover:shadow-xl">
									<div className="absolute -top-3 -left-3 md:-top-4 md:-left-4 w-8 h-8 md:w-12 md:h-12 bg-white rounded-full border-4 border-primary/20 flex items-center justify-center shadow-lg">
										<span className="text-sm md:text-lg font-bold text-primary">
											{step.id}
										</span>
									</div>

									<h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 mb-3 md:mb-4 pr-8">
										{step.title}
									</h3>
									<p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 leading-relaxed">
										{step.description}
									</p>
									<div className="space-y-1.5 md:space-y-2">
										{step.features.map((feat, i) => (
											<div key={i} className="flex items-center gap-2 md:gap-3">
												<div className="w-2 h-2 rounded-full bg-primary"></div>
												<span className="text-xs md:text-sm text-gray-600">
													{feat}
												</span>
											</div>
										))}
									</div>
									<div className="absolute top-3 md:top-4 right-3 md:right-4 opacity-10 md:opacity-20 text-primary">
										{React.cloneElement(step.illustration, {
											className: "w-8 h-8 md:w-12 md:h-12 lg:w-16 lg:h-16"
										})}
									</div>
								</div>
							</div>

							{/* Spacer for opposite side - desktop only */}
							<div
								className={`hidden lg:block ${
									isLeft ? "lg:order-2 lg:w-5/12" : "lg:order-1 lg:w-5/12"
								}`}
							></div>
						</div>
					)
				})}

				{/* Final CTA with Arrow */}
				<div className="relative text-center mt-8 md:mt-12">
					<svg
						className="mx-auto mb-3 md:mb-4"
						width="40"
						height="40"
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
						<Button
							size="lg"
							className="bg-primary text-white px-6 md:px-8 py-3 md:py-4 text-base md:text-lg rounded-xl md:rounded-2xl w-full sm:w-auto"
						>
							Démarrer Maintenant
							<ArrowRight className="w-4 md:w-5 h-4 md:h-5 ml-2" />
						</Button>
					</Link>
				</div>
			</div>
		</section>
	)
}
