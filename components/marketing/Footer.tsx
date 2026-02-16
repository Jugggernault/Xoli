import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Footer() {
  return (
    <footer className="bg-background pt-24 pb-0 overflow-hidden">
      <div className="container mx-auto px-4 flex flex-col items-center text-center">
        {/* CTA Section */}
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6 text-foreground">
          Commencez votre essai gratuit
        </h2>
        <p className="text-muted-foreground mb-8 text-lg md:text-xl max-w-2xl mx-auto">
          L'assistant WhatsApp IA pour automatiser votre support client et booster votre croissance.
        </p>
        <Button size="lg" className="h-11 px-8 text-base">
          Commencer
        </Button>

        {/* Navigation Links */}
        <div className="mt-20 md:mt-32 w-full flex flex-col items-center gap-6">
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-medium text-foreground">
            <Link href="#" className="hover:text-foreground/80 transition-colors">
              Produit
            </Link>
            <Link href="#" className="hover:text-foreground/80 transition-colors">
              À propos
            </Link>
            <Link href="#" className="hover:text-foreground/80 transition-colors">
              Tarifs
            </Link>
            <Link href="#" className="hover:text-foreground/80 transition-colors">
              FAQ
            </Link>
            <Link href="#" className="hover:text-foreground/80 transition-colors">
              Contact
            </Link>
            <Link
              href="#"
              className="hover:text-foreground/80 transition-colors flex items-center gap-1"
            >
              Twitter <ArrowUpRight className="size-3" />
            </Link>
            <Link
              href="#"
              className="hover:text-foreground/80 transition-colors flex items-center gap-1"
            >
              LinkedIn <ArrowUpRight className="size-3" />
            </Link>
          </nav>

          <Link
            href="/privacy"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Confidentialité
          </Link>
        </div>
      </div>

      {/* Large Brand Text */}
      <div className="mt-16 w-full flex justify-center overflow-hidden pointer-events-none select-none">
        <h1 className="text-[28vw] leading-[0.7] font-gluten font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-foreground to-background/0 transform translate-y-[10%] scale-x-125">
          xoli
        </h1>
      </div>
    </footer>
  )
}
