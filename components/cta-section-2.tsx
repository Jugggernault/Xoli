"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Clock, CheckSquare } from "lucide-react"
import Link from "next/link"

export function CtaSection2() {
  // Add a state to track if component has been hydrated
  const [isHydrated, setIsHydrated] = useState(false)
  
  // This will run only on client-side after hydration
  useEffect(() => {
    setIsHydrated(true)
  }, [])
  
  // Create a fixed initial pattern for server rendering
  // This ensures server and client render the same initial state
  const initialPattern = [
    [false, false, false, false, false, false, false, false, false],
    [false, false, false, false, false, false, false, false, false], 
    [false, false, false, false, false, true, true, true, false],
    [false, false, false, false, false, true, false, true, false],
    [false, false, false, false, false, true, true, true, false],
    [false, false, false, false, false, false, false, false, false],
    [false, false, false, false, false, false, false, false, false],
    [false, false, false, false, false, false, false, false, false],
    [false, false, false, false, false, false, false, false, false]
  ]
  
  // Only use dynamic pattern after hydration is complete
  const [pattern, setPattern] = useState(initialPattern)
  
  // Only update the pattern after hydration is complete
  useEffect(() => {
    if (!isHydrated) return
    
    const interval = setInterval(() => {
      setPattern(currentPattern => {
        return currentPattern.map(row => 
          row.map(() => Math.random() > 0.7)
        )
      })
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isHydrated])
  
  return (
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 bg-secondary rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              {/* User Avatars */}
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2 animate-content">
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client Entreprise"
                      className="w-12 h-12 rounded-full border-2 border-white shadow-md"
                  />
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client PME"
                      className="w-12 h-12 rounded-full border-2 border-white shadow-md"
                  />
                  <img
                      src="/placeholder.svg?height=48&width=48"
                      alt="Client Restaurant"
                      className="w-12 h-12 rounded-full border-2 border-white shadow-md"
                  />
                </div>
              </div>

              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight animate-content">
                  Automatisez votre
                  <br />
                  <span className="text-primary">service client 24/7</span>
                </h2>

                <p className="text-xl text-gray-600 mb-8 max-w-lg animate-content">
                  Découvrez comment transformer vos conversations WhatsApp en opportunités commerciales avec notre CRM conversationnel et chatbot IA.
                </p>

                <div className="flex items-center space-x-6 animate-special">
                  <Link href="/signup">
                    <Button
                        size="lg"
                        className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-lg rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Commencer Gratuitement
                    </Button>
                  </Link>

                  <div className="flex items-center space-x-2 text-gray-700">
                    <span className="text-lg font-medium">Dès 50 000 FCFA/mois</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - Card */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                {/* Main Card */}
                <div className="w-80 h-96 bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-8 text-white shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-2xl font-bold">XOLI</h3>
                      <p className="text-blue-100 text-sm">CRM WhatsApp IA</p>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-100 text-xs">SOLUTION</p>
                      <p className="text-xl font-bold">24/7</p>
                    </div>
                  </div>

                  {/* Key Features */}
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-blue-100 text-xs">FONCTIONNALITÉ</p>
                        <p className="text-xl font-bold">Chatbot IA</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">DISPONIBILITÉ</p>
                        <div className="flex items-center justify-end">
                          <Clock className="w-4 h-4 mr-1" />
                          <p className="text-lg font-bold">24/7</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <div>
                        <p className="text-blue-100 text-xs">CLIENT TYPE</p>
                        <p className="font-bold">PME Béninoises</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-100 text-xs">ESSAI GRATUIT</p>
                        <div className="flex items-center justify-end">
                          <CheckSquare className="w-4 h-4 mr-1" />
                          <p className="font-bold">Disponible</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
                    <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
                      <div className="w-12 h-12 bg-gray-900 rounded-lg flex items-center justify-center">
                        <div className="grid grid-cols-4 gap-0.5">
                          {pattern.flat().map((isActive, index) => (
                              <div 
                                key={index}
                                className={`w-1 h-1 ${isActive ? "bg-white" : "bg-transparent"}`}
                              />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Icons */}
                  <div className="absolute bottom-4 left-4">
                    <div className="w-3 h-3 bg-white/60 rounded-full"></div>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <div className="flex space-x-1">
                      <div className="w-1 h-3 bg-white/60 rounded-full"></div>
                      <div className="w-1 h-3 bg-white/60 rounded-full"></div>
                      <div className="w-1 h-3 bg-white/60 rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-yellow-400 rounded-full shadow-lg animate-bounce"></div>
                <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-secondary rounded-full shadow-lg animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
