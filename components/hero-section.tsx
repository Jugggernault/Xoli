"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Users, Settings, Bell, Star, TrendingUp, Zap, PieChart, Database, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

// Register ScrollTrigger with GSAP
gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
    const headerRef = useRef(null);
    const paragraphRef = useRef(null);
    const buttonsRef = useRef(null);
    const statsRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef(null);
    const stat1Ref = useRef(null);
    const stat2Ref = useRef(null);
    const stat3Ref = useRef(null);

    useGSAP(() => {
        // Main text animations - these work well across devices
        gsap.from(headerRef.current, {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.2
        });

        gsap.from(paragraphRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.5
        });

        gsap.from(buttonsRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.8
        });

        // Stats section animation on scroll
        const mediaQuery = window.matchMedia("(min-width: 768px)");

        // Only apply complex number counting animations on desktop
        if (mediaQuery.matches) {
            ScrollTrigger.create({
                trigger: statsRef.current,
                start: "top bottom-=100",
                end: "bottom bottom-=100",
                toggleActions: "play none none reverse",
                onEnter: () => {
                    // Animate stat1 (99.9%)
                    gsap.fromTo(stat1Ref.current,
                        { textContent: "0%" },
                        {
                            textContent: "99.9%",
                            duration: 2,
                            ease: "power2.out",
                            snap: { textContent: 0.1 }
                        }
                    );

                    // Animate stat2 (24/7)
                    gsap.fromTo(stat2Ref.current,
                        { textContent: "0/0" },
                        {
                            textContent: "24/7",
                            duration: 2,
                            ease: "power2.out",
                            snap: { textContent: 1 }
                        }
                    );

                    // Animate stat3 (+300%)
                    gsap.fromTo(stat3Ref.current,
                        { textContent: "0%" },
                        {
                            textContent: "+300%",
                            duration: 2,
                            ease: "power2.out",
                            snap: { textContent: 1 }
                        }
                    );
                }
            });
        } else {
            // Simple fade-in animation for mobile
            ScrollTrigger.create({
                trigger: statsRef.current,
                start: "top bottom",
                end: "bottom bottom",
                toggleActions: "play none none reverse",
                onEnter: () => {
                    gsap.to(statsRef.current, {
                        opacity: 1,
                        duration: 0.8,
                        ease: "power2.out"
                    });
                }
            });
        }

        // Simple container animation for all devices
        ScrollTrigger.create({
            trigger: statsRef.current,
            start: "top bottom-=100",
            end: "bottom bottom-=100",
            toggleActions: "play none none reverse",
            onEnter: () => {
                // Animate the container divs
                gsap.from(statsRef.current?.querySelectorAll(".stat-container") || [], {
                    y: 30,
                    opacity: 0,
                    stagger: 0.15,
                    duration: 0.6,
                    ease: "power2.out"
                });
            }
        });
    }, { scope: containerRef });

    return (
        <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white" />

            {/* Floating Elements - Hidden on mobile devices */}

            {/* Left Side Elements */}
            <div className="hidden md:flex absolute top-[10%] left-[5%] w-16 h-16 bg-[#2a5c8c]/10 rounded-full items-center justify-center transition-all shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float1">
                <MessageCircle className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute top-[25%] left-[15%] w-12 h-12 bg-[#5a716a]/10 rounded-full items-center justify-center transition-all shadow-[0_3px_10px_rgba(90,113,106,0.12)] animate-float2">
                <Settings className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="hidden md:flex absolute bottom-[30%] left-[8%] w-14 h-14 bg-[#2a5c8c]/10 rounded-lg items-center justify-center transition-all shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float3">
                <BarChart3 className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute bottom-[15%] left-[20%] w-10 h-10 bg-[#5a716a]/10 rounded-full items-center justify-center transition-all shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float4">
                <Database className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Right Side Elements */}
            <div className="hidden md:flex absolute top-[15%] right-[8%] w-14 h-14 bg-[#2a5c8c]/10 rounded-lg items-center justify-center transition-all shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float5">
                <Bot className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute top-[35%] right-[18%] w-12 h-12 bg-[#5a716a]/10 rounded-full items-center justify-center transition-all shadow-[0_3px_10px_rgba(90,113,106,0.12)] animate-float6">
                <Bell className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="hidden md:flex absolute bottom-[25%] right-[5%] w-16 h-16 bg-[#2a5c8c]/10 rounded-full items-center justify-center transition-all shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float7">
                <Users className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute bottom-[10%] right-[15%] w-10 h-10 bg-[#5a716a]/10 rounded-lg items-center justify-center transition-all shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float8">
                <Star className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Top and Bottom Center Elements - Show fewer elements on tablet */}
            <div className="hidden lg:flex absolute top-[8%] left-[40%] w-8 h-8 bg-[#2a5c8c]/20 rounded-full items-center justify-center transition-all shadow-[0_3px_8px_rgba(42,92,140,0.15)] animate-float1">
                <TrendingUp className="w-4 h-4 text-[#2a5c8c]" />
            </div>

            <div className="hidden lg:flex absolute top-[20%] right-[40%] w-10 h-10 bg-[#5a716a]/15 rounded-lg items-center justify-center transition-all shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float2">
                <ShieldCheck className="w-5 h-5 text-[#5a716a]" />
            </div>

            <div className="hidden lg:flex absolute bottom-[18%] left-[45%] w-9 h-9 bg-[#2a5c8c]/15 rounded-lg items-center justify-center transition-all shadow-[0_3px_8px_rgba(42,92,140,0.15)] animate-float3">
                <PieChart className="w-5 h-5 text-[#2a5c8c]" />
            </div>

            <div className="hidden lg:flex absolute bottom-[8%] right-[35%] w-7 h-7 bg-[#5a716a]/20 rounded-full items-center justify-center transition-all shadow-[0_2px_6px_rgba(90,113,106,0.12)] animate-float4">
                <Zap className="w-4 h-4 text-[#5a716a]" />
            </div>

            {/* Main Content - now properly spaced on mobile */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center">
                <div className="text-center flex flex-col gap-4 md:gap-7 max-w-3xl mx-auto">
                    <h1 ref={headerRef} className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 md:mb-4 leading-tight">
                        Automatisez vos conversations <span className="text-[#2a5c8c]">WhatsApp</span>
                    </h1>

                    <p ref={paragraphRef} className="text-base md:text-lg text-gray-600 mb-4 md:mb-6 max-w-xl mx-auto">
                        La solution tout-en-un pour automatiser votre service client et booster vos ventes via WhatsApp.
                    </p>

                    <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/signup">
                            <Button size="lg" className="bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white px-6 py-2 text-base w-full sm:w-auto">
                                Commencer Gratuitement →
                            </Button>
                        </Link>
                        <Button
                            size="lg"
                            variant="outline"
                            className="border-[#5a716a] text-[#5a716a] hover:bg-[#5a716a]/10 px-6 py-2 text-base w-full sm:w-auto"
                        >
                            Nous Contacter
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Section - Improved for mobile: more vertical padding and smaller on mobile */}
            <div
                ref={statsRef}
                className="absolute bottom-0 left-0 right-0 w-full py-6 md:py-8"
                style={{ transform: "translateY(50%)", opacity: 0.99 }}
            >
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-3 gap-2 md:gap-8 max-w-6xl mx-auto">
                        <div className="text-center group stat-container">
                            <div className="text-xl sm:text-2xl md:text-4xl font-bold text-[#2a5c8c] mb-1 md:mb-2 group-hover:scale-105 transition-transform duration-300">
                                <span ref={stat1Ref}>99.9%</span>
                            </div>
                            <div className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                                Disponibilité
                            </div>
                        </div>

                        <div className="text-center group stat-container">
                            <div className="text-xl sm:text-2xl md:text-4xl font-bold text-[#2a5c8c] mb-1 md:mb-2 group-hover:scale-105 transition-transform duration-300">
                                <span ref={stat2Ref}>24/7</span>
                            </div>
                            <div className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                                Support auto
                            </div>
                        </div>

                        <div className="text-center group stat-container">
                            <div className="text-xl sm:text-2xl md:text-4xl font-bold text-[#2a5c8c] mb-1 md:mb-2 group-hover:scale-105 transition-transform duration-300">
                                <span ref={stat3Ref}>+300%</span>
                            </div>
                            <div className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
                                Ventes
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

