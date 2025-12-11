import Link from 'next/link'
import { Mail, Phone, MapPin, Github, Twitter, Linkedin } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-foreground text-background relative overflow-hidden">
      {/* Watermark Background */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.03] pointer-events-none">
        <span className="text-9xl md:text-[20rem] font-black tracking-tighter text-white">
          XOLI
        </span>
      </div>

      <div className="relative z-10">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            {/* Brand Column */}
            <div className="col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-background rounded-full flex items-center justify-center text-foreground font-bold">X</div>
                <span className="text-xl font-bold text-background">Xoli</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Automatisez votre support client sur WhatsApp avec l'intelligence artificielle.
              </p>
              
              {/* Social Links */}
              <div className="flex gap-4 mt-6">
                <Link href="#" className="w-10 h-10 rounded-lg bg-primary hover:bg-primary/80 flex items-center justify-center transition-colors">
                  <Twitter className="w-5 h-5" />
                </Link>
                <Link href="#" className="w-10 h-10 rounded-lg bg-primary hover:bg-primary/80 flex items-center justify-center transition-colors">
                  <Github className="w-5 h-5" />
                </Link>
                <Link href="#" className="w-10 h-10 rounded-lg bg-primary hover:bg-primary/80 flex items-center justify-center transition-colors">
                  <Linkedin className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h3 className="font-semibold text-background mb-4">Produit</h3>
              <ul className="space-y-3 text-sm">
                <li><Link href="#" className="hover:text-background transition-colors">Fonctionnalités</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Tarification</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Cas d'usage</Link></li>
              </ul>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="font-semibold text-background mb-4">Entreprise</h3>
              <ul className="space-y-3 text-sm">
                <li><Link href="#" className="hover:text-background transition-colors">À propos</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Carrières</Link></li>
                <li><Link href="#" className="hover:text-background transition-colors">Presse</Link></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-semibold text-background mb-4">Contact</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 mt-0.5 shrink-0" />
                  <Link href="mailto:hello@xoli.fr" className="hover:text-background transition-colors">hello@xoli.fr</Link>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 mt-0.5 shrink-0" />
                  <Link href="tel:+33123456789" className="hover:text-background transition-colors">+33 (0) 1 23 45 67 89</Link>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 mt-0.5 shrink-0" />
                  <span>Paris, France</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-primary" />

          {/* Bottom Footer */}
          <div className="py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>&copy; {currentYear} Xoli. Tous droits réservés.</p>
            
            <div className="flex gap-6">
              <Link href="#" className="hover:text-background transition-colors">
                Politique de confidentialité
              </Link>
              <Link href="#" className="hover:text-background transition-colors">
                Conditions d'utilisation
              </Link>
              <Link href="#" className="hover:text-background transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
