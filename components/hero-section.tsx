"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Users, Settings, Bell, Star, TrendingUp, Zap, PieChart, Database, ShieldCheck, Play, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Image from "next/image"

// Register ScrollTrigger with GSAP
gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
    return (
        <section className="relative min-h-screen bg-primary/5 overflow-hidden">
            {/* Dotted Background */}
            <div className="absolute inset-0 pointer-events-none z-0" style={{backgroundImage: 'radial-gradient(rgba(80, 80, 120, 0.07) 1px, transparent 1px)', backgroundSize: '28px 28px'}} />

            {/* Cards */}
            <div className="absolute z-10 animate-float1" style={{top: '8%', left: '10%'}}>
                <div className="bg-primary/20 rounded-2xl w-56 h-72 flex items-center justify-center shadow-md">
                    <MessageCircle className="w-24 h-24 text-primary" />
                </div>
            </div>
            <div className="absolute z-10 animate-float2" style={{top: '15%', right: '12%'}}>
                <div className="bg-secondary/20 rounded-2xl w-48 h-64 flex items-center justify-center shadow-md">
                    <Bot className="w-20 h-20 text-secondary" />
                </div>
                </div>
            <div className="absolute z-10 animate-float3" style={{bottom: '18%', left: '8%'}}>
                <div className="bg-accent/20 rounded-2xl w-96 h-56 flex items-center justify-center shadow-md">
                    <Zap className="w-28 h-28 text-primary" />
                </div>
            </div>
            <div className="absolute z-10 animate-float4" style={{bottom: '12%', right: '16%'}}>
                <div className="bg-primary/10 rounded-2xl w-64 h-64 flex items-center justify-center shadow-md">
                    <ShieldCheck className="w-24 h-24 text-primary" />
                </div>
            </div>

            {/* Central Content */}
            <div className="relative z-20 flex flex-col items-center justify-center text-center px-4 min-h-screen">
                <h1 className="text-4xl md:text-6xl font-medium text-primary mb-4">Automatisation WhatsApp</h1>
                <p className="text-lg md:text-xl text-secondary max-w-xl mb-8">La solution tout-en-un pour automatiser votre service client et booster vos ventes via WhatsApp.</p>
                <button className="bg-primary hover:bg-primary/80 text-white px-7 py-3 rounded-lg font-semibold text-base shadow transition">Commencer</button>
            </div>
        </section>
    )
}