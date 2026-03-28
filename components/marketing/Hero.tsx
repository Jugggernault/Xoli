import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"
import { ArrowRightIcon } from "@/components/ui/arrow-right"

export default function Hero() {
    return (
        <section
            className="relative overflow-hidden min-h-[calc(100vh-4rem)] bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/hero_bg.webp')" }}
        >
            <div className="container relative z-10 flex items-center min-h-[calc(100vh-4rem)] py-24 md:py-32">
                {/* Left: copy */}
                <div className="flex flex-col gap-8 max-w-lg">

                    <h1 className="text-5xl md:text-6xl font-bold tracking-tighter leading-[1.05]">
                        Automatisez votre support{" "}
                        <span className="text-primary">WhatsApp</span>
                    </h1>

                    <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                        Boostez satisfaction client et ventes grâce à un assistant IA intelligent,
                        nourri par vos propres documents, disponible 24&thinsp;h/24.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                            Commencer gratuitement
                            <ArrowRightIcon size={16} className="ml-2" />
                        </Link>
                        <Link href="#features" className={buttonVariants({ size: "lg", variant: "outline" })}>
                            Découvrir les fonctionnalités
                        </Link>
                    </div>

                
                </div>

               </div>
        </section>
    )
}

