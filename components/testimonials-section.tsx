"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import gsap from "gsap"

const testimonials = [
  {
    id: 1,
    company: "TechFlow Solutions",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote:
      "En tant qu'entreprise en croissance, nous avions du mal à gérer le volume croissant de demandes clients. Avec XOLI, nous avons transformé une expérience frustrante en une expérience exceptionnelle, avec des clients beaucoup plus satisfaits que nous avons réussi à fidéliser.",
    author: "Sarah Johnson",
    position: "PDG, TechFlow Solutions",
    avatar: "/placeholder.svg?height=48&width=48",
    metrics: [
      { label: "Temps de réponse", value: "+89%", color: "bg-yellow-200", textColor: "text-gray-800" },
      { label: "Satisfaction client", value: "+94%", color: "bg-gray-200", textColor: "text-gray-800" },
      { label: "Conversion de prospects", value: "+76%", color: "bg-green-200", textColor: "text-gray-800" },
    ],
    image: "/placeholder.svg?height=400&width=600",
  },
  {
    id: 2,
    company: "RetailMax",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote:
      "L'intégration de WhatsApp est transparente et le chatbot gère automatiquement 80% des demandes de nos clients. Notre équipe de vente peut désormais se concentrer sur la conclusion d'affaires au lieu de répondre à des questions de base.",
    author: "Michael Chen",
    position: "Directeur des opérations, RetailMax",
    avatar: "/placeholder.svg?height=48&width=48",
    metrics: [
      { label: "Réponses automatisées", value: "+85%", color: "bg-blue-200", textColor: "text-gray-800" },
      { label: "Productivité des ventes", value: "+67%", color: "bg-purple-200", textColor: "text-gray-800" },
      { label: "Réduction des coûts", value: "+45%", color: "bg-orange-200", textColor: "text-gray-800" },
    ],
    image: "/placeholder.svg?height=400&width=600",
  },
  {
    id: 3,
    company: "HealthCare Plus",
    companyLogo: "/placeholder.svg?height=40&width=120",
    quote:
      "La communication avec les patients n'a jamais été aussi simple. Les rappels de rendez-vous automatisés et les suivis ont considérablement réduit les absences et amélioré les scores de satisfaction des patients.",
    author: "Dr. Emily Rodriguez",
    position: "Gestionnaire de cabinet, HealthCare Plus",
    avatar: "/placeholder.svg?height=48&width=48",
    metrics: [
      { label: "Présence aux rendez-vous", value: "+92%", color: "bg-green-200", textColor: "text-gray-800" },
      { label: "Satisfaction des patients", value: "+88%", color: "bg-teal-200", textColor: "text-gray-800" },
      { label: "Temps administratif", value: "+65%", color: "bg-pink-200", textColor: "text-gray-800" },
    ],
    image: "/placeholder.svg?height=400&width=600",
  },
]

export function TestimonialsSection() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [direction, setDirection] = useState<"left" | "right">("right")
  const contentRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const isAnimating = useRef(false)

  const nextTestimonial = () => {
    if (isAnimating.current) return
    setDirection("right")
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    if (isAnimating.current) return
    setDirection("left")
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  useEffect(() => {
    if (!contentRef.current || !imageRef.current) return

    isAnimating.current = true
    const contentEl = contentRef.current
    const imageEl = imageRef.current

    // Reset positions
    gsap.set(contentEl, { opacity: 0, x: direction === "right" ? 50 : -50 })
    gsap.set(imageEl, { opacity: 0, x: direction === "right" ? -50 : 50 })

    // Animation timeline
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimating.current = false
      }
    })

    tl.to(contentEl, {
      opacity: 1,
      x: 0,
      duration: 0.6,
      ease: "power2.out"
    })
        .to(imageEl, {
          opacity: 1,
          x: 0,
          duration: 0.6,
          ease: "power2.out"
        }, "-=0.4")

  }, [currentTestimonial, direction])

  const current = testimonials[currentTestimonial]

  return (
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 animate-content">Témoignages Clients</h2>
          </div>

          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left Side - Content */}
              <div className="space-y-8">
                {/* Company Name */}
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 animate-content">{current.company.toLowerCase()}:</h3>
                </div>

                {/* Quote */}
                <div ref={contentRef}>
                  <blockquote className="text-lg text-gray-700 leading-relaxed font-medium animate-content">"{current.quote}"</blockquote>

                  {/* Author */}
                  <div className="flex items-center space-x-4 animate-content">
                    <img
                        src={current.avatar || "/placeholder.svg"}
                        alt={current.author}
                        className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-semibold text-gray-900">{current.author}</div>
                      <div className="text-gray-600 text-sm">{current.position}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Image with Metrics */}
              <div className="relative" ref={imageRef}>
                {/* Main Image */}
                <div className="relative rounded-2xl overflow-hidden">
                  <img
                      src={current.image || "/placeholder.svg"}
                      alt="Success story"
                      className="w-full h-96 object-cover"
                  />

                  {/* Floating Metrics Cards */}
                  <div className="absolute bottom-4 right-4 space-y-3">
                    {current.metrics.map((metric, index) => (
                        <div
                            key={index}
                            className={`${metric.color} ${metric.textColor} px-4 py-3 rounded-xl shadow-lg backdrop-blur-sm min-w-[180px] transform transition-all duration-300 hover:scale-105`}
                            style={{
                              animation: `slideUp 0.6s ease-out ${index * 0.2}s both`,
                            }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-bold text-2xl">{metric.value}</div>
                              <div className="text-sm font-medium opacity-80">{metric.label}</div>
                            </div>
                            <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center items-center space-x-6 mt-12">
              <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevTestimonial}
                  className="w-12 h-12 p-0 rounded-full border border-gray-300 hover:bg-gray-50 transition-transform duration-300 hover:scale-110"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextTestimonial}
                  className="w-12 h-12 p-0 rounded-full border border-gray-300 hover:bg-gray-50 transition-transform duration-300 hover:scale-110"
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
              transform: translateY(20px);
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
