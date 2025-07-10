"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Zap, ShieldCheck } from "lucide-react"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Image from "next/image"

// Register ScrollTrigger with GSAP
gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
    return (
        <section className="relative min-h-screen bg-primary/5 overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23000000' fillOpacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}></div>
            </div>

            {/* Dotted Background */}
            <div className="absolute inset-0 pointer-events-none z-0" style={{backgroundImage: 'radial-gradient(rgba(80, 80, 120, 0.07) 1px, transparent 1px)', backgroundSize: '28px 28px'}} />

            {/* Cards */}
            {/* Card 1 - MessageCircle */}
            <div className="absolute z-10 animate-float1 hidden md:block" style={{
                top: '8%',
                left: '10%'
            }}>
                <div className="bg-primary/20 rounded-2xl w-32 h-40 md:w-40 md:h-48 flex items-center justify-center shadow-md">
                    <MessageCircle className="w-12 h-12 md:w-16 md:h-16 text-primary" />
                </div>
            </div>

            {/* Card 2 - Bot */}
            {/* Removed */}

            {/* Card 3 - Zap */}
            <div className="absolute z-10 animate-float3 hidden md:block" style={{
                bottom: '18%',
                left: '8%'
            }}>
                <div className="bg-accent/20 rounded-2xl w-48 h-28 md:w-64 md:h-36 flex items-center justify-center shadow-md">
                    <Zap className="w-16 h-16 md:w-20 md:h-20 text-primary" />
                </div>
            </div>

            {/* Card 4 - ShieldCheck */}
            <div className="absolute z-10 animate-float4 hidden md:block" style={{
                bottom: '12%',
                right: '16%'
            }}>
                <div className="bg-primary/10 rounded-2xl w-36 h-36 md:w-44 md:h-44 flex items-center justify-center shadow-md">
                    <ShieldCheck className="w-12 h-12 md:w-16 md:h-16 text-primary" />
                </div>
            </div>

            {/* Additional cards for larger screens */}
            {/* Card 5 - MessageCircle (lg only) */}
            {/* Removed */}

            {/* Card 6 - Bot (lg only) */}
            {/* Removed */}

            {/* Central Content */}
            <div className="relative z-20 flex flex-col items-center justify-center text-center px-4 min-h-screen">
                <h1 className="text-4xl md:text-6xl font-medium text-primary mb-4">Automatisation WhatsApp</h1>
                <p className="text-lg md:text-xl text-secondary max-w-xl mb-8">La solution tout-en-un pour automatiser votre service client et booster vos ventes via WhatsApp.</p>
                <button className="bg-primary hover:bg-primary/80 text-white px-7 py-3 rounded-lg font-semibold text-base shadow transition">Commencer</button>
            </div>
        </section>
    )
}