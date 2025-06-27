"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Send, Quote, Star } from "lucide-react"

export function ContactSection() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    email: "",
    phone: "",
    countryCode: "+33",
    companyName: "",
    businessLocation: "",
    businessSize: "",
    productInterest: "",
    hearAbout: "",
    marketingConsent: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted:", formData)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  return (
      <section
          id="contact"
          className="py-20 md:py-32 bg-gradient-to-br from-gray-50 via-white to-blue-50 relative overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Boostez Votre
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              Succès Commercial
            </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Transformez votre communication WhatsApp dès aujourd'hui
            </p>
          </div>

          {/* Main Contact Card */}
          <div className="max-w-7xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
              <div className="grid lg:grid-cols-2 min-h-[800px]">
                {/* Left Side - Dark Section */}
                <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 lg:p-12 flex flex-col justify-center relative overflow-hidden">
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-64 h-64 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-48 h-48 bg-gradient-to-l from-purple-400/30 to-blue-400/30 rounded-full blur-3xl"></div>
                  </div>

                  <div className="relative z-10 space-y-8">
                    <div>
                      <h3 className="text-3xl lg:text-4xl font-bold text-white mb-6 leading-tight">
                        BOOSTEZ VOTRE
                        <br />
                        SUCCÈS COMMERCIAL
                        <br />
                        DÈS AUJOURD'HUI
                      </h3>
                    </div>

                    {/* Testimonial */}
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                      <Quote className="w-8 h-8 text-primary mb-4" />
                      <blockquote className="text-white/90 text-lg leading-relaxed mb-6">
                        "Nous sommes ravis de notre partenariat avec XOLI pour automatiser notre service client WhatsApp.
                        Leur solution nous permet d'offrir une expérience client exceptionnelle 24h/24, tout en libérant
                        notre équipe pour se concentrer sur les ventes. Ensemble, nous construisons l'avenir de la
                        communication d'entreprise."
                      </blockquote>

                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-lg">M</span>
                        </div>
                        <div>
                          <div className="text-white font-semibold">Marie Dubois</div>
                          <div className="text-white/70 text-sm">Directrice Marketing, TechCorp</div>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mt-4">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                        ))}
                        <span className="text-white/70 text-sm ml-2">5/5 - Excellent</span>
                      </div>
                    </div>

                    {/* Trust Indicators */}
                    <div className="grid grid-cols-3 gap-4 pt-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">10k+</div>
                        <div className="text-white/70 text-sm">Clients</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">99.9%</div>
                        <div className="text-white/70 text-sm">Uptime</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">24/7</div>
                        <div className="text-white/70 text-sm">Support</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side - Form Section */}
                <div className="p-8 lg:p-12 bg-gray-50">
                  <form onSubmit={handleSubmit} className="space-y-6 h-full flex flex-col">
                    {/* Personal Information */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Parlez-nous de vous</h4>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <Input
                              name="firstName"
                              type="text"
                              placeholder="Prénom *"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              className="h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                              required
                          />
                        </div>
                        <div>
                          <Input
                              name="lastName"
                              type="text"
                              placeholder="Nom *"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              className="h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                              required
                          />
                        </div>
                      </div>
                      <Input
                          name="jobTitle"
                          type="text"
                          placeholder="Poste *"
                          value={formData.jobTitle}
                          onChange={handleInputChange}
                          className="h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                          required
                      />
                    </div>

                    {/* Contact Information */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Comment vous joindre ?</h4>
                      <div className="mb-4">
                        <Input
                            name="email"
                            type="email"
                            placeholder="Email *"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                            required
                        />
                      </div>
                      <div className="flex gap-2">
                        <Select
                            value={formData.countryCode}
                            onValueChange={(value) => handleSelectChange("countryCode", value)}
                        >
                          <SelectTrigger className="w-24 h-12 rounded-xl border-gray-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="+33">🇫🇷 +33</SelectItem>
                            <SelectItem value="+1">🇺🇸 +1</SelectItem>
                            <SelectItem value="+44">🇬🇧 +44</SelectItem>
                            <SelectItem value="+49">🇩🇪 +49</SelectItem>
                            <SelectItem value="+229">🇧🇯 +229</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                            name="phone"
                            type="tel"
                            placeholder="Téléphone *"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="flex-1 h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                            required
                        />
                      </div>
                    </div>

                    {/* Business Information */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Votre entreprise</h4>
                      <div className="space-y-4">
                        <Input
                            name="companyName"
                            type="text"
                            placeholder="Nom de l'entreprise *"
                            value={formData.companyName}
                            onChange={handleInputChange}
                            className="h-12 rounded-xl border-gray-300 focus:border-primary focus:ring-primary"
                            required
                        />

                        <Select
                            value={formData.businessLocation}
                            onValueChange={(value) => handleSelectChange("businessLocation", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl border-gray-300">
                            <SelectValue placeholder="Localisation de votre entreprise *" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="france">France</SelectItem>
                            <SelectItem value="benin">Bénin</SelectItem>
                            <SelectItem value="senegal">Sénégal</SelectItem>
                            <SelectItem value="cote-ivoire">Côte d'Ivoire</SelectItem>
                            <SelectItem value="other">Autre</SelectItem>
                          </SelectContent>
                        </Select>

                        <Select
                            value={formData.businessSize}
                            onValueChange={(value) => handleSelectChange("businessSize", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl border-gray-300">
                            <SelectValue placeholder="Taille de votre entreprise" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-10">1-10 employés</SelectItem>
                            <SelectItem value="11-50">11-50 employés</SelectItem>
                            <SelectItem value="51-200">51-200 employés</SelectItem>
                            <SelectItem value="200+">200+ employés</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">En savoir plus</h4>
                      <div className="space-y-4">
                        <Select
                            value={formData.productInterest}
                            onValueChange={(value) => handleSelectChange("productInterest", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl border-gray-300">
                            <SelectValue placeholder="Quels services vous intéressent ? *" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="chatbot">Chatbot WhatsApp IA</SelectItem>
                            <SelectItem value="crm">CRM Conversationnel</SelectItem>
                            <SelectItem value="automation">Automatisation complète</SelectItem>
                            <SelectItem value="integration">Intégrations personnalisées</SelectItem>
                            <SelectItem value="all">Toutes les solutions</SelectItem>
                          </SelectContent>
                        </Select>

                        <Select
                            value={formData.hearAbout}
                            onValueChange={(value) => handleSelectChange("hearAbout", value)}
                        >
                          <SelectTrigger className="h-12 rounded-xl border-gray-300">
                            <SelectValue placeholder="Comment avez-vous entendu parler de nous ?" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="google">Recherche Google</SelectItem>
                            <SelectItem value="social">Réseaux sociaux</SelectItem>
                            <SelectItem value="referral">Recommandation</SelectItem>
                            <SelectItem value="event">Événement</SelectItem>
                            <SelectItem value="other">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Consent */}
                    <div className="flex items-start space-x-3">
                      <Checkbox
                          id="marketing-consent"
                          checked={formData.marketingConsent}
                          onCheckedChange={(checked) =>
                              setFormData((prev) => ({ ...prev, marketingConsent: checked as boolean }))
                          }
                          className="mt-1"
                      />
                      <label htmlFor="marketing-consent" className="text-sm text-gray-600 leading-relaxed">
                        J'accepte de recevoir des communications marketing de XOLI concernant leurs produits, services,
                        formations, événements et contenus.
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                      <Button
                          type="submit"
                          className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-2xl hover:scale-105 transition-all duration-300 text-white py-4 text-lg font-semibold rounded-2xl"
                          size="lg"
                      >
                      <span className="flex items-center justify-center gap-2">
                        Envoyer la Demande
                        <Send className="w-5 h-5" />
                      </span>
                      </Button>
                    </div>

                    {/* Privacy Notice */}
                    <p className="text-xs text-gray-500 text-center">
                      En soumettant ce formulaire, j'ai lu et j'accepte la{" "}
                      <a href="/privacy" className="text-primary hover:underline">
                        Politique de Confidentialité
                      </a>
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
 