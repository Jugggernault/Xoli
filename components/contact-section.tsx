"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Send, Quote, Star } from "lucide-react"

export function ContactSection() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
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
          className="px-4 md:px-8 lg:px-16 py-12 md:py-20 lg:py-32 bg-gradient-to-br from-white via-primary/5 to-secondary/10 relative overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary mb-4 md:mb-6 leading-tight">
              Boostez Votre
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              Succès Commercial
            </span>
            </h2>
            <p className="text-base md:text-xl text-secondary max-w-3xl mx-auto leading-relaxed">
              Transformez votre communication WhatsApp dès aujourd'hui
            </p>
          </div>

          {/* Main Contact Card */}
          <div className="max-w-7xl mx-auto">
            <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden border border-primary/10">
              <div className="grid lg:grid-cols-2">
                {/* Left Side - Dark Section */}
                <div className="bg-primary p-4 md:p-6 lg:p-8 xl:p-12 flex flex-col justify-center relative overflow-hidden order-2 lg:order-1">
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 md:top-20 left-10 md:left-20 w-32 md:w-64 h-32 md:h-64 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 md:bottom-20 right-10 md:right-20 w-24 md:w-48 h-24 md:h-48 bg-gradient-to-l from-secondary/30 to-primary/30 rounded-full blur-3xl"></div>
                  </div>

                  <div className="relative z-10 space-y-6 md:space-y-8">
                    <div>
                      <h3 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-4 md:mb-6 leading-tight">
                        BOOSTEZ VOTRE
                        <br />
                        SUCCÈS COMMERCIAL
                        <br />
                        DÈS AUJOURD'HUI
                      </h3>
                    </div>

                    {/* Testimonial */}
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/20">
                      <Quote className="w-6 md:w-8 h-6 md:h-8 text-white mb-3 md:mb-4" />
                      <blockquote className="text-white/90 text-sm md:text-base lg:text-lg leading-relaxed mb-4 md:mb-6">
                        "Nous sommes ravis de notre partenariat avec XOLI pour automatiser notre service client WhatsApp.
                        Leur solution nous permet d'offrir une expérience client exceptionnelle 24h/24."
                      </blockquote>

                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="w-10 md:w-12 h-10 md:h-12 bg-gradient-to-r from-secondary to-primary rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-base md:text-lg">M</span>
                        </div>
                        <div>
                          <div className="text-white font-semibold text-sm md:text-base">Marie Dubois</div>
                          <div className="text-white/70 text-xs md:text-sm">Directrice Marketing, TechCorp</div>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mt-3 md:mt-4">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 md:w-4 h-3 md:h-4 text-yellow-400 fill-current" />
                        ))}
                        <span className="text-white/70 text-xs md:text-sm ml-2">5/5 - Excellent</span>
                      </div>
                    </div>

                    {/* Trust Indicators */}
                    <div className="grid grid-cols-3 gap-3 md:gap-4 pt-2 md:pt-4">
                      <div className="text-center">
                        <div className="text-lg md:text-xl lg:text-2xl font-bold text-white">10k+</div>
                        <div className="text-white/70 text-xs md:text-sm">Clients</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg md:text-xl lg:text-2xl font-bold text-white">99.9%</div>
                        <div className="text-white/70 text-xs md:text-sm">Uptime</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg md:text-xl lg:text-2xl font-bold text-white">24/7</div>
                        <div className="text-white/70 text-xs md:text-sm">Support</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side - Form Section */}
                <div className="p-4 md:p-6 lg:p-8 xl:p-12 bg-primary/5 order-1 lg:order-2">
                  <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4 lg:space-y-6 h-full flex flex-col">
                    {/* Personal Information */}
                    <div>
                      <h4 className="text-sm md:text-base lg:text-lg font-semibold text-primary mb-2 md:mb-3 lg:mb-4">Parlez-nous de vous</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3 lg:gap-4 mb-2 md:mb-3 lg:mb-4">
                        <div>
                          <Input
                              name="firstName"
                              type="text"
                              placeholder="Prénom *"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 focus:border-primary focus:ring-primary text-xs md:text-sm lg:text-base px-2 md:px-3"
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
                              className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 focus:border-primary focus:ring-primary text-xs md:text-sm lg:text-base px-2 md:px-3"
                              required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div>
                      <h4 className="text-sm md:text-base lg:text-lg font-semibold text-primary mb-2 md:mb-3 lg:mb-4">Comment vous joindre ?</h4>
                      <div className="mb-2 md:mb-3 lg:mb-4">
                        <Input
                            name="email"
                            type="email"
                            placeholder="Email *"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 focus:border-primary focus:ring-primary text-xs md:text-sm lg:text-base px-2 md:px-3"
                            required
                        />
                      </div>
                      <div className="flex gap-1 md:gap-2">
                        <Select
                            value={formData.countryCode}
                            onValueChange={(value: string) => handleSelectChange("countryCode", value)}
                        >
                          <SelectTrigger className="w-16 md:w-20 lg:w-24 h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 text-xs md:text-sm lg:text-base px-1 md:px-2">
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
                            className="flex-1 h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 focus:border-primary focus:ring-primary text-xs md:text-sm lg:text-base px-2 md:px-3"
                            required
                        />
                      </div>
                    </div>

                    {/* Business Information */}
                    <div>
                      <h4 className="text-sm md:text-base lg:text-lg font-semibold text-primary mb-2 md:mb-3 lg:mb-4">Votre entreprise</h4>
                      <div className="space-y-2 md:space-y-3 lg:space-y-4">
                        <Input
                            name="companyName"
                            type="text"
                            placeholder="Nom de l'entreprise *"
                            value={formData.companyName}
                            onChange={handleInputChange}
                            className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 focus:border-primary focus:ring-primary text-xs md:text-sm lg:text-base px-2 md:px-3"
                            required
                        />

                        <Select
                            value={formData.businessLocation}
                            onValueChange={(value: string) => handleSelectChange("businessLocation", value)}
                        >
                          <SelectTrigger className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 text-xs md:text-sm lg:text-base px-2 md:px-3">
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
                            onValueChange={(value: string) => handleSelectChange("businessSize", value)}
                        >
                          <SelectTrigger className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 text-xs md:text-sm lg:text-base px-2 md:px-3">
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
                      <h4 className="text-sm md:text-base lg:text-lg font-semibold text-primary mb-2 md:mb-3 lg:mb-4">En savoir plus</h4>
                      <div className="space-y-2 md:space-y-3 lg:space-y-4">
                        <Select
                            value={formData.productInterest}
                            onValueChange={(value: string) => handleSelectChange("productInterest", value)}
                        >
                          <SelectTrigger className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 text-xs md:text-sm lg:text-base px-2 md:px-3">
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
                            onValueChange={(value: string) => handleSelectChange("hearAbout", value)}
                        >
                          <SelectTrigger className="h-9 md:h-10 lg:h-12 rounded-lg border-primary/20 text-xs md:text-sm lg:text-base px-2 md:px-3">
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
                    <div className="flex items-start space-x-2">
                      <input
                          id="marketing-consent"
                          type="checkbox"
                          checked={formData.marketingConsent}
                          onChange={(e) =>
                              setFormData((prev) => ({ ...prev, marketingConsent: e.target.checked }))
                          }
                          className="mt-0.5 h-3 w-3 md:h-4 md:w-4 rounded border-primary/20 text-primary focus:ring-primary focus:ring-2"
                      />
                      <label htmlFor="marketing-consent" className="text-xs md:text-sm text-secondary leading-relaxed">
                        J'accepte de recevoir des communications marketing de XOLI concernant leurs produits, services,
                        formations, événements et contenus.
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-1 md:pt-2 lg:pt-4">
                      <Button
                          type="submit"
                          className="w-full bg-primary hover:shadow-2xl hover:scale-105 transition-all duration-300 text-white py-2 md:py-3 lg:py-4 text-sm md:text-base lg:text-lg font-semibold rounded-lg md:rounded-xl lg:rounded-2xl"
                          size="lg"
                      >
                      <span className="flex items-center justify-center gap-2">
                        Envoyer la Demande
                        <Send className="w-3 md:w-4 lg:w-5 h-3 md:h-4 lg:h-5" />
                      </span>
                      </Button>
                    </div>

                    {/* Privacy Notice */}
                    <p className="text-xs text-secondary text-center leading-relaxed">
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
