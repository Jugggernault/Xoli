"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight } from 'lucide-react'
import Link from "next/link"

export function CtaSection1() {
  return (
    <section className="relative px-8 md:px-12 lg:px-16 py-16 md:py-28 bg-gradient-to-b from-white to-blue-50 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-6 leading-tight">
            Des millions de messages<br />
            <span className="text-primary/90">automatisés avec succès</span>
          </h2>
          <p className="text-lg sm:text-xl text-secondary mb-8 max-w-2xl mx-auto">
            Les entreprises développent leur activité sur <span className="font-bold text-primary">XOLI</span> et boostent leurs ventes grâce à notre réseau d'automatisation intelligent.
          </p>
          <div className="flex justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="relative bg-primary text-white hover:bg-primary/90 px-4 md:px-8 py-3 md:py-4 text-base md:text-lg rounded-xl font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Commencer Gratuitement
                  <ArrowRight className="w-4 md:w-5 h-4 md:h-5 transition-transform group-hover:translate-x-1" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
