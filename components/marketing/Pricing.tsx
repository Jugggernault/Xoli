import { CheckIcon } from "@/components/ui/check"
import { Button } from "@/components/ui/button"

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-transparent">
      <div className="container px-4 md:px-6">
        <div className="text-center space-y-4 mb-20">
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight">Tarifs</h2>
          <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
            Choisissez le plan adapté à la taille de votre entreprise.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16 max-w-5xl mx-auto">
            {/* Solo Plan */}
            <div className="flex flex-col items-center">
                <div className="w-full bg-card rounded-xl p-10 text-center shadow-sm border border-border/50">
                    <div className="text-lg font-medium mb-6">Indépendant</div>
                    <div className="text-muted-foreground mb-2 text-sm">À partir de</div>
                    <div className="text-6xl font-medium mb-3 tracking-tighter">29€<span className="text-xl text-muted-foreground font-normal">/mois</span></div>
                    <div className="text-sm text-muted-foreground mb-10">Avec 7 jours d'essai gratuit</div>
                    <Button className="w-full" size="lg">
                        Essayer gratuitement
                    </Button>
                </div>
                <div className="mt-12 space-y-6 w-full max-w-[80%]">
                    <p className="font-medium text-center text-lg">Inclus dans le plan</p>
                    <ul className="grid gap-y-4">
                        {[
                            "Sauvegardes automatiques", 
                            "Support 24/7", 
                            "Analytiques avancés", 
                            "Licence utilisateur unique",
                            "Modèles standards"
                        ].map((item) => (
                            <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground justify-center">
                                <CheckIcon size={16} className="shrink-0 text-foreground" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Organization Plan */}
             <div className="flex flex-col items-center">
                <div className="w-full bg-card rounded-xl p-10 text-center shadow-sm border border-border/50">
                    <div className="text-lg font-medium mb-6">Organisation</div>
                    <div className="text-muted-foreground mb-2 text-sm">À partir de</div>
                    <div className="text-6xl font-medium mb-3 tracking-tighter">99€<span className="text-xl text-muted-foreground font-normal">/mois</span></div>
                    <div className="text-sm text-muted-foreground mb-10">Avec 14 jours d'essai gratuit</div>
                    <Button className="w-full" size="lg">
                        Essayer gratuitement
                    </Button>
                </div>
                <div className="mt-12 space-y-6 w-full max-w-[80%]">
                    <p className="font-medium text-center text-lg">Fonctionnalités Organisation</p>
                    <ul className="grid gap-y-4">
                        {[
                            "Tout du plan Indépendant", 
                            "Gestion des membres", 
                            "Marque blanche & domaines", 
                            "Permissions par rôle", 
                            "Support prioritaire"
                        ].map((item) => (
                           <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground justify-center">
                                <CheckIcon size={16} className="shrink-0 text-foreground" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
      </div>
    </section>
  )
}
