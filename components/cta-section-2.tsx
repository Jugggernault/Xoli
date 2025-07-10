"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Clock, CheckSquare, Sparkles, MessageCircle } from 'lucide-react'
import Link from "next/link"

export function CtaSection2() {
  return (
      <section className="px-4 md:px-8 lg:px-16 py-12 md:py-20 lg:py-32 bg-gradient-to-br from-primary/5 via-white to-secondary/5 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 md:top-20 left-10 md:left-20 w-48 md:w-96 h-48 md:h-96 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 md:bottom-20 right-10 md:right-20 w-40 md:w-80 h-40 md:h-80 bg-gradient-to-l from-primary/10 to-secondary/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center max-w-7xl mx-auto">
            {/* Left Content */}
            <div className="space-y-6 md:space-y-8">
              {/* Main Content */}
              <div className="space-y-4 md:space-y-6">
                <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-gray-900 leading-tight">
                  Automatisez votre
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
                  service client 24/7
                </span>
                </h2>

                <p className="text-base md:text-xl text-gray-600 leading-relaxed">
                  Transformez vos conversations WhatsApp en opportunités commerciales avec notre CRM conversationnel et chatbot IA de nouvelle génération.
                </p>

                {/* Features List */}
                <div className="space-y-3 md:space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-gray-700 font-medium text-sm md:text-base">Installation en 2 minutes chrono</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-gray-700 font-medium text-sm md:text-base">Support automatique 24h/24, 7j/7</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-gray-700 font-medium text-sm md:text-base">+300% d'augmentation des ventes</span>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link href="/signup" className="group">
                    <Button
                        size="lg"
                        className="bg-primary hover:shadow-2xl hover:scale-105 transition-all duration-300 text-white px-6 md:px-8 py-3 md:py-4 text-base md:text-lg font-semibold rounded-xl md:rounded-2xl w-full sm:w-auto"
                    >
                    <span className="flex items-center gap-2 justify-center">
                      Commencer Gratuitement
                      <ArrowRight className="w-4 md:w-5 h-4 md:h-5 transition-transform group-hover:translate-x-1" />
                    </span>
                    </Button>
                  </Link>

                  <div className="flex items-center justify-center sm:justify-start gap-3 text-gray-600">
                    <span className="text-base md:text-lg font-semibold">Dès 50 000 FCFA/mois</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Enhanced Card */}
            <div className="flex justify-center lg:justify-end mt-8 lg:mt-0">
              <div className="relative w-full max-w-sm">
                {/* Main Card */}
                <div className="w-full h-80 md:h-96 lg:h-[450px] bg-primary rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 text-white shadow-2xl transform hover:rotate-0 lg:rotate-2 transition-all duration-500 hover:scale-105">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6 md:mb-8">
                    <div>
                      <h3 className="text-xl md:text-2xl lg:text-3xl font-bold">XOLI</h3>
                      <p className="text-blue-100 text-xs md:text-sm">CRM WhatsApp IA</p>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-100 text-xs">SOLUTION</p>
                      <p className="text-lg md:text-xl lg:text-2xl font-bold">24/7</p>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-6 mb-6 md:mb-8">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-2 md:p-3 lg:p-4">
                      <div className="text-lg md:text-xl lg:text-2xl font-bold">99.9%</div>
                      <div className="text-blue-100 text-xs md:text-sm">Disponibilité</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-2 md:p-3 lg:p-4">
                      <div className="text-lg md:text-xl lg:text-2xl font-bold">+300%</div>
                      <div className="text-blue-100 text-xs md:text-sm">Ventes</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-2 md:p-3 lg:p-4">
                      <div className="text-lg md:text-xl lg:text-2xl font-bold">2min</div>
                      <div className="text-blue-100 text-xs md:text-sm">Installation</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl md:rounded-2xl p-2 md:p-3 lg:p-4">
                      <div className="text-lg md:text-xl lg:text-2xl font-bold">10k+</div>
                      <div className="text-blue-100 text-xs md:text-sm">Clients</div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="flex justify-center">
                    <div className="w-16 md:w-20 h-16 md:h-20 bg-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg">
                      <div className="w-12 md:w-16 h-12 md:h-16 bg-gray-900 rounded-lg md:rounded-xl flex items-center justify-center">
                        <svg viewBox="0 0 21 21" className="w-8 md:w-12 h-8 md:h-12" fill="none">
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
