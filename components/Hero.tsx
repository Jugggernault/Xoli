import Scene from './Scene'
import Header from './Header'
import Partners from './Partners'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative w-full bg-background flex flex-col">
      <Header />

      {/* Hero Content - Top Part */}
      <div className="w-full flex flex-col items-center justify-center pt-12 md:pt-16 px-4 text-center z-10 pb-12 md:pb-20">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight mb-6 max-w-4xl">
          Support Instantané sur <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/80">WhatsApp</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Automatisez votre support client avec l'IA.
          Répondez 24/7 sur WhatsApp, l'app préférée de vos clients.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/signup">
            <Button size="lg" className="px-8 py-4 rounded-full font-semibold text-lg cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90">
              Commencer gratuitement
            </Button>
          </Link>
          <Button variant="outline" size="lg" className="px-8 py-4 rounded-full font-semibold text-lg border-primary text-primary hover:bg-primary/10">
            Voir la démo
          </Button>
        </div>
      </div>

      {/* 3D Scene Container - Bottom Part */}
      <div className="w-full flex items-center justify-center z-0">
        <Scene />
      </div>

      {/* Partners Section - Overlapping */}
      <div className="w-full -mt-12 md:-mt-48 relative z-20 border-t border-border">
        <Partners />
      </div>
    </section>
  )
}
