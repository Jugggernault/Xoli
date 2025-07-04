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
        <section ref={containerRef} className="px-8 md:px-12 lg:px-16 relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Enhanced Background with Gradient Mesh */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50" />
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-50/30 via-blue-50/50 to-indigo-100/30" />
            <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-blue-100/20 to-indigo-200/30" />
            
            {/* Stylized Gradient Background Elements */}
            <div className="absolute inset-0">
                {/* Primary Gradient Orbs */}
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-br from-blue-400/20 via-indigo-500/15 to-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-tl from-purple-400/20 via-blue-500/15 to-cyan-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-400/15 via-blue-500/10 to-cyan-400/15 rounded-full blur-3xl animate-pulse" style={{animationDelay: '4s'}}></div>
                </div>

                {/* Secondary Gradient Layers */}
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-1/4 w-72 h-72 bg-gradient-to-br from-blue-300/10 to-indigo-400/8 rounded-full blur-2xl animate-pulse" style={{animationDelay: '1s'}}></div>
                    <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gradient-to-tl from-purple-300/10 to-blue-400/8 rounded-full blur-2xl animate-pulse" style={{animationDelay: '3s'}}></div>
                    <div className="absolute top-1/3 right-0 w-48 h-48 bg-gradient-to-bl from-cyan-300/10 to-indigo-400/8 rounded-full blur-2xl animate-pulse" style={{animationDelay: '5s'}}></div>
                    <div className="absolute bottom-1/3 left-0 w-56 h-56 bg-gradient-to-tr from-indigo-300/10 to-purple-400/8 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2.5s'}}></div>
                </div>

                {/* Accent Gradient Lines */}
                <div className="absolute inset-0">
                    <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent"></div>
                    <div className="absolute top-3/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-400/20 to-transparent"></div>
                    <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-indigo-400/20 to-transparent"></div>
                    <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent"></div>
                </div>

                {/* Radial Gradients for Depth */}
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-radial-gradient from-blue-400/5 via-transparent to-transparent"></div>
                    <div className="absolute bottom-0 right-0 w-full h-full bg-radial-gradient from-purple-400/5 via-transparent to-transparent"></div>
                </div>

                {/* Mesh Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5"></div>
            </div>

            {/* Main Content */}
            <div className="container px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center justify-center">
                <div className="text-center flex flex-col gap-4 md:gap-7 max-w-4xl mx-auto">
                    <h1 ref={headerRef} className="text-2xl md:text-4xl lg:text-5xl font-semibold text-gray-900 leading-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text">
                        Automatisez vos conversations{" "}
                        <span className="bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] bg-clip-text text-transparent relative">
                            WhatsApp
                            <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] rounded-full opacity-30"></div>
                        </span>
                    </h1>

                    <p ref={paragraphRef} className="text-base md:text-xl font-bold text-gray-600 mb-2 md:mb-2 max-w-2xl mx-auto leading-relaxed">
                        La solution tout-en-un pour automatiser votre service client et{" "}
                        <span className="font-semibold text-[#2a5c8c]">booster vos ventes</span> via WhatsApp.
                    </p>

                    <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-4 mb-8 justify-center">
                        <Link href="/signup">
                            <Button size="lg" className="bg-gradient-to-r from-[#2a5c8c] to-[#3d7cb8] hover:from-[#245280] hover:to-[#356ba5] text-white px-8 py-3 text-lg w-full sm:w-auto rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group border-0">
                                Commencer
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Button
                            size="lg"
                            variant="outline"
                            className="text-[#5a716a] hover:bg-[#5a716a] hover:text-white px-8 py-3 text-lg w-full sm:w-auto rounded-xl backdrop-blur-sm bg-white/50 shadow-lg hover:shadow-xl transition-all duration-300 group"
                            onClick={() => setVideoPlaying(!videoPlaying)}
                        >
                            <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                            Voir la démo
                        </Button>
                    </div>

                    {/* Quick Features 
                    <div ref={featuresRef} className="flex flex-wrap gap-4 md:gap-6 max-w-3xl">
                        {[
                            { icon: MessageCircle, text: "Réponses instantanées" },
                            { icon: Bot, text: "IA conversationnelle" },
                            { icon: BarChart3, text: "Analytics avancés" },
                            { icon: ShieldCheck, text: "100% sécurisé" }
                        ].map((feature, index) => (
                            <div key={index} className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-lg px-4 py-2 shadow-sm border border-white/10 hover:hover:scale-105 transition-all duration-300">
                                <feature.icon className="w-4 h-4 text-[#2a5c8c]" />
                                <span className="text-sm font-medium text-gray-700">{feature.text}</span>
                            </div>
                        ))}
                    </div>*/}   
                </div>
            </div>

            <style jsx>{`
                .bg-radial-gradient {
                    background: radial-gradient(circle, var(--tw-gradient-stops));
                }
            `}</style>
        </section>
    )
}