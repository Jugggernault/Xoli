"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, MessageCircle } from "lucide-react"
import Image from "next/image"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()

  return (
    <header className="fixed top-0 left-0 px-10 md:px-12 lg:px-16 right-0 z-50 bg-white/40 backdrop-blur-sm border-b cursor-pointer border-gray-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center justify-center">
            <Image
                src={"/horizontal.svg"}
                alt={"Logo Xoli"}
                width={100}
                height={28}
                className="cursor-pointer"
                onClick={()=> router.push("/")}
            />
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/#features" className="text-sm text-gray-600 hover:text-[#2a5c8c] transition-colors">
              Fonctionnalités
            </Link>
            <Link href="/tarifs" className="text-sm text-gray-600 hover:text-[#2a5c8c] transition-colors">
              Tarifs
            </Link>
            <Link href="/about" className="text-sm text-gray-600 hover:text-[#2a5c8c] transition-colors">
              À propos
            </Link>
            <Link href="/support" className="text-sm text-gray-600 hover:text-[#2a5c8c] transition-colors">
              Support
            </Link>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/login">
              <Button variant="ghost" className="text-sm text-gray-600 hover:text-[#2a5c8c]">
                Connexion
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="text-sm bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white">Essai Gratuit</Button>
            </Link>
          </div>

          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-4">
              <Link href="#features" className="text-sm text-gray-600 hover:text-[#2a5c8c]">
                Fonctionnalités
              </Link>
              <Link href="#pricing" className="text-sm text-gray-600 hover:text-[#2a5c8c]">
                Tarifs
              </Link>
              <Link href="/about" className="text-sm text-gray-600 hover:text-[#2a5c8c]">
                À propos
              </Link>
              <Link href="/support" className="text-sm text-gray-600 hover:text-[#2a5c8c]">
                Support
              </Link>
              <div className="flex flex-col space-y-2 pt-4">
                <Link href="/login">
                  <Button variant="ghost" className="text-sm w-full justify-start">
                    Connexion
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="text-sm w-full bg-[#2a5c8c] hover:bg-[#2a5c8c]/90">Essai Gratuit</Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
