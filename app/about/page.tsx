import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { MessageCircle, Target, Users, Zap, ArrowRight, Star, TrendingUp, Shield, Building, MessageSquare, Clock } from "lucide-react"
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
      <section className="px-8 md:px-12 lg:px-16 py-20 md:py-32 bg-gradient-to-br relative overflow-hidden">
        {/* Background Elements 
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-br from-blue-400/20 via-blue-500/15 to-blue-600/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-tl from-blue-400/20 via-blue-500/15 to-cyan-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>*/}
        
        <div className="container mx-auto z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Transformer la{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent inline">
                Communication d'Entreprise
              </span> 
            </h1>
            <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto">
              Nous avons pour mission de rendre l'automatisation WhatsApp accessible à toutes les entreprises, en les
              aidant à établir des relations clients plus solides grâce à une conversation intelligente.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision 
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        </div>
      </section>

      {/* Mission & Vision Cards */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Mission Card */}
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 transform">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Notre Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                Démocratiser la communication d'entreprise en fournissant des outils d'automatisation WhatsApp puissants
                et faciles à utiliser qui aident les entreprises de toutes tailles à offrir des expériences client
                exceptionnelles.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Nous pensons que chaque entreprise mérite d'avoir accès à des outils de communication de qualité
                entreprise, quelle que soit sa taille ou son expertise technique.
              </p>
            </div>

            {/* Vision Card */}
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 transform">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-6">Notre Vision</h3>
              <p className="text-lg text-gray-600 leading-relaxed">
                Un monde où les entreprises peuvent se concentrer sur ce qu'elles font de mieux tandis que
                l'automatisation intelligente gère la communication client de manière transparente, créant des liens
                significatifs à grande échelle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Les Principes Qui Nous Guident</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Les fondements de notre culture et de notre approche
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <div key={index} className="group">
                  <div className="bg-white rounded-2xl p-6 text-center duration-500 transform ">
                    <div className={`w-16 h-16 bg-gradient-to-r bg-[#2a5c8c] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">{value.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{value.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full px-6 py-3 border border-blue-500/20 mb-6">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-700">Notre Équipe</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Rencontrez Notre Équipe</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Les personnes passionnées derrière XOLI</p>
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
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Prêt à Transformer Votre Entreprise ?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Rejoignez les milliers d'entreprises qui utilisent déjà XOLI pour automatiser leur communication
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