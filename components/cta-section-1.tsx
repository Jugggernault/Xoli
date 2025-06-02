"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Zap, Users, BarChart3, Settings, Bot, Star, TrendingUp } from "lucide-react"
import Link from "next/link"

export function CtaSection1() {
  return (
      <section className="py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-32 h-32 bg-[#2a5c8c] rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-[#5a716a] rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            {/* Live Badge */}
            <div className="flex justify-center mb-8">
              <Badge className="bg-green-100 text-green-800 px-4 py-2 text-sm font-medium rounded-full border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Live sur XOLI
              </Badge>
            </div>

            {/* Floating Icons with animations */}
            <div className="relative">
              {/* Top Left */}
              <div className="absolute -top-8 -left-16 w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center transform transition-transform  animate-float1">
                <MessageCircle className="w-8 h-8 text-[#2a5c8c]" />
              </div>

              {/* Top Right */}
              <div className="absolute -top-12 -right-12 w-14 h-14 bg-white rounded-xl shadow-lg flex items-center justify-center transform transition-transform  animate-float2">
                <Bot className="w-7 h-7 text-[#5a716a]" />
              </div>

              {/* Bottom Left */}
              <div className="absolute -bottom-8 -left-20 w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center transform transition-transform  animate-float3">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>

              {/* Bottom Right */}
              <div className="absolute -bottom-12 -right-16 w-18 h-18 bg-white rounded-2xl shadow-lg flex items-center justify-center transform transition-transform  animate-float4">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>

              {/* Additional floating icons - positioned around content, not behind */}
              <div className="absolute top-4 left-1/4 w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center transform transition-transform  animate-float5">
                <Users className="w-5 h-5 text-orange-600" />
              </div>

              <div className="absolute bottom-4 right-1/4 w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center transform transition-transform  animate-float6">
                <Settings className="w-6 h-6 text-green-600" />
              </div>

              <div className="absolute top-8 right-1/3 w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center transform transition-transform  animate-float7">
                <Star className="w-4 h-4 text-yellow-600" />
              </div>

              <div className="absolute bottom-8 left-1/3 w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center transform transition-transform  animate-float8">
                <TrendingUp className="w-5 h-5 text-red-600" />
              </div>

              {/* Main Content - higher z-index to stay above floating elements */}
              <div className="relative z-20 animate-slide-up">
                <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                  Des millions de messages
                  <br />
                  <span className="text-[#2a5c8c]">automatisés avec succès</span>
                </h2>

                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                  Les entreprises développent leur activité sur XOLI et
                  <br />
                  boostent leurs ventes grâce à notre réseau d'automatisation.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-in">
                  <Link href="/signup">
                    <Button
                        size="lg"
                        className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 text-lg rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all "
                    >
                      Commencer Gratuitement →
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button
                        size="lg"
                        variant="outline"
                        className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-4 text-lg rounded-xl font-semibold transition-all "
                    >
                      Réserver un Appel
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}