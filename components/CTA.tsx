'use client'

import { Button } from "@/components/ui/button"
import { Iphone } from "@/components/ui/iphone"
import { ArrowUpRight } from "lucide-react"

export default function CTA() {
  return (
    <section className="w-full py-16 bg-secondary">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-card rounded-[2.5rem] border border-border shadow-sm overflow-hidden relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 md:p-12">
            <div className="flex flex-col items-start gap-6 z-10">
              <div className="space-y-3">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1]">
                  Prêt à transformer votre relation client ?
                </h2>
                <p className="text-lg text-muted-foreground font-medium">
                  Rejoignez les entreprises qui utilisent Xoli pour automatiser leur support WhatsApp.
                </p>
              </div>
              <Button size="lg" className="group">
                Commencer gratuitement
                <ArrowUpRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Button>
            </div>
            
            <div className="relative h-[250px] md:h-[350px] w-full flex items-center justify-center md:justify-end pointer-events-none">
               <div className="absolute top-10 md:-top right-0 md:-right-24 w-[280px] md:w-[380px]">
                  <Iphone 
                    src="https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=2574&auto=format&fit=crop" 
                    className="w-full h-auto" 
                  />
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
