"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle, Bot, BarChart3, Users, Settings, Bell, Star, TrendingUp, Zap, PieChart, Database, ShieldCheck } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white" />

            {/* Floating Elements - Strategic placement for better space utilization */}
            {/* Left Side Elements */}
            <div className="absolute top-[10%] left-[5%] w-16 h-16 bg-[#2a5c8c]/10 rounded-full flex items-center justify-center transition-all  shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float1">
                <MessageCircle className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="absolute top-[25%] left-[15%] w-12 h-12 bg-[#5a716a]/10 rounded-full flex items-center justify-center transition-all  shadow-[0_3px_10px_rgba(90,113,106,0.12)] animate-float2">
                <Settings className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="absolute bottom-[30%] left-[8%] w-14 h-14 bg-[#2a5c8c]/10 rounded-lg flex items-center justify-center transition-all  shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float3">
                <BarChart3 className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="absolute bottom-[15%] left-[20%] w-10 h-10 bg-[#5a716a]/10 rounded-full flex items-center justify-center transition-all  shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float4">
                <Database className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Right Side Elements */}
            <div className="absolute top-[15%] right-[8%] w-14 h-14 bg-[#2a5c8c]/10 rounded-lg flex items-center justify-center transition-all  shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float5">
                <Bot className="w-7 h-7 text-[#2a5c8c]" />
            </div>

            <div className="absolute top-[35%] right-[18%] w-12 h-12 bg-[#5a716a]/10 rounded-full flex items-center justify-center transition-all shadow-[0_3px_10px_rgba(90,113,106,0.12)] animate-float6">
                <Bell className="w-6 h-6 text-[#5a716a]" />
            </div>

            <div className="absolute bottom-[25%] right-[5%] w-16 h-16 bg-[#2a5c8c]/10 rounded-full flex items-center justify-center transition-all shadow-[0_4px_12px_rgba(42,92,140,0.15)] animate-float7">
                <Users className="w-8 h-8 text-[#2a5c8c]" />
            </div>

            <div className="absolute bottom-[10%] right-[15%] w-10 h-10 bg-[#5a716a]/10 rounded-lg flex items-center justify-center transition-all shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float8">
                <Star className="w-5 h-5 text-[#5a716a]" />
            </div>

            {/* Top and Bottom Center Elements */}
            <div className="absolute top-[8%] left-[40%] w-8 h-8 bg-[#2a5c8c]/20 rounded-full flex items-center justify-center transition-all shadow-[0_3px_8px_rgba(42,92,140,0.15)] animate-float1">
                <TrendingUp className="w-4 h-4 text-[#2a5c8c]" />
            </div>

            <div className="absolute top-[20%] right-[40%] w-10 h-10 bg-[#5a716a]/15 rounded-lg flex items-center justify-center transition-all shadow-[0_3px_8px_rgba(90,113,106,0.12)] animate-float2">
                <ShieldCheck className="w-5 h-5 text-[#5a716a]" />
            </div>

            <div className="absolute bottom-[18%] left-[45%] w-9 h-9 bg-[#2a5c8c]/15 rounded-lg flex items-center justify-center transition-all shadow-[0_3px_8px_rgba(42,92,140,0.15)] animate-float3">
                <PieChart className="w-5 h-5 text-[#2a5c8c]" />
            </div>

            <div className="absolute bottom-[8%] right-[35%] w-7 h-7 bg-[#5a716a]/20 rounded-full flex items-center justify-center transition-all shadow-[0_2px_6px_rgba(90,113,106,0.12)] animate-float4">
                <Zap className="w-4 h-4 text-[#5a716a]" />
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex items-center justify-center ">
                <div className="text-center flex flex-col gap-7 max-w-3xl mx-auto transform scale-100 transition-all duration-700">
                    <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight animate-content">
                        Automatisez vos conversations <span className="text-[#2a5c8c]">WhatsApp</span>
                    </h1>

                    <p className="text-base md:text-lg text-gray-600 mb-6 max-w-xl mx-auto animate-content">
                        La solution tout-en-un pour automatiser votre service client et booster vos ventes via WhatsApp.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/signup">
                            <Button size="lg" className="bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white px-6 py-2 text-base">
                                Commencer Gratuitement →
                            </Button>
                        </Link>
                        <Button
                            size="lg"
                            variant="outline"
                            className="border-[#5a716a] text-[#5a716a] hover:bg-[#5a716a]/10 px-6 py-2 text-base"
                        >
                            Nous Contacter
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    )
}