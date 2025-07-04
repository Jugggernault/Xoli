import { Button } from "@/components/ui/button"
import { Check, ArrowRight, Star, Zap } from "lucide-react"
import Link from "next/link"

const plans = [
	{
		name: "Starter",
		price: "50 000",
		currency: "FCFA",
		period: "/mois",
		description: "Parfait pour débuter avec l'automatisation WhatsApp",
		features: [
			"Assistant WhatsApp IA 24h/24",
			"Réponses personnalisées automatiques",
			"Présentation produits/services intégrée",
			"Géolocalisation pour livraisons",
			"Tableau de bord basique",
			"Support par email",
		],
		buttonText: "Commencer",
		popular: false,
		color: "from-blue-500 to-primary",
		bgGradient: "from-blue-50 to-primary/5",
	},
	{
		name: "Professional",
		price: "150 000",
		currency: "FCFA",
		period: "/mois",
		description: "Solution complète pour entreprises en croissance",
		features: [
			"Toutes les fonctionnalités Starter",
			"Boutons et menus interactifs avancés",
			"Flux conversationnels intelligents",
			"Éditeur drag-and-drop visuel",
			"Analytics et rapports détaillés",
			"Intégrations CRM natives",
			"Support prioritaire 24/7",
			"Formation personnalisée",
		],
		buttonText: "Commencer",
		popular: true,
		color: "from-secondary to-green-500",
		bgGradient: "from-green-50 to-secondary/5",
	},
]

export function PricingSection() {
	return (
		<section
			id="pricing"
			className="px-8 md:px-12 lg:px-16 py-20 md:py-32 bg-gradient-to-br from-gray-50 via-white to-blue-50 relative overflow-hidden"
		>
			{/* Background Elements */}
			<div className="absolute inset-0">
				<div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl"></div>
				<div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-l from-purple-400/5 to-blue-400/5 rounded-full blur-3xl"></div>
			</div>

			<div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
				{/* Section Header */}
				<div className="text-center mb-20">
					{/*<div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full px-6 py-3 border border-primary/20 mb-6">
						<Star className="w-4 h-4 text-primary animate-pulse" />
						<span className="text-sm font-semibold text-gray-700">Tarification Transparente</span>
					</div>*/}

					<h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
						Choisissez Votre{" "}
						<span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent inline">
							Plan Parfait
						</span>
					</h2>

					<p className="text-xl text-gray-600 max-w-3xl mx-auto">
						Des solutions adaptées à chaque étape de votre croissance, avec un essai gratuit de 14 jours.
					</p>
				</div>

				{/* Pricing Cards */}
				<div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
					{plans.map((plan, index) => (
						<div
							key={index}
							className={`relative rounded-2xl p-6 transition-all duration-500 hover:scale-105 group ${
								plan.popular
									? "bg-gradient-to-br from-primary to-secondary text-white shadow-2xl ring-4 ring-primary/20"
									: "bg-white text-gray-900 shadow-xl border border-gray-200 hover:border-primary/30"
							}`}
						>
							{/* Popular Badge */}
							{plan.popular && (
								<div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
									<div className="bg-white text-primary px-4 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
										<Zap className="w-3 h-3" />
										Plus Populaire
									</div>
								</div>
							)}

							{/* Plan Header */}
							<div className="mb-6">
								<h3 className={`text-xl font-bold mb-2 ${plan.popular ? "text-white" : "text-gray-900"}`}>
									{plan.name}
								</h3>
								<p className={`mb-4 text-sm leading-relaxed ${plan.popular ? "text-blue-100" : "text-gray-600"}`}>
									{plan.description}
								</p>

								<div className="flex items-baseline mb-2">
								<span className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-gray-900"}`}>
									{plan.price}
								</span>
													<span className={`ml-2 text-base ${plan.popular ? "text-blue-100" : "text-gray-600"}`}>
									{plan.currency} {plan.period}
								</span>
								</div>
							</div>

							{/* CTA Button */}
							<Link href="/signup" className="block mb-6">
								<Button
									className={`w-full py-3 text-base font-semibold rounded-xl transition-all duration-300 group-hover:scale-105 ${
										plan.popular
											? "bg-white text-primary hover:bg-blue-50 shadow-lg hover:shadow-xl"
											: `bg-gradient-to-r ${plan.color} text-white hover:shadow-xl`
									}`}
									size="lg"
								>
								<span className="flex items-center justify-center gap-2">
									{plan.buttonText}
									<ArrowRight className="w-4 h-4" />
								</span>
								</Button>
							</Link>

							{/* Features List */}
							<ul className="space-y-3">
								{plan.features.map((feature, featureIndex) => (
									<li key={featureIndex} className="flex items-start space-x-2">
										<div
											className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
												plan.popular ? "bg-white/20" : `bg-gradient-to-r ${plan.color}`
											}`}
										>
											<Check className={`w-2.5 h-2.5 ${plan.popular ? "text-white" : "text-white"}`} />
										</div>
										<span className={`text-sm leading-relaxed ${plan.popular ? "text-blue-50" : "text-gray-700"}`}>
											{feature}
										</span>
									</li>
								))}
							</ul>

							{/* Background Gradient */}
							{!plan.popular && (
								<div
									className={`absolute inset-0 bg-gradient-to-br ${plan.bgGradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}
								></div>
							)}
						</div>
					))}
				</div>

				{/* Enterprise Section */}
				<div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-4 mb-6 md:p-6 text-center max-w-4xl mx-auto">
					<div className="mb-6">
						<h3 className="text-3xl font-bold text-white mb-4">Solution Enterprise</h3>
						<p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto">
							Pour les grandes entreprises avec des besoins spécifiques : intégrations avancées, volumes importants,
							accompagnement dédié et SLA personnalisé.
						</p>
					</div>

					<div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
						<div className="text-white/80 text-lg">Tarification sur mesure</div>
						<div className="flex items-center gap-2 text-gray-400">
							<div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
							<span>Démo personnalisée incluse</span>
						</div>
					</div>

					<Link href="/contact">
						<Button
							className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-2xl shadow-lg transition-all duration-300 hover:scale-105"
							size="lg"
						>
						<span className="flex items-center gap-2">
							Contactez-nous
							<ArrowRight className="w-5 h-5" />
						</span>
						</Button>
					</Link>
				</div>

				{/* Bottom Note */}
				<div className="text-center">
					<p className="text-gray-600 mb-4 text-lg">
						Tous les plans incluent un essai gratuit de 14 jours. Aucune carte de crédit requise.
					</p>
					<p className="text-sm text-gray-500">
						Des questions sur nos tarifs ?{" "}
						<Link href="/contact" className="text-primary hover:underline font-medium">
							Notre équipe est là pour vous aider
						</Link>
					</p>
				</div>
			</div>
		</section>
	)
}
