"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronLeft, ChevronRight, TrendingUp, Star, Quote, Users } from 'lucide-react'
import { Button } from "@/components/ui/button"

const testimonials = [
  {
    id: 1,
    company: "TechFlow Solutions",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote: "XOLI a révolutionné notre service client. Nous avons automatisé 85% de nos interactions tout en améliorant la satisfaction client. Le ROI a été immédiat et spectaculaire.",
    author: "Sarah Johnson",
    position: "PDG, TechFlow Solutions",
    avatar: "/placeholder.svg?height=64&width=64",
    rating: 5,
    metrics: [
      { label: "Temps de réponse", value: "-89%", color: "bg-green-500", textColor: "text-white" },
      { label: "Satisfaction client", value: "+94%", color: "bg-blue-500", textColor: "text-white" },
      { label: "Conversion", value: "+76%", color: "bg-purple-500", textColor: "text-white" },
    ],
    image: "/placeholder.svg?height=400&width=600",
    industry: "Technology"
  },
  {
    id: 2,
    company: "RetailMax",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote: "L'intégration WhatsApp est parfaite. Notre chatbot gère 80% des demandes automatiquement, permettant à notre équipe de se concentrer sur les ventes complexes. Un game-changer !",
    author: "Michael Chen",
    position: "Directeur des Opérations",
    avatar: "/placeholder.svg?height=64&width=64",
    rating: 5,
    metrics: [
      { label: "Automatisation", value: "85%", color: "bg-orange-500", textColor: "text-white" },
      { label: "Productivité", value: "+67%", color: "bg-teal-500", textColor: "text-white" },
      { label: "Coûts", value: "-45%", color: "bg-red-500", textColor: "text-white" },
    ],
    image: "/placeholder.svg?height=400&width=600",
    industry: "Retail"
  },
  {
    id: 3,
    company: "HealthCare Plus",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote: "Les rappels automatiques et le suivi patient ont transformé notre pratique. Moins d'absences, plus de satisfaction, et une équipe qui peut se concentrer sur les soins.",
    author: "Dr. Emily Rodriguez",
    position: "Directrice Médicale",
    avatar: "/placeholder.svg?height=64&width=64",
    rating: 5,
    metrics: [
      { label: "Présence RDV", value: "+92%", color: "bg-green-500", textColor: "text-white" },
      { label: "Satisfaction", value: "+88%", color: "bg-blue-500", textColor: "text-white" },
      {label: "Efficacité", value: "+65%", color: "bg-purple-500", textColor: "text-white" },
    ],
    image: "/placeholder.svg?height=400&width=600",
    industry: "Healthcare"
  },
]

export function TestimonialsSection() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  const nextTestimonial = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setIsExiting(true)
    setTimeout(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
      setIsExiting(false)
    }, 350)
  }

  const prevTestimonial = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setIsExiting(true)
    setTimeout(() => {
      setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
      setIsExiting(false)
    }, 350)
  }

  useEffect(() => {
    if (isAnimating && !isExiting) {
      const timer = setTimeout(() => setIsAnimating(false), 350)
      return () => clearTimeout(timer)
    }
  }, [isAnimating, isExiting])

  useEffect(() => {
    const interval = setInterval(nextTestimonial, 8000)
    return () => clearInterval(interval)
  }, [])

  const current = testimonials[currentTestimonial]

  return (
      <section id="testimonials" className="px-8 md:px-12 lg:px-16 py-12 md:py-20 bg-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23000000' fillOpacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full px-6 py-3 border border-primary/20 mb-6">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-gray-700">Témoignages Clients</span>
            </div>

            <h2 className="text-xl md:text-3xl font-bold text-gray-900 mb-4 leading-tight">
              Ils Nous Font{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                 Confiance
              </span>
            </h2>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez comment nos clients transforment leur business avec XOLI.
            </p>
          </div>

          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              {/* Left Side - Content */}
              <div className="space-y-5">
                {/* Company Badge */}
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl px-4 py-2 border border-gray-200">
                  <div className="w-9 h-9 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center text-white font-bold text-base">
                    {current.company.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-base">{current.company}</div>
                    <div className="text-gray-600 text-xs">{current.industry}</div>
                  </div>
                </div>

                {/* Quote */}
                <div
                  ref={contentRef}
                  className={`transition-all duration-500
                    ${isExiting ? 'opacity-0 -translate-x-8 pointer-events-none' : ''}
                    ${!isExiting && isAnimating ? 'opacity-100 translate-x-8' : ''}
                    ${!isAnimating && !isExiting ? 'opacity-100 translate-x-0' : ''}
                  `}
                >
                  <div className="relative">
                    <Quote className="absolute -top-3 -left-3 w-8 h-8 text-primary/20" />
                    <blockquote className="text-lg text-gray-800 leading-relaxed font-medium pl-6">
                      "{current.quote}"
                    </blockquote>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mt-4 mb-4">
                    {[...Array(current.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                    <span className="text-gray-600 ml-1 text-xs">({current.rating}/5)</span>
                  </div>

                  {/* Author */}
                  <div className="flex items-center space-x-3">
                    <img
                        src={current.avatar || "/placeholder.svg"}
                        alt={current.author}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-lg"
                    />
                    <div>
                      <div className="font-bold text-gray-900 text-base">{current.author}</div>
                      <div className="text-gray-600 text-xs">{current.position}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Image with Metrics */}
              <div className="relative">
                {/* Main Image */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                  <img
                      src={current.image || "/placeholder.svg"}
                      alt="Success story"
                      className="w-full h-64 object-cover"
                  />

                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

                  {/* Floating Metrics Cards */}
                  <div className="absolute bottom-4 right-4 space-y-2">
                    {current.metrics.map((metric, index) => (
                        <div
                            key={index}
                            className={`${metric.color} ${metric.textColor} px-3 py-2 rounded-xl shadow-xl backdrop-blur-sm min-w-[110px] transform transition-all duration-300 hover:scale-105`}
                            style={{
                              animation: `slideUp 0.6s ease-out ${index * 0.2}s both`,
                            }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-bold text-base">{metric.value}</div>
                              <div className="text-xs font-medium opacity-90">{metric.label}</div>
                            </div>
                            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                              <TrendingUp className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center items-center space-x-4 mt-10">
              <Button
                  variant="outline"
                  size="lg"
                  onClick={prevTestimonial}
                  className="w-10 h-10 p-0 rounded-full border-2 border-gray-300 hover:border-primary hover:bg-primary hover:text-white transition-all duration-300 hover:scale-110"
                  disabled={isAnimating}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              {/* Dots Indicator */}
              <div className="flex space-x-1">
                {testimonials.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => !isAnimating && setCurrentTestimonial(index)}
                        className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                            index === currentTestimonial
                                ? 'bg-primary scale-110'
                                : 'bg-gray-300 hover:bg-gray-400'
                        }`}
                    />
                ))}
              </div>

              <Button
                  variant="outline"
                  size="lg"
                  onClick={nextTestimonial}
                  className="w-10 h-10 p-0 rounded-full border-2 border-gray-300 hover:border-primary hover:bg-primary hover:text-white transition-all duration-300 hover:scale-110"
                  disabled={isAnimating}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </section>
  )
}
