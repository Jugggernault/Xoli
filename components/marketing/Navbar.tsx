import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"
import { Gluten } from "next/font/google"

const gluten = Gluten({ subsets: ["latin"], weight: ["700"] })

export function Navbar() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
                <Link href="/" className={`text-3xl ${gluten.className}`}>
                    xoli
                </Link>
                <nav className="hidden md:flex gap-6 text-sm font-medium">
                    <Link href="#features" className="hover:text-primary transition-colors">
                        Fonctionnalités
                    </Link>
                    <Link href="#how-it-works" className="hover:text-primary transition-colors">
                        Comment ça marche
                    </Link>
                    <Link href="#pricing" className="hover:text-primary transition-colors">
                        Tarifs
                    </Link>
                    <Link href="#faq" className="hover:text-primary transition-colors">
                        FAQ
                    </Link>
                </nav>
                <div className="flex items-center gap-4">
                    <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
                        Connexion
                    </Link>
                    <Link href="/signup" className={buttonVariants({ size: "sm" })}>
                        Commencer
                    </Link>
                </div>
            </div>
        </header>
    )
}
