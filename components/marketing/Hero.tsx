import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import Link from "next/link"
import ScrollPhoneAnimation from "./ScrollPhoneAnimation"

export default function Hero() {
    return (
        <section className="container grid lg:grid-cols-2 items-center gap-12 py-24 md:py-32">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tighter max-w-xl">
                        Automatisez votre support <span className="text-primary">WhatsApp</span>
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-md">
                        Boostez votre satisfaction client et vos ventes grâce à notre assistant IA intelligent, disponible 24/7.
                    </p>
                </div>
                <div className="flex gap-4">
                    <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                        Commencer maintenant
                    </Link>
                    <Link href="#features" className={buttonVariants({ size: "lg", variant: "outline" })}>
                        Découvrir
                    </Link>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex -space-x-2">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className={`size-8 rounded-full bg-gray-${i}00 border-2 border-background`} />
                        ))}
                    </div>
                    <p>Rejoignez 1,000+ entreprises satisfaites</p>
                </div>
            </div>
            <div className="flex justify-center relative">
                <ScrollPhoneAnimation />
                {/* Decorative elements */}
                <div className="absolute -z-10 bg-primary/20 blur-3xl w-[500px] h-[500px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-50"></div>
            </div>
        </section>
    )
}
