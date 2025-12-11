'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Header() {
  return (
    <div className='border-b '>

    <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">X</div>
        <span className="text-xl font-bold text-foreground">Xoli</span>
      </div>
      <div className="hidden md:flex gap-8 text-sm font-medium text-muted-foreground">
        <Link href="#" className="hover:text-foreground">Fonctionnalités</Link>
        <Link href="#" className="hover:text-foreground">Tarification</Link>
        <Link href="#" className="hover:text-foreground">Ressources</Link>
      </div>
      <Button variant="ghost" className="text-sm font-medium">
        Connexion
      </Button>
    </nav>
    </div>

  )
}
