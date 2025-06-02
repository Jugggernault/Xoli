import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { MessageCircle, Target, Users, Zap } from "lucide-react"
import Link from "next/link"

const team = [
  {
    name: "Sarah Johnson",
    role: "PDG & Fondatrice",
    image: "/placeholder.svg?height=300&width=300",
    bio: "Ancienne ingénieure chez WhatsApp avec plus de 10 ans d'expérience dans les plateformes de messagerie et l'automatisation des entreprises.",
  },
  {
    name: "Michael Chen",
    role: "Directeur Technique",
    image: "/placeholder.svg?height=300&width=300",
    bio: "Expert en IA et en apprentissage automatique, auparavant chez Google et Microsoft, spécialisé dans l'IA conversationnelle.",
  },
  {
    name: "Emily Rodriguez",
    role: "Responsable Produit",
    image: "/placeholder.svg?height=300&width=300",
    bio: "Stratège produit avec de l'expérience chez Salesforce et HubSpot, axée sur le CRM et l'expérience client.",
  },
  {
    name: "David Kim",
    role: "Responsable de l'Ingénierie",
    image: "/placeholder.svg?height=300&width=300",
    bio: "Ingénieur full-stack et architecte, construisant une infrastructure de messagerie évolutive pour des millions d'utilisateurs.",
  },
]

const values = [
  {
    icon: MessageCircle,
    title: "La Communication d'Abord",
    description: "Nous croyons qu'une excellente communication est le fondement de toute relation d'affaires réussie.",
  },
  {
    icon: Target,
    title: "Succès Client",
    description: "Notre succès se mesure à la croissance et à la satisfaction de nos clients.",
  },
  {
    icon: Users,
    title: "Innovation Inclusive",
    description:
      "Nous construisons une technologie qui fonctionne pour les entreprises de toutes tailles et de tous secteurs.",
  },
  {
    icon: Zap,
    title: "Amélioration Continue",
    description:
      "Nous faisons constamment évoluer notre plateforme en fonction des commentaires des utilisateurs et des technologies émergentes.",
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="pt-20 pb-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-[#2a5c8c] mb-6">
              Transformer la Communication d'Entreprise
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Nous avons pour mission de rendre l'automatisation WhatsApp accessible à toutes les entreprises, en les
              aidant à établir des relations clients plus solides grâce à une conversation intelligente.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#2a5c8c] mb-6">Notre Mission</h2>
              <p className="text-lg text-gray-600 mb-6">
                Démocratiser la communication d'entreprise en fournissant des outils d'automatisation WhatsApp puissants
                et faciles à utiliser qui aident les entreprises de toutes tailles à offrir des expériences client
                exceptionnelles.
              </p>
              <p className="text-lg text-gray-600">
                Nous pensons que chaque entreprise mérite d'avoir accès à des outils de communication de qualité
                entreprise, quelle que soit sa taille ou son expertise technique.
              </p>
            </div>
            <div className="bg-[#5a716a]/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-[#2a5c8c] mb-4">Notre Vision</h3>
              <p className="text-gray-600">
                Un monde où les entreprises peuvent se concentrer sur ce qu'elles font de mieux tandis que
                l'automatisation intelligente gère la communication client de manière transparente, créant des liens
                significatifs à grande échelle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#2a5c8c] mb-4">Nos Valeurs</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Les principes qui guident tout ce que nous faisons
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <div key={index} className="bg-white rounded-xl p-6 text-center">
                  <div className="w-12 h-12 bg-[#2a5c8c] rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#2a5c8c] mb-3">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#2a5c8c] mb-4">Rencontrez Notre Équipe</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Les personnes passionnées derrière WhatsBot CRM</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center">
                <img
                  src={member.image || "/placeholder.svg"}
                  alt={member.name}
                  className="w-48 h-48 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="text-xl font-semibold text-[#2a5c8c] mb-1">{member.name}</h3>
                <p className="text-[#2a5c8c] font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#2a5c8c]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Prêt à Transformer Votre Entreprise ?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Rejoignez les milliers d'entreprises qui utilisent déjà WhatsBot CRM pour automatiser leur communication
            client.
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-[#2a5c8c] hover:bg-gray-100 px-8 py-3 text-lg">
              Commencez Votre Essai Gratuit
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
