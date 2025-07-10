import Link from "next/link"
import { Twitter, Linkedin, Github, Instagram, Sparkles, ArrowRight } from 'lucide-react'
import Image from "next/image"

export function Footer() {
  return (
      <footer className="bg-primary-dark text-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-l from-purple-400/10 to-blue-400/10 rounded-full blur-3xl"></div>
        </div>

        {/* XOLI Background Text */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none flex justify-center">
          <div className="text-[12rem] md:text-[20rem] font-bold text-white/5 select-none leading-none">XOLI</div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          {/* Top Section */}
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            {/* Company Info */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-center space-x-3">
                <Image src="/vertical.svg" alt="XOLI Logo" width={120} height={120} />
              </div>

              <p className="text-gray-300 text-lg leading-relaxed max-w-md">
                Transformez votre communication d'entreprise grâce à l'automatisation intelligente WhatsApp et
                l'intégration CRM de nouvelle génération.
              </p>

              <div className="flex space-x-4">
                <Link href="#" className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <Twitter className="w-5 h-5" />
                </Link>
                <Link href="#" className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <Linkedin className="w-5 h-5" />
                </Link>
                <Link href="#" className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <Github className="w-5 h-5" />
                </Link>
                <Link href="#" className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110">
                  <Instagram className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Links Sections */}
            <div>
              <h3 className="text-lg font-bold text-white mb-6">Produit</h3>
              <ul className="space-y-4">
                <li>
                  <Link href="#features" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Fonctionnalités</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="#pricing" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Tarification</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="/api" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>API</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="/integrations" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Intégrations</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-6">Support</h3>
              <ul className="space-y-4">
                <li>
                  <Link href="/support" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Centre d'aide</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>À propos</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="#contact" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Contact</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
                <li>
                  <Link href="/status" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group">
                    <span>Statut</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Section */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 mb-8 md:mb-12 border border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8 items-center">
              <div className="text-center md:text-left">
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2 md:mb-4">Restez informé</h3>
                <p className="text-gray-300 text-sm md:text-base">
                  Recevez les dernières actualités, conseils et mises à jour produit directement dans votre boîte mail.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 md:gap-4">
                <input
                    type="email"
                    placeholder="Votre adresse email"
                    className="flex-1 px-3 md:px-4 py-2 md:py-3 rounded-lg md:rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-primary text-sm md:text-base"
                />
                <button className="px-4 md:px-6 py-2 md:py-3 bg-primary rounded-lg md:rounded-xl font-semibold hover:scale-105 transition-transform duration-300 text-sm md:text-base whitespace-nowrap">
                  S'abonner
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-white/10 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-gray-300">
                © 2025 XOLI. Tous droits réservés.
              </div>
              <div className="flex space-x-8">
                <Link href="/privacy" className="text-gray-300 hover:text-white transition-colors">
                  Confidentialité
                </Link>
                <Link href="/terms" className="text-gray-300 hover:text-white transition-colors">
                  Conditions
                </Link>
                <Link href="/cookies" className="text-gray-300 hover:text-white transition-colors">
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
  )
}
