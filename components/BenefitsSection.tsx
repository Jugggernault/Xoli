'use client'

import { WobbleCard } from "@/components/ui/wobble-card"
import { Iphone } from "@/components/ui/iphone"

export default function BenefitsSection() {
  const svgChatQuickReply = () => {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
      <svg xmlns='http://www.w3.org/2000/svg' width='390' height='844' viewBox='0 0 390 844'>
        <rect width='390' height='844' fill='#ffffff'/>
        <rect x='0' y='0' width='390' height='64' fill='#25D366'/>
        <text x='20' y='38' font-size='16' fill='#fff' font-family='sans-serif'>Xoli Support</text>

        <!-- messages -->
        <g font-family='sans-serif' font-size='12'>
          <rect x='14' y='90' rx='14' ry='14' width='240' height='42' fill='#ffffff' stroke='#e6e6e6'/>
          <text x='26' y='117' fill='#111'>Bonjour! J'ai une question sur ma commande</text>

          <rect x='146' y='150' rx='14' ry='14' width='230' height='48' fill='#dcf8c6'/>
          <text x='158' y='178' fill='#111'>Votre commande #12345 est en transit</text>

          <rect x='14' y='210' rx='14' ry='14' width='200' height='40' fill='#ffffff' stroke='#e6e6e6'/>
          <text x='26' y='236' fill='#111'>Parfait, merci!</text>
        </g>
      </svg>`
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
  }

  const svgChatOrder = () => {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
      <svg xmlns='http://www.w3.org/2000/svg' width='390' height='844' viewBox='0 0 390 844'>
        <rect width='390' height='844' fill='#ffffff'/>
        <rect x='0' y='0' width='390' height='64' fill='#25D366'/>
        <text x='20' y='38' font-size='16' fill='#fff' font-family='sans-serif'>Xoli Support</text>

        <g font-family='sans-serif' font-size='12'>
          <rect x='14' y='90' rx='14' ry='14' width='240' height='42' fill='#ffffff' stroke='#e6e6e6'/>
          <text x='26' y='117' fill='#111'>Bonjour, où en est ma livraison ?</text>

          <rect x='146' y='150' rx='14' ry='14' width='230' height='64' fill='#dcf8c6'/>
          <text x='158' y='176' fill='#111'>Votre colis a été expédié. Livraison demain entre 14h-18h.</text>

          <rect x='14' y='230' rx='14' ry='14' width='200' height='40' fill='#ffffff' stroke='#e6e6e6'/>
          <text x='26' y='256' fill='#111'>Super, merci!</text>
        </g>
      </svg>`
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
  }

  return (
    <section className="w-full py-20 md:py-32 bg-secondary text-secondary-foreground">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-secondary-foreground mb-4">
            Les Avantages de Xoli
          </h2>
          <p className="text-lg text-secondary-foreground/80 max-w-2xl mx-auto">
            Découvrez comment Xoli transforme votre support client et booste votre croissance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {/* Row 1 - Large left (col-span-2) + small right (col-span-1) */}
          <WobbleCard containerClassName="col-span-1 md:col-span-2 min-h-[340px] bg-card/70 border border-border text-secondary-foreground">
            <div className="relative p-6 flex flex-col justify-between h-full overflow-visible">
              <div className="mb-4 pr-44">
                <h3 className="text-3xl md:text-4xl font-bold mb-2">
                  Réponses Instantanées 24/7
                </h3>
                <p className="text-secondary-foreground/70 text-sm md:text-base max-w-2xl">
                  Répondez à vos clients en moins d'une seconde. Exemple de conversation :
                </p>
              </div>

              <div className="absolute -bottom-3/6 h-full -right-16 w-32 md:w-70 pointer-events-none">
                <div className="rounded-xl overflow-hidden">
                  <Iphone src={svgChatQuickReply()} className="w-full" />
                </div>
              </div>
            </div>
          </WobbleCard>

          {/* Row 1 - small right */}
          <WobbleCard containerClassName="col-span-1 min-h-[260px] bg-card/80 border border-border text-secondary-foreground">
            <div className="p-6 flex flex-col justify-between h-full">
              <div>
                <h3 className="text-2xl font-bold mb-2">
                  Augmentez vos Revenus
                </h3>
                <p className="text-secondary-foreground/80 text-sm leading-relaxed">
                  Offrez des réponses immédiates et augmentez vos conversions via WhatsApp.
                </p>
              </div>
            </div>
          </WobbleCard>

          {/* Row 2 - small left */}
          <WobbleCard containerClassName="col-span-1 min-h-[260px] bg-white text-foreground">
            <div className="p-6 flex flex-col justify-between h-full">
              <div>
                <h3 className="text-2xl font-bold mb-2">
                  Fidélité Client
                </h3>
                <p className="text-secondary-foreground/80 text-sm leading-relaxed">
                  Un support réactif et personnalisé transforme vos clients en ambassadeurs.
                </p>
              </div>
            </div>
          </WobbleCard>

          {/* Row 2 - medium right (col-span-2) */}
          <WobbleCard containerClassName="col-span-1 md:col-span-2 min-h-[300px] bg-card/70 border border-border text-secondary-foreground">
            <div className="relative p-6 flex flex-col justify-between h-full overflow-visible">
              <div className="mb-4 pr-44">
                <h3 className="text-2xl font-bold mb-2">
                  Intégration Zéro Configuration + Scalabilité
                </h3>
                <p className="text-secondary-foreground/80 text-sm leading-relaxed max-w-2xl">
                  Intégrez Xoli en quelques minutes et gérez des volumes croissants sans effort.
                </p>
              </div>

              <div className="absolute -bottom-3/6 h-full -right-16 w-32 md:w-70 pointer-events-none">
                <div className="rounded-xl overflow-hidden">
                  <Iphone src={svgChatOrder()} className="w-full" />
                </div>
              </div>
            </div>
          </WobbleCard>
        </div>
      </div>
    </section>
  )
}

