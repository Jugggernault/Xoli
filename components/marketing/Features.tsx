import { MessageCircle, Database, Ticket, Send, FileText, Loader2, Users, ChevronLeft, Video, Phone, CheckCheck, ExternalLink, Plus, Smile, Mic, Wifi, Battery, Link as LinkIcon } from "lucide-react"
import Image from "next/image"

const features = [
    {
        icon: MessageCircle,
        title: "Support WhatsApp Automatisé",
        description: "Gérez vos conversations client automatiquement grâce à un agent IA directement intégré à WhatsApp.",
    },
    {
        icon: Database,
        title: "Base de Connaissances Vectorielle",
        description: "Synchronisez vos documents pour que l'agent réponde avec précision en fonction de votre contexte métier.",
    },
    {
        icon: Ticket,
        title: "Gestion des Tickets et Escalade",
        description: "Transférez intelligemment les cas complexes vers votre équipe humaine via un système de tickets intégré.",
    },
    {
        icon: Send,
        title: "Campagnes et Broadcasts",
        description: "Envoyez des messages proactifs, des relances et des alertes textuelles ciblées à votre base de clients.",
    },
]

export default function Features() {
    return (
        <section id="features" className="bg-[#fcfcfc] dark:bg-background py-24 md:py-32 overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 lg:px-16 grid lg:grid-cols-[1fr_1.3fr] gap-16 lg:gap-12 items-center">
                
                {/* Left: Text Content */}
                <div className="flex flex-col gap-8 max-w-md">
                    <div className="flex flex-col gap-5">
                        <h2 className="text-4xl md:text-[42px] font-semibold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                            Entreprise intelligente,<br />
                            Vie sereine
                        </h2>
                        <p className="text-[16px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium mt-1">
                            Transformez votre espace de travail avec une technologie intelligente qui s'adapte à votre style de vie et améliore vos expériences quotidiennes.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-y-8 mt-2">
                        {features.slice(0, 3).map((feature) => (
                            <div key={feature.title} className="flex gap-4 items-start">
                                <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700 shadow-sm">
                                    <feature.icon className="size-4" strokeWidth={2} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
                                    <p className="text-[14px] leading-relaxed text-slate-500 dark:text-slate-400">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Mockups */}
                <div className="w-full mt-10 lg:mt-0 flex items-center justify-center lg:justify-end">
                    
                    {/* Container bounding box for the flex mockup composition */}
                    <div className="flex flex-row gap-6 items-start w-fit lg:mr-0 xl:mr-8 scale-[0.85] sm:scale-100 origin-center lg:origin-right">
                        
                        {/* Left Column (Stacked Cards) */}
                        <div className="flex flex-col gap-6 items-end">
                            {/* Mockup 1: Top Left Card (Landscape) */}
                            <div className="w-[340px] h-[210px] bg-white dark:bg-slate-950 rounded-2xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden">
                                <div className="border-b border-slate-100 dark:border-slate-800 p-4 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 rounded-lg">
                                            <Database className="w-4 h-4" />
                                        </div>
                                        <span className="font-semibold text-[13px] text-slate-800 dark:text-slate-200">Base de Connaissances</span>
                                    </div>
                                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">Synchronisé</span>
                                </div>
                                <div className="p-4 flex-1 flex flex-col gap-4 justify-center">
                                    {/* Item 1 */}
                                    <div className="flex items-center gap-3">
                                        <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded shrink-0">
                                            <FileText className="w-4 h-4 text-slate-500" />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-1.5">
                                            <div className="flex justify-between items-center text-[12px]">
                                                <span className="font-medium text-slate-700 dark:text-slate-300">politique_retours.pdf</span>
                                                <span className="text-slate-400 font-medium">100%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-500 w-full rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Item 2 */}
                                    <div className="flex items-center gap-3">
                                        <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded shrink-0">
                                            <LinkIcon className="w-4 h-4 text-slate-500" />
                                        </div>
                                        <div className="flex-1 flex flex-col gap-1.5">
                                            <div className="flex justify-between items-center text-[12px]">
                                                <span className="font-medium text-slate-700 dark:text-slate-300">FAQ Zendesk (API)</span>
                                                <span className="text-blue-500 font-medium flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Sync</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-blue-500 w-[60%] rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Mockup 2: Bottom Left Card (Portrait) */}
                            <div className="w-[280px] h-[390px] bg-white dark:bg-slate-950 rounded-2xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden">
                                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                                    <div className="flex items-center gap-2">
                                        <Send className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                                        <span className="font-semibold text-[13px] text-slate-800 dark:text-slate-200">Campagne WhatsApp</span>
                                    </div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                </div>
                                <div className="p-4 flex flex-col gap-5 flex-1 bg-white dark:bg-slate-950">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Audience</label>
                                        <div className="flex items-center justify-between bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl p-2.5 text-[12px] text-slate-700 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                <span className="font-medium">Clients VIP réguliers</span>
                                            </div>
                                            <span className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-bold">850</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col gap-1.5 flex-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Aperçu du message</label>
                                        <div className="flex-1 bg-[#EFEAE2] dark:bg-[#0B141A] rounded-xl p-3 border border-slate-200/50 dark:border-[#202C33] flex flex-col justify-center relative overflow-hidden">
                                            {/* WhatsApp pattern bg */}
                                            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] bg-[url('https://static.whatsapp.net/rsrc.php/v3/yl/r/r_QNEW3164M.png')] bg-repeat pointer-events-none" />
                                            
                                            <div className="bg-white dark:bg-[#202C33] rounded-xl rounded-tl-sm p-3 shadow-sm flex flex-col gap-2 relative z-10">
                                                <p className="text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                                                    🎉 <span className="font-bold">Vente Flash Exclusive!</span><br/><br/>
                                                    Bonjour {"{prénom}"}, profitez de -30% sur toute la boutique avec votre code de fidélité VIP.
                                                </p>
                                                <div className="mt-1 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex flex-col gap-1.5">
                                                    <div className="text-center text-[#00A884] font-medium text-[11px] bg-[#F0F2F5] dark:bg-[#182229] rounded-md py-1.5">Profiter de l'offre</div>
                                                    <div className="text-center text-[#00A884] font-medium text-[11px] bg-[#F0F2F5] dark:bg-[#182229] rounded-md py-1.5">Se désabonner</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-1">
                                        <button className="w-full bg-[#00A884] hover:bg-[#008f6f] text-white font-semibold text-[13px] py-2.5 rounded-xl shadow-[0_2px_10px_-4px_rgba(0,168,132,0.5)] transition-all flex items-center justify-center gap-2">
                                            <Send className="w-3.5 h-3.5" />
                                            Envoyer la campagne
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mockup 3: Main Phone Right */}
                        <div className="w-[290px] h-[624px] bg-transparent rounded-[40px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.12)] flex flex-col items-center justify-center relative overflow-hidden">
                            {/* Content Area (Screenshot) */}
                            <div className="w-full h-full relative">
                                <Image
                                    src="/demo.png"
                                    alt="WhatsApp Flow Screenshot"
                                    fill
                                    className="object-contain"
                                    priority
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    )
}
