"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Zap, ShieldCheck } from "lucide-react"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Image from "next/image"
import Link from "next/link"

// Register ScrollTrigger with GSAP
gsap.registerPlugin(ScrollTrigger);

import { useEffect, useRef } from "react";

export function HeroSection() {
    const card1Ref = useRef(null);
    const heroRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Animation de la carte flottante
            gsap.to(card1Ref.current, {
                y: "-=20",
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                duration: 3,
            });

            // Animation du masque de transition au scroll
            if (heroRef.current) {
                gsap.fromTo(heroRef.current, 
                    { 
                        maskImage: 'linear-gradient(to bottom, black 100%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to bottom, black 100%, transparent 100%)',
                    },
                    {
                        scrollTrigger: {
                            trigger: heroRef.current,
                            start: "top top",
                            end: "bottom center",
                            scrub: 1,
                        },
                        ease: "none",
                        maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
                    }
                );
            }
        });
        return () => ctx.revert();
    }, []);
    return (
        <section className="relative min-h-screen overflow-hidden flex items-center justify-center">
            {/* Video Background */}
            <div 
                ref={heroRef} 
                className="absolute inset-0 z-0"
            >
                <video autoPlay loop muted playsInline className="w-full h-full object-cover">
                    <source src="/videos/abstract-bg.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-b from-purple-900/70 to-blue-900/80"></div>
            </div>

            {/* Floating Particles */}
            <div className="absolute inset-0 z-1" id="particles-js"></div>

            {/* Animated Cards with 3D effect */}
            <div className="absolute z-10 hidden md:block" style={{
                top: '10%',
                left: '5%',
                transform: 'rotateY(15deg)'
            }}>
                                                                <div ref={card1Ref} className="bg-gradient-to-br from-purple-600/30 to-blue-500/30 backdrop-blur-sm rounded-2xl w-40 h-48 flex items-center justify-center shadow-2xl border border-white/10">
                    <MessageCircle className="w-16 h-16 text-white" />
                </div>
            </div>

            {/* Card 3 - Zap */}
            <div className="absolute z-10 hidden md:block" style={{
                bottom: '18%',
                left: '8%',
                transform: 'rotateY(15deg)'
            }}>
                <div className="bg-gradient-to-br from-purple-600/30 to-blue-500/30 backdrop-blur-sm rounded-2xl w-64 h-36 flex items-center justify-center shadow-2xl border border-white/10 animate-float3">
                    <Zap className="w-20 h-20 text-white" />
                </div>
            </div>

            {/* Card 4 - ShieldCheck */}
            <div className="absolute z-10 hidden md:block" style={{
                bottom: '12%',
                right: '16%',
                transform: 'rotateY(15deg)'
            }}>
                                <div className="bg-gradient-to-br from-purple-600/30 to-blue-500/30 backdrop-blur-sm rounded-2xl w-44 h-44 flex items-center justify-center shadow-2xl border border-white/10 animate-float4">
                    <ShieldCheck className="w-16 h-16 text-white" />
                </div>
            </div>

            {/* Central Content with Text Animation */}
            <div className="relative z-20 text-center px-4 max-w-4xl">
                <h1 className="text-5xl md:text-8xl font-extrabold mb-6">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500">
                        Automatisation WhatsApp
                    </span>
                </h1>
                
                <p className="text-xl md:text-2xl text-blue-100 max-w-2xl mx-auto mb-10">
                    La solution tout-en-un pour automatiser votre service client et booster vos ventes via WhatsApp.
                </p>
                
                <Link href="/signup">
                    <Button className="group relative bg-gradient-to-r from-amber-500 to-orange-600 text-white px-10 py-5 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-amber-500/30 transition-all duration-500 hover:-translate-y-1">
                        <span className="relative z-10">Commencer</span>
                        <span className="absolute inset-0 bg-gradient-to-r from-amber-600 to-orange-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                        <span className="absolute -inset-2 bg-amber-400/30 blur-lg group-hover:blur-xl transition-all duration-500"></span>
                    </Button>
                </Link>
            </div>


        </section>
    )
}