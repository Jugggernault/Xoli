"use client"

import * as React from "react"
import { CornerDownRight } from "lucide-react"
import { cn } from "@/lib/utils"

const cases = [
  {
    id: "restaurants",
    title: "Restaurants",
    description: "Réservations, menus et commandes automatisés pour une expérience fluide.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "beaute",
    title: "Beauté",
    description: "Réservations de soins, rappels de rendez-vous et fidélisation client automatisés.",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2074&auto=format&fit=crop",
  },
  {
    id: "immobilier",
    title: "Immobilier",
    description: "Qualification de prospects, visites planifiées et relances automatiques sans effort.",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2073&auto=format&fit=crop",
  },
]

export default function UseCases() {
  const [active, setActive] = React.useState(cases[0].id)

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight">
            Conçu pour les entreprises locales
          </h2>
        </div>

        {/* Accordion Container */}
        <div className="flex flex-col md:flex-row w-full h-150 md:h-125 border border-border bg-background shadow-sm overflow-hidden">
          {cases.map((c) => {
            const isActive = active === c.id
            return (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={cn(
                  "group relative flex flex-col md:flex-row overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] border-b md:border-b-0 md:border-r border-border last:border-0 text-left focus-visible:outline-none",
                  isActive
                    ? "flex-3 lg:flex-4 bg-background cursor-default"
                    : "h-18 md:h-full md:w-35 lg:w-45 bg-background hover:bg-muted/30 cursor-pointer"
                )}
                aria-expanded={isActive}
              >
                <div className="absolute inset-0 flex flex-col md:flex-row w-full h-full pointer-events-none">
                  {/* Left Text Pane */}
                  <div className="relative flex flex-col justify-between p-6 md:p-8 shrink-0 w-full h-55 md:h-full md:w-[320px] lg:w-100 z-10 pointer-events-auto bg-background transition-colors duration-500">
                    <h3 className={cn(
                      "font-medium text-lg md:text-xl text-foreground transition-colors duration-500",
                      !isActive && "group-hover:text-primary"
                    )}>
                      {c.title}
                    </h3>

                    <div
                      className={cn(
                        "absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8 transition-all duration-500",
                        isActive ? "opacity-100 translate-y-0 delay-300" : "opacity-0 translate-y-4 pointer-events-none"
                      )}
                    >
                      <p className="text-muted-foreground text-sm xl:text-base leading-relaxed mb-8">
                        {c.description}
                      </p>
                      <div className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors cursor-pointer">
                        <CornerDownRight className="size-4" />
                        En savoir plus
                      </div>
                    </div>
                  </div>

                  {/* Right Image Pane */}
                  <div
                    className={cn(
                      "relative flex-1 min-w-0 min-h-0 h-full transition-opacity duration-700 delay-100 pointer-events-auto",
                      isActive ? "opacity-100" : "opacity-0"
                    )}
                  >
                    <img
                      src={c.image}
                      alt={c.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
