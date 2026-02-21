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
        <Button size="lg" className="h-11 px-8 text-base" render={<Link href="/signup" />} nativeButton={false}>
          Commencer
        </Button>

        {/* Navigation Links */}
        <div className="mt-20 md:mt-32 w-full flex flex-col items-center gap-6">
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-medium text-foreground">
            <Link href="/#features" className="hover:text-foreground/80 transition-colors">
              Produit
            </Link>
            <Link href="/about" className="hover:text-foreground/80 transition-colors">
              À propos
            </Link>
            <Link href="/pricing" className="hover:text-foreground/80 transition-colors">
              Tarifs
            </Link>
            <Link href="/about#faq" className="hover:text-foreground/80 transition-colors">
              FAQ
            </Link>
            <Link href="/contact" className="hover:text-foreground/80 transition-colors">
              Contact
            </Link>
            <Link
              href="https://twitter.com/xoli"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground/80 transition-colors flex items-center gap-1"
            >
              Twitter <ArrowUpRight className="size-3" />
            </Link>
            <Link
              href="https://linkedin.com/company/xoli"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground/80 transition-colors flex items-center gap-1"
            >
              LinkedIn <ArrowUpRight className="size-3" />
            </Link>
          </nav>

          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Confidentialité
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Conditions d'utilisation
            </Link>
          </div>
        </div>
      </div>

      {/* Large Brand Text */}
      <div className="w-full flex justify-center pointer-events-none select-none">
        <h1 className="text-[28vw] leading-[0.9] font-gluten font-bold text-transparent bg-clip-text bg-linear-to-b from-foreground to-background/0 transform translate-y-[47%] scale-x-125 pb-4">
          xoli
        </h1>
      </div>
    </footer>
  )
}
