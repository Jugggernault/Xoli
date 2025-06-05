import Link from "next/link"
import { MessageCircle, Twitter, Linkedin, Github, Instagram } from "lucide-react"
import Image from "next/image";

export function Footer() {
  return (
    <footer className="bg-[#0f2540] text-white relative overflow-hidden">
      {/* XOLI Background Text */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none flex justify-center">
        <div className="text-[12rem] md:text-[20rem] font-bold text-white/5 select-none leading-none">XOLI</div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <Image
                  src={"logo.jpg"}
                  alt={"Logo Xoli"}
                  width={80}
                  height={80}
                  className="rounded-lg"
              />
            </div>
            <p className="text-blue-100 mb-6 max-w-md">
              Transformez votre communication d'entreprise grâce à l'automatisation intelligente WhatsApp et
              l'intégration CRM.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-blue-100 hover:text-white transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-blue-100 hover:text-white transition-colors">
                <Linkedin className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-blue-100 hover:text-white transition-colors">
                <Github className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-blue-100 hover:text-white transition-colors">
                <Instagram className="w-5 h-5" />
              </Link>
            </div>
          </div>

          <div className={"flex justify-between md:col-span-2"}>
            {/* Product */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Produit</h3>
              <ul className="space-y-3">
                <li>
                  <Link href="#features" className="text-blue-100 hover:text-white transition-colors">
                    Fonctionnalités
                  </Link>
                </li>
                <li>
                  <Link href="#pricing" className="text-blue-100 hover:text-white transition-colors">
                    Tarification
                  </Link>
                </li>
                <li>
                  <Link href="/api" className="text-blue-100 hover:text-white transition-colors">
                    API
                  </Link>
                </li>
                <li>
                  <Link href="/integrations" className="text-blue-100 hover:text-white transition-colors">
                    Intégrations
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/support" className="text-blue-100 hover:text-white transition-colors">
                    Centre d'aide
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-blue-100 hover:text-white transition-colors">
                    À propos
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-blue-100 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/status" className="text-blue-100 hover:text-white transition-colors">
                    Statut
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-blue-400/20 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-blue-100 text-sm">© 2024 XOLI. Tous droits réservés.</div>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacy" className="text-blue-100 hover:text-white text-sm transition-colors">
                Confidentialité
              </Link>
              <Link href="/terms" className="text-blue-100 hover:text-white text-sm transition-colors">
                Conditions
              </Link>
              <Link href="/cookies" className="text-blue-100 hover:text-white text-sm transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
