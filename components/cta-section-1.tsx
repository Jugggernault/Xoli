"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Zap, Users, BarChart3, Settings, Bot, Star, TrendingUp } from "lucide-react"
import Link from "next/link"

export function CtaSection1() {
  return (
      <section className="py-20 md:py-32 bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-32 h-32 bg-[#2a5c8c] rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-[#5a716a] rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">

            {/* Floating Icons with animations - Hidden on mobile */}
            <div className="relative">
              {/* Only show a subset of floating icons on mobile */}

              {/* Top Left */}
              <div className="hidden md:flex absolute -top-8 -left-16 w-16 h-16 bg-white rounded-2xl shadow-lg items-center justify-center transform transition-transform animate-float1">
                <MessageCircle className="w-8 h-8 text-[#2a5c8c]" />
              </div>

              {/* Top Right */}
              <div className="hidden md:flex absolute -top-12 -right-12 w-14 h-14 bg-white rounded-xl shadow-lg items-center justify-center transform transition-transform animate-float2">
                <Bot className="w-7 h-7 text-[#5a716a]" />
              </div>

              {/* Bottom Left */}
              <div className="hidden md:flex absolute -bottom-8 -left-20 w-12 h-12 bg-white rounded-lg shadow-lg items-center justify-center transform transition-transform animate-float3">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>

              {/* Bottom Right */}
              <div className="hidden md:flex absolute -bottom-12 -right-16 w-18 h-18 bg-white rounded-2xl shadow-lg items-center justify-center transform transition-transform animate-float4">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>

              {/* Show only two key icons on small screens */}
              <div className="absolute top-4 left-1/4 w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center transform transition-transform animate-float5">
                <Users className="w-5 h-5 text-orange-600" />
              </div>

              <div className="absolute bottom-4 right-1/4 w-12 h-12 bg-white rounded-xl shadow-md flex items-center justify-center transform transition-transform animate-float6">
                <Settings className="w-6 h-6 text-green-600" />
              </div>

              {/* These are only visible on larger screens */}
              <div className="hidden lg:flex absolute top-8 right-1/3 w-8 h-8 bg-white rounded-lg shadow-md items-center justify-center transform transition-transform animate-float7">
                <Star className="w-4 h-4 text-yellow-600" />
              </div>

              <div className="hidden lg:flex absolute bottom-8 left-1/3 w-10 h-10 bg-white rounded-xl shadow-md items-center justify-center transform transition-transform animate-float8">
                <TrendingUp className="w-5 h-5 text-red-600" />
              </div>

              {/* Main Content - better spacing on mobile */}
              <div className="relative z-20">
                <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
                  Des millions de messages
                  <br className="hidden sm:block" />
                  <span className="text-[#2a5c8c]">automatisés avec succès</span>
                </h2>

                <p className="text-lg sm:text-xl text-gray-600 mb-6 md:mb-8 max-w-2xl mx-auto">
                  Les entreprises développent leur activité sur XOLI et
                  <br className="hidden sm:block" />
                  boostent leurs ventes grâce à notre réseau d'automatisation.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link href="/signup" className="w-full sm:w-auto">
                    <Button
                        size="lg"
                        className="bg-gray-900 hover:bg-gray-800 text-white px-6 sm:px-8 py-3 sm:py-4 text-lg rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all w-full sm:w-auto"
                    >
                      Commencer Gratuitement →
                    </Button>
                  </Link>

                  <Badge className="mt-4 sm:mt-0 bg-orange-100 text-orange-700 hover:bg-orange-200 py-2 px-4 cursor-pointer">
                    +10,000 Messages Par Jour
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}

