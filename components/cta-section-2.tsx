"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Clock, CheckSquare, Sparkles, MessageCircle } from 'lucide-react'
import Link from "next/link"

export function CtaSection2() {
  return (
      <section className="py-20 md:py-32 bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-l from-purple-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-7xl mx-auto">
            {/* Left Content */}
            <div className="space-y-8">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20 shadow-lg">
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-sm font-semibold text-gray-700">Prêt en 2 minutes</span>
              </div>

              {/* Main Content */}
              <div className="space-y-6">
                <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  Automatisez votre
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
                  service client 24/7
                </span>
                </h2>

                <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                  Transformez vos conversations WhatsApp en opportunités commerciales avec notre CRM conversationnel et chatbot IA de nouvelle génération.
                </p>

                {/* Features List */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                      <CheckSquare className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-gray-700 font-medium">Installation en 2 minutes chrono</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                      <Clock className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-gray-700 font-medium">Support automatique 24h/24, 7j/7</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-violet-600 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-gray-700 font-medium">+300% d'augmentation des ventes</span>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link href="/signup" className="group">
                    <Button
                        size="lg"
                        className="bg-gradient-to-r from-primary to-secondary hover:shadow-2xl hover:scale-105 transition-all duration-300 text-white px-8 py-4 text-lg font-semibold rounded-2xl w-full sm:w-auto"
                    >
                    <span className="flex items-center gap-2">
                      Commencer Gratuitement
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </span>
                    </Button>
                  </Link>

                  <div className="flex items-center gap-3 text-gray-600">
                    <span className="text-lg font-semibold">Dès 50 000 FCFA/mois</span>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm">Sans engagement</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Enhanced Card */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative max-w-full">
                {/* Main Card */}
                <div className="w-80 sm:w-96 h-96 sm:h-[450px] bg-gradient-to-br from-primary via-primary to-secondary rounded-3xl p-8 text-white shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-500 hover:scale-105">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold">XOLI</h3>
                      <p className="text-blue-100 text-sm">CRM WhatsApp IA</p>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-100 text-xs">SOLUTION</p>
                      <p className="text-xl sm:text-2xl font-bold">24/7</p>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                      <div className="text-2xl font-bold">99.9%</div>
                      <div className="text-blue-100 text-sm">Disponibilité</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                      <div className="text-2xl font-bold">+300%</div>
                      <div className="text-blue-100 text-sm">Ventes</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                      <div className="text-2xl font-bold">2min</div>
                      <div className="text-blue-100 text-sm">Installation</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                      <div className="text-2xl font-bold">10k+</div>
                      <div className="text-blue-100 text-sm">Clients</div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="flex justify-center">
                    <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                      <div className="w-16 h-16 bg-gray-900 rounded-xl flex items-center justify-center">
                        <svg viewBox="0 0 21 21" className="w-12 h-12" fill="none">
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

                {/* Floating Elements */}
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full shadow-lg animate-bounce"></div>
                <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-secondary rounded-full shadow-lg animate-pulse"></div>
                <div className="absolute top-1/2 -left-6 w-4 h-4 bg-purple-400 rounded-full shadow-lg animate-ping"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
