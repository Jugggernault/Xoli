"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Search, MessageCircle, Mail, Phone } from "lucide-react"

const faqs = [
  {
    question: "Comment connecter mon compte WhatsApp Business ?",
    answer:
      "Vous pouvez connecter votre compte WhatsApp Business via les paramètres du tableau de bord. Accédez à Paramètres > Intégration WhatsApp et suivez le guide étape par étape pour authentifier votre compte avec l'API WhatsApp Business.",
  },
  {
    question: "Quelle est la limite de messages pour chaque plan ?",
    answer:
      "Notre plan Starter comprend 1 000 messages par mois, le plan Professional comprend 10 000 messages et le plan Enterprise offre une messagerie illimitée. Les messages incluent les communications entrantes et sortantes.",
  },
  {
    question: "Puis-je personnaliser les réponses du chatbot ?",
    answer:
      "Oui ! Notre plateforme offre un générateur de flux visuel où vous pouvez créer des conversations de chatbot personnalisées, configurer des réponses automatisées et concevoir des arborescences de conversation complexes basées sur les entrées de l'utilisateur et la logique métier.",
  },
  {
    question: "Mes données client sont-elles sécurisées ?",
    answer:
      "Absolument. Nous utilisons un cryptage de niveau entreprise, nous respectons les réglementations GDPR et nous suivons les directives de sécurité de WhatsApp. Vos données sont stockées en toute sécurité et ne sont jamais partagées avec des tiers.",
  },
  {
    question: "Comment fonctionne la facturation ?",
    answer:
      "La facturation est mensuelle et basée sur votre plan sélectionné. Vous serez facturé pour votre plan de base plus toute utilisation de messages supplémentaire au-delà des limites de votre plan. Nous fournissons des rapports d'utilisation détaillés dans votre tableau de bord.",
  },
  {
    question: "Puis-je intégrer à mon CRM existant ?",
    answer:
      "Oui, nous offrons des intégrations avec les plateformes CRM populaires comme Salesforce, HubSpot et autres. Vous pouvez également utiliser notre API pour créer des intégrations personnalisées avec vos systèmes d'entreprise existants.",
  },
]

export default function SupportPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    priority: "medium",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Support ticket submitted:", formData)
    // Handle form submission
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="pt-20 pb-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">Comment pouvons-nous vous aider ?</h1>
            <p className="text-xl text-gray-600 mb-8">
              Trouvez des réponses aux questions courantes ou contactez notre équipe de support.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Rechercher des articles d'aide..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 py-3 text-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contact Options */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-[#2a5c8c] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <CardTitle>Chat en Direct</CardTitle>
                <CardDescription>Obtenez une aide instantanée de notre équipe de support</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-[#2a5c8c] hover:bg-[#2a5c8c]/90">Démarrer le Chat</Button>
                <p className="text-sm text-gray-500 mt-2">Disponible 24/7</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-[#2a5c8c] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <CardTitle>Email de Support</CardTitle>
                <CardDescription>Envoyez-nous un message détaillé</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full border-[#2a5c8c] text-[#2a5c8c]">
                  Envoyer un Email
                </Button>
                <p className="text-sm text-gray-500 mt-2">Réponse sous 24h</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-[#2a5c8c] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <CardTitle>Support Téléphonique</CardTitle>
                <CardDescription>Parlez directement avec notre équipe</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full border-[#2a5c8c] text-[#2a5c8c]">
                  Appeler Maintenant
                </Button>
                <p className="text-sm text-gray-500 mt-2">Lun-Ven 9h-18h CET</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Questions Fréquemment Posées</h2>
            <p className="text-xl text-gray-600">Réponses rapides aux questions courantes sur XOLI</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {filteredFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg px-6">
                  <AccordionTrigger className="text-left font-semibold text-gray-900">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-gray-600 pb-4">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {filteredFaqs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">
                  Aucun résultat trouvé pour "{searchQuery}". Essayez un autre terme de recherche.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Besoin d'aide supplémentaire ?</h2>
              <p className="text-gray-600">Soumettez un ticket de support et nous vous répondrons dès que possible.</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Contacter le Support</CardTitle>
                <CardDescription>
                  Fournissez autant de détails que possible pour nous aider à mieux vous assister.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        Nom Complet
                      </label>
                      <Input id="name" name="name" type="text" required value={formData.name} onChange={handleChange} />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Adresse Email
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                        Sujet
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                        Priorité
                      </label>
                      <select
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2a5c8c]"
                      >
                        <option value="low">Basse</option>
                        <option value="medium">Moyenne</option>
                        <option value="high">Haute</option>
                        <option value="urgent">Urgente</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Message
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={6}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Veuillez décrire votre problème en détail..."
                    />
                  </div>

                  <Button type="submit" className="w-full bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white" size="lg">
                    Soumettre le Ticket
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
