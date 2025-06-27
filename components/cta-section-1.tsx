"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Sparkles, Star, Users, TrendingUp } from 'lucide-react'
import Link from "next/link"

export function CtaSection1() {
  return (
      <section className="relative py-20 md:py-32 bg-gradient-to-br from-primary via-primary to-secondary overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-[10%] w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center animate-float">
            <Star className="w-8 h-8 text-white" />
          </div>
          <div className="absolute top-40 right-[15%] w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center animate-float" style={{animationDelay: '1s'}}>
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="absolute bottom-32 left-[20%] w-14 h-14 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center animate-float" style={{animationDelay: '2s'}}>
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 border border-white/30 shadow-lg mb-8">
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
              <span className="text-sm font-semibold text-white">Rejoignez la révolution WhatsApp</span>
            </div>

            {/* Main Headline */}
            <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
              Des millions de messages
              <br />
              <span className="text-white/90">automatisés avec succès</span>
            </h2>

            <p className="text-xl sm:text-2xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed">
              Les entreprises développent leur activité sur <span className="font-bold text-white">XOLI</span> et
              boostent leurs ventes grâce à notre réseau d'automatisation intelligent.
            </p>

            {/* CTA Section */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <Link href="/signup" className="w-full sm:w-auto group">
                <Button
                    size="lg"
                    className="relative bg-white text-primary hover:bg-white/95 px-10 py-6 text-xl rounded-2xl font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 w-full sm:w-auto transform hover:scale-105 hover:-translate-y-1"
                >
                <span className="relative z-10 flex items-center gap-3">
                  Commencer Gratuitement
                  <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
                </span>
                </Button>
              </Link>

              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <Badge className="bg-white/20 text-white hover:bg-white/30 py-3 px-6 cursor-pointer rounded-full font-semibold text-base border border-white/30 transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm">
                  +10,000 Messages Par Jour
                </Badge>

                <div className="flex items-center gap-3 text-sm text-white/80">
                  <div className="flex -space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full border-2 border-white shadow-lg"></div>
                    <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-green-500 rounded-full border-2 border-white shadow-lg"></div>
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-purple-500 rounded-full border-2 border-white shadow-lg"></div>
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-xs font-bold text-white">
                      +5k
                    </div>
                  </div>
                  <span className="ml-2 font-medium">entreprises actives</span>
                </div>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-white/80">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Démarrage en 2 minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
                <span>Sans engagement</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <span>Support 24/7</span>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
      </section>
  )
}
