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
			className="px-4 md:px-8 lg:px-16 py-12 md:py-20 lg:py-32 bg-gradient-to-br from-gray-50 via-white to-blue-50 relative overflow-hidden"
		>
			{/* Background Elements */}
			<div className="absolute inset-0">
				<div className="absolute top-10 md:top-20 left-10 md:left-20 w-48 md:w-96 h-48 md:h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl"></div>
				<div className="absolute bottom-10 md:bottom-20 right-10 md:right-20 w-40 md:w-80 h-40 md:h-80 bg-gradient-to-l from-purple-400/5 to-blue-400/5 rounded-full blur-3xl"></div>
			</div>

			<div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
				{/* Section Header */}
				<div className="text-center mb-8 md:mb-16">
					<h2 className="text-2xl md:text-4xl lg:text-6xl font-bold text-primary mb-2 md:mb-4 leading-tight">
						Automatisation. CRM. IA.
					</h2>
					<p className="text-base md:text-xl text-secondary max-w-2xl mx-auto">
						Des solutions adaptées à chaque étape de votre croissance.
					</p>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 max-w-4xl mx-auto">
					{/* Starter Plan */}
					<div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 flex flex-col justify-between border border-primary/10">
						<div>
							<h3 className="text-xl md:text-2xl font-bold text-primary mb-2">Starter</h3>
							<p className="text-secondary mb-4 md:mb-8 text-sm md:text-base">Pour débuter avec l'automatisation WhatsApp et le CRM IA.</p>
							<div className="bg-primary/5 rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 flex flex-col items-center">
								<div className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary mb-1 md:mb-2">35 000 XOF</div>
								<div className="text-secondary mb-3 md:mb-6 text-sm md:text-base">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-lg bg-primary text-white text-sm md:text-base lg:text-lg font-semibold py-2 md:py-3 px-4 md:px-6 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
									</Button>
								</Link>
								<div className="text-secondary text-xs md:text-sm mt-2 md:mt-4 text-center">WhatsApp IA, CRM basique, support email.</div>
							</div>
						</div>
					</div>

					{/* Growth Plan */}
					<div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 flex flex-col justify-between border border-primary/10">
						<div>
							<h3 className="text-xl md:text-2xl font-bold text-primary mb-2">Growth</h3>
							<p className="text-secondary mb-4 md:mb-8 text-sm md:text-base">Pour les entreprises en croissance qui veulent des fonctionnalités avancées.</p>
							<div className="bg-primary/5 rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 flex flex-col items-center">
								<div className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary mb-1 md:mb-2">60 000 XOF</div>
								<div className="text-secondary mb-3 md:mb-6 text-sm md:text-base">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-lg bg-primary text-white text-sm md:text-base lg:text-lg font-semibold py-2 md:py-3 px-4 md:px-6 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
									</Button>
								</Link>
								<div className="text-secondary text-xs md:text-sm mt-2 md:mt-4 text-center">Toutes les fonctionnalités Starter + analytics, flows intégrés, support prioritaire.</div>
							</div>
						</div>
					</div>
				</div>

				{/* Feature Comparison Table */}
				<div className="mt-8 md:mt-16 max-w-4xl mx-auto">
					<h3 className="text-xl md:text-2xl font-bold text-primary mb-4 md:mb-6 text-center">Comparatif des fonctionnalités</h3>

					{/* Mobile-First Table - Hidden on Desktop */}
					<div className="block md:hidden space-y-4">
						{/* Starter Plan Mobile */}
						<div className="bg-white rounded-xl p-4 border border-primary/10 shadow-sm">
							<div className="text-center mb-4 pb-4 border-b border-gray-100">
								<div className="text-lg font-bold text-primary">Starter</div>
								<div className="text-2xl font-bold text-primary">35 000 XOF</div>
								<div className="text-sm text-secondary mb-3">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-lg bg-primary text-white text-sm font-semibold py-2 px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-4 h-4" />
									</Button>
								</Link>
							</div>
							<div className="space-y-3 text-sm">
								<div className="flex items-center justify-between">
									<span>Réponses automatiques (IA contextuelle)</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Reconnaissance des intentions</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Moteur IA avec mémoire contextuelle</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Import base documentaire (PDF)</span>
									<span className="text-secondary">3 documents</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Flows interactifs avec boutons</span>
									<span className="text-gray-400">—</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Statistiques d'usage</span>
									<span className="text-secondary">Limité</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Historique des conversations</span>
									<span className="text-secondary">7 jours</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Tableau de bord</span>
									<span className="text-secondary">Basique</span>
								</div>
							</div>
						</div>

						{/* Growth Plan Mobile */}
						<div className="bg-white rounded-xl p-4 border border-primary/10 shadow-sm">
							<div className="text-center mb-4 pb-4 border-b border-gray-100">
								<div className="text-lg font-bold text-primary">Growth</div>
								<div className="text-2xl font-bold text-primary">60 000 XOF</div>
								<div className="text-sm text-secondary mb-3">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-lg bg-primary text-white text-sm font-semibold py-2 px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-4 h-4" />
									</Button>
								</Link>
							</div>
							<div className="space-y-3 text-sm">
								<div className="flex items-center justify-between">
									<span>Réponses automatiques (IA contextuelle)</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Reconnaissance des intentions</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Moteur IA avec mémoire contextuelle</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Import base documentaire (PDF)</span>
									<span className="text-secondary">Illimité</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Flows interactifs avec boutons</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Statistiques d'usage</span>
									<span className="text-secondary">Avancé</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Synchronisation catalogue WhatsApp</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Historique des conversations</span>
									<span className="text-secondary">30 jours</span>
								</div>
								<div className="flex items-center justify-between">
									<span>Support prioritaire WhatsApp</span>
									<Check className="text-primary w-4 h-4" />
								</div>
								<div className="flex items-center justify-between">
									<span>Tableau de bord</span>
									<span className="text-secondary">Complet</span>
								</div>
							</div>
						</div>
					</div>

					{/* Desktop Table - Hidden on Mobile */}
					<div className="hidden md:block overflow-x-auto">
						<table className="w-full border-collapse text-left">
							<thead>
								<tr className="bg-gray-100">
									<th className="px-4 lg:px-6 py-3 text-sm font-semibold text-gray-700 w-1/3">Fonctionnalité</th>
									<th className="px-4 lg:px-6 py-3 text-center text-sm font-semibold text-gray-700 w-1/3">
										<div className="flex flex-col items-center gap-1">
											<span className="text-base font-bold text-primary">Starter</span>
											<span className="text-lg lg:text-xl font-bold text-primary">35 000 XOF</span>
											<span className="text-xs text-secondary mb-2">/mois</span>
											<Link href="/signup" className="w-full">
												<Button className="w-full rounded-lg bg-primary text-white text-xs font-semibold py-2 px-3 lg:px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
													Réserver une démo <ArrowRight className="w-3 lg:w-4 h-3 lg:h-4" />
												</Button>
											</Link>
										</div>
									</th>
									<th className="px-4 lg:px-6 py-3 text-center text-sm font-semibold text-gray-700 w-1/3">
										<div className="flex flex-col items-center gap-1">
											<span className="text-base font-bold text-primary">Growth</span>
											<span className="text-lg lg:text-xl font-bold text-primary">60 000 XOF</span>
											<span className="text-xs text-secondary mb-2">/mois</span>
											<Link href="/signup" className="w-full">
												<Button className="w-full rounded-lg bg-primary text-white text-xs font-semibold py-2 px-3 lg:px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
													Réserver une démo <ArrowRight className="w-3 lg:w-4 h-3 lg:h-4" />
												</Button>
											</Link>
										</div>
									</th>
								</tr>
							</thead>
							<tbody>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Réponses automatiques (IA contextuelle)</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Reconnaissance des intentions (multi-intents)</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Moteur IA avec mémoire contextuelle (LLM)</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Import de base documentaire (PDF) pour RAG</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">3 documents</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">Illimité</td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Flows interactifs avec boutons WhatsApp</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Statistiques d'usage (KPI & répartition)</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">Limité</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">Avancé</td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Synchronisation avec catalogue WhatsApp</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Historique des conversations complet</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">7 jours</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">30 jours</td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Support prioritaire WhatsApp</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-4 lg:px-6 py-4 text-center"> <Check className="mx-auto text-primary w-4 lg:w-5 h-4 lg:h-5" /> </td>
								</tr>
								<tr className="hover:bg-gray-50">
									<td className="px-4 lg:px-6 py-4 text-sm text-gray-800">Tableau de bord personnalisable</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">Basique</td>
									<td className="px-4 lg:px-6 py-4 text-center text-gray-800 text-sm">Complet</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>

				{/* Enterprise Plan - Full Width Card */}
				<div className="bg-primary-dark rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 flex flex-col justify-between mt-6 md:mt-10 max-w-4xl mx-auto">
					<div>
						<h3 className="text-xl md:text-2xl font-bold text-white mb-2">Enterprise</h3>
						<p className="text-blue-100 mb-4 md:mb-8 text-sm md:text-base">Pour les grandes entreprises avec des besoins avancés, intégrations personnalisées et accompagnement dédié.</p>
						<div className="bg-primary/30 rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 mb-4 md:mb-6 flex flex-col items-center">
							<div className="text-2xl md:text-3xl font-bold text-white mb-2">Parlons en</div>
							<div className="text-blue-100 mb-4 md:mb-6 text-sm md:text-base text-center">Solutions sur mesure, accompagnement personnalisé</div>
							<Link href="/contact" className="w-full">
								<Button className="w-full rounded-full bg-cyan-400 text-primary-dark text-sm md:text-base lg:text-lg font-semibold py-2 md:py-3 px-4 md:px-6 flex items-center justify-center gap-2 hover:bg-cyan-300 transition">
									Réservez une demo <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
								</Button>
							</Link>
							<div className="text-blue-100 text-xs md:text-sm mt-2 md:mt-4 text-center">Plateforme avancée, gestion de compte dédiée.</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
