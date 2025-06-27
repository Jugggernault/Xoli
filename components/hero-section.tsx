"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Users, Settings, Bell, Star, TrendingUp, Zap, PieChart, Database, ShieldCheck, Play, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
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
    const badgeRef = useRef(null);
    const featuresRef = useRef(null);
    const [videoPlaying, setVideoPlaying] = useState(false);

    useGSAP(() => {
        // Badge animation
        gsap.from(badgeRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.1
        });

        // Main text animations - these work well across devices
        gsap.from(headerRef.current, {
            y: 50,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.3
        });

        gsap.from(paragraphRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.6
        });

        gsap.from(buttonsRef.current, {
            y: 30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.9
        });

        gsap.from(featuresRef.current, {
            y: 20,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 1.2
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
            {/* Enhanced Background with Gradient Mesh */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-slate-50 to-white" />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-50/30 to-transparent" />

            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-[#2a5c8c]/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-l from-[#5a716a]/10 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
            </div>

            {/* Floating Elements - Hidden on mobile devices */}

            {/* Left Side Elements */}
            <div className="hidden md:flex absolute top-[10%] left-[5%] w-16 h-16 bg-white/80 backdrop-blur-sm rounded-2xl items-center justify-center transition-all shadow-[0_8px_32px_rgba(42,92,140,0.12)] animate-float1 hover:shadow-[0_12px_40px_rgba(42,92,140,0.18)] hover:scale-110 border border-white/20">
                <MessageCircle className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute top-[25%] left-[15%] w-12 h-12 bg-white/70 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_6px_24px_rgba(90,113,106,0.12)] animate-float2 hover:shadow-[0_8px_32px_rgba(90,113,106,0.18)] hover:scale-110 border border-white/20">
                <Settings className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="hidden md:flex absolute bottom-[30%] left-[8%] w-14 h-14 bg-white/80 backdrop-blur-sm rounded-2xl items-center justify-center transition-all shadow-[0_8px_32px_rgba(42,92,140,0.12)] animate-float3 hover:shadow-[0_12px_40px_rgba(42,92,140,0.18)] hover:scale-110 border border-white/20">
                <BarChart3 className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute bottom-[15%] left-[20%] w-10 h-10 bg-white/70 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_6px_24px_rgba(90,113,106,0.12)] animate-float4 hover:shadow-[0_8px_32px_rgba(90,113,106,0.18)] hover:scale-110 border border-white/20">
                <Database className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Right Side Elements */}
            <div className="hidden md:flex absolute top-[15%] right-[8%] w-14 h-14 bg-white/80 backdrop-blur-sm rounded-2xl items-center justify-center transition-all shadow-[0_8px_32px_rgba(42,92,140,0.12)] animate-float5 hover:shadow-[0_12px_40px_rgba(42,92,140,0.18)] hover:scale-110 border border-white/20">
                <Bot className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute top-[35%] right-[18%] w-12 h-12 bg-white/70 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_6px_24px_rgba(90,113,106,0.12)] animate-float6 hover:shadow-[0_8px_32px_rgba(90,113,106,0.18)] hover:scale-110 border border-white/20">
                <Bell className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="hidden md:flex absolute bottom-[25%] right-[5%] w-16 h-16 bg-white/80 backdrop-blur-sm rounded-2xl items-center justify-center transition-all shadow-[0_8px_32px_rgba(42,92,140,0.12)] animate-float7 hover:shadow-[0_12px_40px_rgba(42,92,140,0.18)] hover:scale-110 border border-white/20">
                <Users className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="hidden md:flex absolute bottom-[10%] right-[15%] w-10 h-10 bg-white/70 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_6px_24px_rgba(90,113,106,0.12)] animate-float8 hover:shadow-[0_8px_32px_rgba(90,113,106,0.18)] hover:scale-110 border border-white/20">
                <Star className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Top and Bottom Center Elements - Show fewer elements on tablet */}
            <div className="hidden lg:flex absolute top-[8%] left-[40%] w-8 h-8 bg-white/60 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_4px_16px_rgba(42,92,140,0.12)] animate-float1 hover:scale-110 border border-white/20">
                <TrendingUp className="w-4 h-4 text-[#2a5c8c]" />
            </div>

            <div className="hidden lg:flex absolute top-[20%] right-[40%] w-10 h-10 bg-white/60 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_4px_16px_rgba(90,113,106,0.12)] animate-float2 hover:scale-110 border border-white/20">
                <ShieldCheck className="w-5 h-5 text-[#5a716a]" />
            </div>

            <div className="hidden lg:flex absolute bottom-[18%] left-[45%] w-9 h-9 bg-white/60 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_4px_16px_rgba(42,92,140,0.12)] animate-float3 hover:scale-110 border border-white/20">
                <PieChart className="w-5 h-5 text-[#2a5c8c]" />
            </div>

            <div className="hidden lg:flex absolute bottom-[8%] right-[35%] w-7 h-7 bg-white/60 backdrop-blur-sm rounded-xl items-center justify-center transition-all shadow-[0_4px_16px_rgba(90,113,106,0.12)] animate-float4 hover:scale-110 border border-white/20">
                <Zap className="w-4 h-4 text-[#5a716a]" />
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center">
                <div className="text-center flex flex-col gap-4 md:gap-7 max-w-4xl mx-auto">
                    <h1 ref={headerRef} className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text">
                        Automatisez vos conversations{" "}
                        <span className="bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] bg-clip-text text-transparent relative">
                            WhatsApp
                            <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] rounded-full opacity-30"></div>
                        </span>
                    </h1>

                    <p ref={paragraphRef} className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 max-w-2xl mx-auto leading-relaxed">
                        La solution tout-en-un pour automatiser votre service client et{" "}
                        <span className="font-semibold text-[#2a5c8c]">booster vos ventes</span> via WhatsApp.
                    </p>

                    <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                        <Link href="/signup">
                            <Button size="lg" className="bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] hover:from-[#245280] hover:to-[#356ba5] text-white px-8 py-3 text-lg w-full sm:w-auto rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group border-0">
                                Commencer Gratuitement
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Button
                            size="lg"
                            variant="outline"
                            className="border-2 border-[#5a716a] text-[#5a716a] hover:bg-[#5a716a] hover:text-white px-8 py-3 text-lg w-full sm:w-auto rounded-xl backdrop-blur-sm bg-white/50 shadow-lg hover:shadow-xl transition-all duration-300 group"
                            onClick={() => setVideoPlaying(!videoPlaying)}
                        >
                            <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                            Voir la démo
                        </Button>
                    </div>

                    {/* Quick Features */}
                    <div ref={featuresRef} className="flex flex-wrap justify-center gap-4 md:gap-6 max-w-3xl mx-auto">
                        {[
                            { icon: MessageCircle, text: "Réponses instantanées" },
                            { icon: Bot, text: "IA conversationnelle" },
                            { icon: BarChart3, text: "Analytics avancés" },
                            { icon: ShieldCheck, text: "100% sécurisé" }
                        ].map((feature, index) => (
                            <div key={index} className="flex items-center gap-2 bg-white/60 backdrop-blur-sm rounded-lg px-4 py-2 shadow-sm border border-white/30 hover:shadow-md hover:scale-105 transition-all duration-300">
                                <feature.icon className="w-4 h-4 text-[#2a5c8c]" />
                                <span className="text-sm font-medium text-gray-700">{feature.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes float1 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-10px) rotate(1deg); }
                }
                @keyframes float2 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-15px) rotate(-1deg); }
                }
                @keyframes float3 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-8px) rotate(1deg); }
                }
                @keyframes float4 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-12px) rotate(-1deg); }
                }
                @keyframes float5 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-9px) rotate(1deg); }
                }
                @keyframes float6 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-14px) rotate(-1deg); }
                }
                @keyframes float7 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-11px) rotate(1deg); }
                }
                @keyframes float8 {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-13px) rotate(-1deg); }
                }
                .animate-float1 { animation: float1 6s ease-in-out infinite; }
                .animate-float2 { animation: float2 7s ease-in-out infinite 1s; }
                .animate-float3 { animation: float3 8s ease-in-out infinite 2s; }
                .animate-float4 { animation: float4 7.5s ease-in-out infinite 1.5s; }
                .animate-float5 { animation: float5 6.5s ease-in-out infinite 0.5s; }
                .animate-float6 { animation: float6 8.5s ease-in-out infinite 2.5s; }
                .animate-float7 { animation: float7 7s ease-in-out infinite 3s; }
                .animate-float8 { animation: float8 6s ease-in-out infinite 3.5s; }
            `}</style>
        </section>
    )
}