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
				<div className="text-center mb-16">
					<h2 className="text-4xl md:text-6xl font-bold text-primary mb-4 leading-tight">
						Automatisation. CRM. IA.
					</h2>
					<p className="text-xl text-secondary max-w-2xl mx-auto">
						Des solutions adaptées à chaque étape de votre croissance.
					</p>
				</div>

				<div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
					{/* Starter Plan */}
					<div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col justify-between border border-primary/10">
						<div>
							<h3 className="text-2xl font-bold text-primary mb-2">Starter</h3>
							<p className="text-secondary mb-8">Pour débuter avec l'automatisation WhatsApp et le CRM IA.</p>
							<div className="bg-primary/5 rounded-xl p-8 mb-6 flex flex-col items-center">
								<div className="text-4xl font-bold text-primary mb-2">35 000 XOF</div>
								<div className="text-secondary mb-6">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-full bg-primary text-white text-lg font-semibold py-3 px-6 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-5 h-5" />
									</Button>
								</Link>
								<div className="text-secondary text-sm mt-4">WhatsApp IA, CRM basique, support email.</div>
							</div>
						</div>
					</div>

					{/* Growth Plan */}
					<div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col justify-between border border-primary/10">
						<div>
							<h3 className="text-2xl font-bold text-primary mb-2">Growth</h3>
							<p className="text-secondary mb-8">Pour les entreprises en croissance qui veulent des fonctionnalités avancées.</p>
							<div className="bg-primary/5 rounded-xl p-8 mb-6 flex flex-col items-center">
								<div className="text-4xl font-bold text-primary mb-2">60 000 XOF</div>
								<div className="text-secondary mb-6">/mois</div>
								<Link href="/signup" className="w-full">
									<Button className="w-full rounded-full bg-primary text-white text-lg font-semibold py-3 px-6 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
										Réserver une démo <ArrowRight className="w-5 h-5" />
									</Button>
								</Link>
								<div className="text-secondary text-sm mt-4">Toutes les fonctionnalités Starter + analytics, intégrations, support prioritaire.</div>
							</div>
						</div>
					</div>
				</div>

				{/* Feature Comparison Table */}
				<div className="mt-16 max-w-4xl mx-auto">
					<h3 className="text-2xl font-bold text-primary mb-6 text-center">Comparatif des fonctionnalités</h3>
					<div className="overflow-x-auto">
						<table className="w-full border-collapse text-left">
							<thead>
								<tr className="bg-gray-100">
									<th className="px-6 py-3 text-sm font-semibold text-gray-700 w-1/3">Fonctionnalité</th>
									<th className="px-6 py-3 text-center text-sm font-semibold text-gray-700 w-1/3">
										<div className="flex flex-col items-center gap-1">
											<span className="text-base font-bold text-primary">Starter</span>
											<span className="text-xl font-bold text-primary">35 000 XOF</span>
											<span className="text-xs text-secondary mb-2">/mois</span>
											<Link href="/signup" className="w-full">
												<Button className="w-full rounded-full bg-primary text-white text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
													Réserver une démo <ArrowRight className="w-4 h-4" />
												</Button>
											</Link>
										</div>
									</th>
									<th className="px-6 py-3 text-center text-sm font-semibold text-gray-700 w-1/3">
										<div className="flex flex-col items-center gap-1">
											<span className="text-base font-bold text-primary">Growth</span>
											<span className="text-xl font-bold text-primary">60 000 XOF</span>
											<span className="text-xs text-secondary mb-2">/mois</span>
											<Link href="/signup" className="w-full">
												<Button className="w-full rounded-full bg-primary text-white text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition">
													Réserver une démo <ArrowRight className="w-4 h-4" />
												</Button>
											</Link>
										</div>
									</th>
								</tr>
							</thead>
							<tbody>
								{/* Réponses automatiques (IA contextuelle) */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Réponses automatiques (IA contextuelle)</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Reconnaissance des intentions (multi-intents) */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Reconnaissance des intentions (multi-intents)</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Moteur IA avec mémoire contextuelle (LLM) */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Moteur IA avec mémoire contextuelle (LLM)</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Import de base documentaire (PDF) pour RAG */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Import de base documentaire (PDF) pour RAG</td>
									<td className="px-6 py-4 text-center text-gray-800">3 documents</td>
									<td className="px-6 py-4 text-center text-gray-800">Illimité</td>
								</tr>
								{/* Flows interactifs avec boutons WhatsApp */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Flows interactifs avec boutons WhatsApp</td>
									<td className="px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Statistiques d’usage (KPI & répartition) */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Statistiques d’usage (KPI & répartition)</td>
									<td className="px-6 py-4 text-center text-gray-800">Limité</td>
									<td className="px-6 py-4 text-center text-gray-800">Avancé</td>
								</tr>
								{/* Synchronisation avec catalogue WhatsApp */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Synchronisation avec catalogue WhatsApp</td>
									<td className="px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Historique des conversations complet */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Historique des conversations complet</td>
									<td className="px-6 py-4 text-center text-gray-800">7 jours</td>
									<td className="px-6 py-4 text-center text-gray-800">30 jours</td>
								</tr>
								{/* Support prioritaire WhatsApp */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Support prioritaire WhatsApp</td>
									<td className="px-6 py-4 text-center text-gray-400">—</td>
									<td className="px-6 py-4 text-center"> <Check className="mx-auto text-primary w-5 h-5" /> </td>
								</tr>
								{/* Tableau de bord personnalisable */}
								<tr className="hover:bg-gray-50">
									<td className="px-6 py-4 text-sm text-gray-800">Tableau de bord personnalisable</td>
									<td className="px-6 py-4 text-center text-gray-800">Basique</td>
									<td className="px-6 py-4 text-center text-gray-800">Complet</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>

				{/* Enterprise Plan - Full Width Card */}
				<div className="bg-primary-dark rounded-2xl shadow-lg p-8 flex flex-col justify-between mt-10 max-w-4xl mx-auto">
					<div>
						<h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
						<p className="text-blue-100 mb-8">Pour les grandes entreprises avec des besoins avancés, intégrations personnalisées et accompagnement dédié.</p>
						<div className="bg-primary/30 rounded-xl p-8 mb-6 flex flex-col items-center">
							<div className="text-3xl font-bold text-white mb-2">Let's Talk</div>
							<div className="text-blue-100 mb-6 text-base">Solutions sur mesure, accompagnement personnalisé</div>
							<Link href="/contact" className="w-full">
								<Button className="w-full rounded-full bg-cyan-400 text-primary-dark text-lg font-semibold py-3 px-6 flex items-center justify-center gap-2 hover:bg-cyan-300 transition">
									Book a demo <ArrowRight className="w-5 h-5" />
								</Button>
							</Link>
							<div className="text-blue-100 text-sm mt-4">Plateforme avancée, gestion de compte dédiée.</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
