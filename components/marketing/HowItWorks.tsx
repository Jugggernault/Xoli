import { Monitor, Smartphone } from "lucide-react"
import { ZapIcon } from "@/components/ui/zap"

export default function HowItWorks() {
  return (
    <section className="py-24 bg-transparent">
      <div className="container px-4 md:px-6">
        <div className="text-center space-y-4 mb-20">
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight">Comment ça marche</h2>
          <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
            Lancez votre assistant WhatsApp en trois étapes simples.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto text-center">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
                <div className="size-32 rounded-full border border-border/50 bg-card flex items-center justify-center mb-8 shadow-sm">
                    <Smartphone className="size-12 text-foreground" strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-medium mb-4">1. Connexion</h3>
                <p className="text-muted-foreground text-base leading-relaxed max-w-xs">
                    Connectez votre compte WhatsApp Business en scannant simplement le QR code.
                </p>
            </div>

             {/* Step 2 */}
            <div className="flex flex-col items-center">
                <div className="size-32 rounded-full border border-border/50 bg-card flex items-center justify-center mb-8 shadow-sm">
                    <Monitor className="size-12 text-foreground" strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-medium mb-4">2. Configuration</h3>
                <p className="text-muted-foreground text-base leading-relaxed max-w-xs">
                    Personnalisez les réponses et importez votre base de connaissances en un clic.
                </p>
            </div>

             {/* Step 3 */}
            <div className="flex flex-col items-center">
                <div className="size-32 rounded-full border border-border/50 bg-card flex items-center justify-center mb-8 shadow-sm">
                    <ZapIcon size={48} className="text-foreground" />
                </div>
                <h3 className="text-2xl font-medium mb-4">3. Automatisation</h3>
                <p className="text-muted-foreground text-base leading-relaxed max-w-xs">
                    Activez l'agent et laissez-le traiter les messages et qualifier vos leads 24/7.
                </p>
            </div>
        </div>
      </div>
    </section>
  )
}
