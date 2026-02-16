"use client"

import { useEffect, useRef, useState, useMemo } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import Link from "next/link"
import { ArrowRight, MessageCircle, Zap, TrendingUp } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

const frameCount = 52

const features = [
    {
        id: 0,
        title: "Réponse Instantanée",
        description: "Répondez à vos clients en quelques secondes, 24/7.",
        icon: Zap,
        alignment: "left",
    },
    {
        id: 1,
        title: "Support Multilingue",
        description: "Communiquez avec vos clients dans leur langue maternelle.",
        icon: MessageCircle,
        alignment: "left",
    },
    {
        id: 2,
        title: "Augmentation des Ventes",
        description: "Convertissez plus de prospects grâce à des recommandations.",
        icon: TrendingUp,
        alignment: "right",
    },
]

export default function HeroFeatures() {
    const containerRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const heroRef = useRef<HTMLDivElement>(null)
    const featuresRef = useRef<HTMLDivElement>(null)

    // Store images in a regular object to avoid React state overhead
    const imagesRef = useRef<HTMLImageElement[]>([])
    const [imagesLoaded, setImagesLoaded] = useState(false)
    const [activeFeature, setActiveFeature] = useState(0)

    // Preload images
    useEffect(() => {
        const loadImages = async () => {
            const promises = []

            for (let i = 0; i < frameCount; i++) {
                const img = new Image()
                const paddedIndex = i.toString().padStart(3, '0')

                const promise = new Promise<void>((resolve) => {
                    img.onload = () => resolve()
                    img.onerror = () => {
                        // If .webp fails, try .png
                        if (img.src.includes('.webp')) {
                            img.src = `/hero_frames/frame_${paddedIndex}.png`
                        } else {
                            console.warn(`Failed to load frame ${paddedIndex} with .webp or .png`)
                            resolve()
                        }
                    }
                })

                // Try webp first
                img.src = `/hero_frames/frame_${paddedIndex}.webp`
                imagesRef.current[i] = img
                promises.push(promise)
            }

            await Promise.all(promises)
            setImagesLoaded(true)

            // Draw first frame immediately
            const canvas = canvasRef.current
            const ctx = canvas?.getContext('2d')
            if (canvas && ctx && imagesRef.current[0]) {
                const img = imagesRef.current[0]

                // Cover fit logic using existing canvas dimensions (from handleResize)
                const scale = Math.max(canvas.width / img.width, canvas.height / img.height)
                const x = (canvas.width / 2) - (img.width / 2) * scale
                const y = (canvas.height / 2) - (img.height / 2) * scale
                ctx.drawImage(img, x, y, img.width * scale, img.height * scale)
            }
        }

        loadImages()

        // Handle resize
        const handleResize = () => {
            if (!canvasRef.current) return
            const canvas = canvasRef.current
            const dpr = window.devicePixelRatio || 1

            // Set internal resolution to match device pixel ratio for sharp rendering
            canvas.width = window.innerWidth * dpr
            canvas.height = window.innerHeight * dpr

            // Force refresh ScrollTrigger
            ScrollTrigger.refresh()

            // Re-render current frame if possible (fallback to first frame if no interaction yet)
            if (imagesRef.current[0]) {
                // We rely on ScrollTrigger update typically, but this ensures non-blank reset
            }
        }

        // Initial sizing
        handleResize()

        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    useGSAP(() => {
        if (!containerRef.current || !canvasRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')

        const renderFrame = (index: number) => {
            if (!ctx || !imagesRef.current[index]) return

            const img = imagesRef.current[index]

            // Performant "object-cover" logic
            const w = canvas.width
            const h = canvas.height
            const iw = img.width
            const ih = img.height

            const scale = Math.max(w / iw, h / ih)
            const x = (w - iw * scale) / 2
            const y = (h - ih * scale) / 2

            ctx.clearRect(0, 0, w, h)
            ctx.drawImage(img, x, y, iw * scale, ih * scale)
        }

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: "+=300%", // Longer scroll distance for better control
                pin: true,
                scrub: 0.5, // Slight smoothing
                onUpdate: (self) => {
                    const frameIndex = Math.min(
                        frameCount - 1,
                        Math.floor(self.progress * (frameCount - 1))
                    )
                    renderFrame(frameIndex)
                }
            }
        })

        // Content animations
        // 0% -> 20%: Hero visible
        // 20% -> 40%: Hero fades out, moves up
        // 40% -> 60%: Features fades in, moves up
        // 60% -> 100%: Features visible

        if (heroRef.current && featuresRef.current) {
            // Hero fades out faster (starts at 0, duration 0.25)
            // This ensures it disappears in the first ~15% of the scroll
            tl.to(heroRef.current, {
                opacity: 0,
                y: -50,
                duration: 0.25,
                ease: "power1.inOut"
            }, 0)

            // Features fades in later (starts at 0.8, duration 0.8)
            // Gap from 0.25 to 0.8 where only video is visible
            tl.fromTo(featuresRef.current, {
                opacity: 0,
                y: 50,
                pointerEvents: "none"
            }, {
                opacity: 1,
                y: 0,
                pointerEvents: "auto",
                duration: 0.8,
                ease: "power1.inOut"
            }, 0.8)
        }

    }, { scope: containerRef })

    return (
        <section ref={containerRef} className="relative w-full h-screen overflow-hidden bg-background">
            {/* Canvas Background */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full object-cover z-0"
            />

            <div className="relative z-10 container h-full">
                {/* Hero Content */}
                <div
                    ref={heroRef}
                    className="absolute inset-0 flex flex-col justify-center items-start pt-20"
                >
                    <div className="flex flex-col gap-6 max-w-xl">
                        <div className="flex flex-col gap-4">
                            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter">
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
                                    <div key={i} className={`size-8 rounded-full bg-slate-${i * 100} border-2 border-background`} style={{ backgroundColor: `hsl(var(--primary) / ${0.2 * i})` }} />
                                ))}
                            </div>
                            <p>Rejoignez 1,000+ entreprises satisfaites</p>
                        </div>
                    </div>
                </div>

                {/* Features Content */}
                <div
                    ref={featuresRef}
                    className="absolute inset-0 flex flex-col justify-center items-center opacity-0 pointer-events-none"
                >
                    <div className="text-center mb-8 md:mb-16 bg-background/80 p-4 rounded-xl backdrop-blur-sm">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Fonctionnalités Clés</h2>
                        <p className="mx-auto mt-2 md:mt-4 max-w-[700px] text-gray-500 md:text-xl/relaxed dark:text-gray-400">
                            Découvrez comment Xoli transforme votre relation client.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 w-full max-w-6xl px-4">
                        {features.map((feature) => (
                            <div
                                key={feature.id}
                                className={`p-6 rounded-xl cursor-pointer transition-all duration-300 border backdrop-blur-md ${activeFeature === feature.id ? 'bg-background/90 shadow-lg border-primary ring-2 ring-primary/20' : 'bg-background/50 border-white/20'}`}
                                onMouseEnter={() => setActiveFeature(feature.id)}
                                onClick={() => setActiveFeature(feature.id)}
                            >
                                <div className="flex items-center gap-4 mb-2">
                                    <div className={`p-2 rounded-lg ${activeFeature === feature.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                        <feature.icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold">{feature.title}</h3>
                                </div>
                                <p className="text-gray-500 dark:text-gray-400">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
