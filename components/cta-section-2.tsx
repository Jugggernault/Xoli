"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Clock, CheckSquare } from "lucide-react"
import Link from "next/link"

export function CtaSection2() {
  return (
      <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 bg-secondary rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
            {/* Left Content - Responsive adjustments */}
            <div className="space-y-6 md:space-y-8">
              {/* User Avatars */}
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2 animate-content">
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client Entreprise"
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white shadow-md"
                  />
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client PME"
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white shadow-md"
                  />
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client Restaurant"
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white shadow-md"
                  />
                </div>
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight animate-content">
                  Automatisez votre
                  <span className="text-primary block sm:inline sm:ml-2">service client 24/7</span>
                </h2>

                <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8 max-w-lg animate-content">
                  Découvrez comment transformer vos conversations WhatsApp en opportunités commerciales avec notre CRM conversationnel et chatbot IA.
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 animate-special space-y-4 sm:space-y-0">
                  <Link href="/signup">
                    <Button
                        size="lg"
                        className="bg-primary hover:bg-primary/90 text-white px-6 sm:px-8 py-3 sm:py-4 text-lg rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto"
                    >
                      Commencer Gratuitement
                    </Button>
                  </Link>

                  <div className="flex items-center space-x-2 text-gray-700">
                    <span className="text-base sm:text-lg font-medium">Dès 50 000 FCFA/mois</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Card with improved responsive design */}
            <div className="flex justify-center lg:justify-end mt-8 lg:mt-0">
              <div className="relative max-w-full">
                {/* Main Card - Reduced size on mobile */}
                <div className="w-72 sm:w-80 h-80 sm:h-96 bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-6 sm:p-8 text-white shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6 sm:mb-8">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold">XOLI</h3>
                      <p className="text-blue-100 text-xs sm:text-sm">CRM WhatsApp IA</p>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-100 text-xs">SOLUTION</p>
                      <p className="text-lg sm:text-xl font-bold">24/7</p>
                    </div>
                  </div>

                  {/* Key Features */}
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-blue-100 text-xs">FONCTIONNALITÉ</p>
                        <p className="text-lg sm:text-xl font-bold">Chatbot IA</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">DISPONIBILITÉ</p>
                        <div className="flex items-center justify-end">
                          <Clock className="w-4 h-4 mr-1" />
                          <p className="text-base sm:text-lg font-bold">24/7</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <div>
                        <p className="text-blue-100 text-xs">CLIENT TYPE</p>
                        <p className="font-bold text-sm sm:text-base">PME</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">ESSAI GRATUIT</p>
                        <div className="flex items-center justify-end">
                          <CheckSquare className="w-4 h-4 mr-1" />
                          <p className="font-bold text-sm sm:text-base">Disponible</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QR Code statique au lieu de pattern animé */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-special">
                    <div className="w-14 sm:w-16 h-14 sm:h-16 bg-white rounded-xl flex items-center justify-center">
                      <div className="w-10 sm:w-12 h-10 sm:h-12 bg-gray-900 rounded-lg flex items-center justify-center">
                        {/* QR code statique */}
                        <svg
                          viewBox="0 0 21 21"
                          className="w-8 h-8"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          {/* QR code simplifié et stylisé */}
                          <rect x="3" y="3" width="6" height="6" fill="white" />
                          <rect x="12" y="3" width="6" height="6" fill="white" />
                          <rect x="3" y="12" width="6" height="6" fill="white" />
                          <rect x="4" y="4" width="4" height="4" fill="black" />
                          <rect x="13" y="4" width="4" height="4" fill="black" />
                          <rect x="4" y="13" width="4" height="4" fill="black" />
                          <rect x="12" y="12" width="2" height="2" fill="white" />
                          <rect x="14" y="14" width="4" height="4" fill="white" />
                          <rect x="12" y="16" width="2" height="2" fill="white" />
                          <rect x="16" y="12" width="2" height="2" fill="white" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Icons */}
                  <div className="absolute bottom-4 left-4">
                    <div className="w-2 sm:w-3 h-2 sm:h-3 bg-white/60 rounded-full"></div>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <div className="flex space-x-1">
                      <div className="w-1 h-2 sm:h-3 bg-white/60 rounded-full"></div>
                      <div className="w-1 h-2 sm:h-3 bg-white/60 rounded-full"></div>
                      <div className="w-1 h-2 sm:h-3 bg-white/60 rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-2 sm:-top-4 -right-2 sm:-right-4 w-6 sm:w-8 h-6 sm:h-8 bg-yellow-400 rounded-full shadow-lg animate-bounce"></div>
                <div className="absolute -bottom-2 sm:-bottom-4 -left-2 sm:-left-4 w-4 sm:w-6 h-4 sm:h-6 bg-secondary rounded-full shadow-lg animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
