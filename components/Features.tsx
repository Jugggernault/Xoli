'use client'
import type { ReactElement } from 'react'
import { useEffect, useState, useRef } from 'react'

export default function Features() {
  const [activeTab, setActiveTab] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  
  // Durée de chaque slide en millisecondes
  const DURATION = 5000 
  // Intervalle de mise à jour de la barre (fluidité)
  const TICK = 50 
  const FEATURES_LENGTH = 4 // Nombre total de features

  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const isTransitioning = useRef(false)

  // Animation d'apparition au chargement
  useEffect(() => {
    setIsVisible(true)
  }, [])

  // Gestion du Timer et de la Progress Bar
  useEffect(() => {
    console.log('Timer effect running for tab:', activeTab)
    
    // Reset progress and transition flag when tab changes
    setProgress(0)
    isTransitioning.current = false
    
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    // Start new timer
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + (100 / (DURATION / TICK))
        
        if (newProgress >= 100 && !isTransitioning.current) {
          // Move to next tab
          isTransitioning.current = true
          console.log('Moving from tab', activeTab, 'to next tab')
          setActiveTab((prevTab) => {
            const nextTab = (prevTab + 1) % FEATURES_LENGTH
            console.log('Next tab will be:', nextTab)
            return nextTab
          })
          return 100 // Set to 100 first, will be reset by useEffect
        }
        
        return newProgress
      })
    }, TICK)

    // Cleanup
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [activeTab]) // Only depend on activeTab

  // Gestion du clic manuel

interface Feature {
    id: number
    number: string
    title: string
    description: string
    illustration: ReactElement
}

const handleTabClick = (index: number): void => {
    setActiveTab(index)
    setProgress(0) // Reset la barre du nouveau tab
    isTransitioning.current = false
    // Le useEffect se déclenchera et relancera le timer
}

  const features = [
    {
      id: 0,
      number: "1",
      title: "Connectez WhatsApp",
      description: "Liez votre compte WhatsApp Business via notre API officielle et sécurisée en quelques clics.",
      // Illustration: Interface de chat
      illustration: (
        <div className="relative w-full h-full flex items-center justify-center p-8">
           <div className="bg-white shadow-xl rounded-2xl w-full max-w-sm p-4 space-y-3 transform transition-all duration-500 translate-y-0">
              <div className="flex items-center space-x-3 border-b border-gray-100 pb-3">
                 <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                 </div>
                 <div className="h-2 w-24 bg-gray-200 rounded"></div>
              </div>
              <div className="flex flex-col space-y-2">
                 <div className="self-start bg-gray-100 rounded-tr-lg rounded-br-lg rounded-bl-lg p-3 max-w-[80%]">
                    <div className="h-2 w-32 bg-gray-300 rounded mb-2"></div>
                    <div className="h-2 w-20 bg-gray-300 rounded"></div>
                 </div>
                 <div className="self-end bg-black text-white rounded-tl-lg rounded-br-lg rounded-bl-lg p-3 max-w-[80%]">
                    <div className="h-2 w-28 bg-gray-600 rounded mb-2"></div>
                    <div className="h-2 w-16 bg-gray-600 rounded"></div>
                 </div>
              </div>
           </div>
        </div>
      )
    },
    {
      id: 1,
      number: "2",
      title: "Entraînez l'IA (RAG)",
      description: "Importez vos PDF et FAQ. L'IA analyse instantanément vos données pour répondre comme un expert.",
      // Illustration: Document scanning
      illustration: (
        <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-32 h-40 bg-white border-2 border-gray-200 rounded-lg p-4 shadow-lg group">
                {/* Lines of text */}
                <div className="space-y-3">
                   <div className="h-2 w-full bg-muted rounded"></div>
                   <div className="h-2 w-3/4 bg-muted rounded"></div>
                   <div className="h-2 w-5/6 bg-muted rounded"></div>
                   <div className="h-2 w-full bg-muted rounded"></div>
                </div>
                {/* Scanning line animation */}
                <div className="absolute top-0 left-0 w-full h-1 bg-black shadow-[0_0_15px_rgba(0,0,0,0.3)] animate-[scan_2s_ease-in-out_infinite]"></div>
            </div>
            {/* Flying particles */}
            <div className="absolute right-[25%] top-[30%] w-2 h-2 bg-black rounded-full animate-ping"></div>
            <div className="absolute left-[25%] bottom-[30%] w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
        </div>
      )
    },
    {
      id: 2,
      number: "3",
      title: "Automatisez les flux",
      description: "Activez les réponses automatiques et laissez l'IA gérer la prise de rendez-vous sans intervention.",
      // Illustration: Flowchart / Nodes
      illustration: (
        <div className="relative w-full h-full flex items-center justify-center">
           <div className="flex flex-col items-center gap-6">
              {/* Node 1 */}
              <div className="w-40 h-12 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm z-10">
                 <div className="h-2 w-20 bg-gray-800 rounded"></div>
              </div>
              {/* Connecting line */}
              <div className="h-8 w-0.5 bg-gray-300 -my-2"></div>
              {/* Split Nodes */}
              <div className="flex gap-8 relative">
                 {/* Horizontal connector */}
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-0.5 w-[55%] h-0.5 bg-gray-300"></div>
                 <div className="w-32 h-12 bg-black text-white rounded-lg flex items-center justify-center shadow-lg transform translate-y-2">
                    <div className="h-2 w-16 bg-gray-500 rounded"></div>
                 </div>
                 <div className="w-32 h-12 bg-background border border-border rounded-lg flex items-center justify-center shadow-sm transform translate-y-2 opacity-60">
                    <div className="h-2 w-16 bg-gray-200 rounded"></div>
                 </div>
              </div>
           </div>
        </div>
      )
    },
    {
      id: 3,
      number: "4",
      title: "Analysez & Partagez",
      description: "Visualisez les performances et partagez des rapports clairs avec votre équipe.",
      // Illustration: Charts
      illustration: (
        <div className="relative w-full h-full flex items-center justify-center p-12">
           <div className="w-full h-full max-w-md bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-end space-y-4 relative overflow-hidden">
               {/* Grid lines */}
               <div className="absolute inset-0 p-6 flex flex-col justify-between opacity-10 pointer-events-none">
                  <div className="w-full h-px bg-black"></div>
                  <div className="w-full h-px bg-black"></div>
                  <div className="w-full h-px bg-black"></div>
                  <div className="w-full h-px bg-black"></div>
               </div>
               
               {/* Bars */}
               <div className="flex items-end justify-between h-32 gap-4 z-10">
                  <div className="w-full bg-gray-100 rounded-t-sm h-[40%] transition-all duration-700 delay-100"></div>
                  <div className="w-full bg-gray-200 rounded-t-sm h-[60%] transition-all duration-700 delay-200"></div>
                  <div className="w-full bg-gray-300 rounded-t-sm h-[35%] transition-all duration-700 delay-300"></div>
                  <div className="w-full bg-black rounded-t-sm h-[85%] shadow-lg transition-all duration-700 delay-400"></div>
               </div>
           </div>
        </div>
      )
    }
  ]

  return (
    <section className="w-full py-20 md:py-32 bg-background font-sans text-foreground">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        
        {/* HEADER */}
        <div className={`mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h2 className="text-4xl md:text-4xl lg:text-5xl font-bold mb-6 max-w-4xl tracking-tight">
            Une plateforme unique pour<br/>tous vos besoins.
          </h2>
        </div>

        {/* FEATURE TABS GRID */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {features.map((feature, index) => {
            const isActive = activeTab === index
            return (
              <div 
                key={feature.id}
                onClick={() => handleTabClick(index)}
                className={`
                  relative p-6 cursor-pointer group transition-all duration-300 rounded-2xl border
                  ${isActive ? 'bg-secondary border-primary shadow-lg text-secondary-foreground' : 'bg-card border-border hover:border-primary/60 text-foreground'}
                `}
              >
                {/* LA BARRE DE PROGRESSION (Instagram Reels style) */}
                <div className="absolute top-3 left-3 right-3 h-1 flex gap-1">
                  <div className="flex-1 h-full bg-border/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all ease-linear"
                      style={{ width: isActive ? `${progress}%` : (index < activeTab ? '100%' : '0%') }}
                    />
                  </div>
                </div>

                {/* Contenu de l'onglet */}
                <div className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-80'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-4 shadow-sm border
                    ${isActive ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground'}`}>
                    {feature.number}
                  </div>
                  <h3 className="text-lg font-bold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* LARGE DISPLAY AREA */}
        <div className="relative w-full aspect-video md:aspect-21/9 bg-secondary rounded-2xl overflow-hidden border border-border shadow-lg">
          
          {/* Background Grid Pattern (Optional decoration) */}
          <div className="absolute inset-0 opacity-[0.04] text-secondary-foreground" 
               style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
          </div>

          {/* Render Active Illustration */}
          {features.map((feature, index) => (
             <div
               key={feature.id}
               className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out px-4 md:px-20 py-8
                 ${activeTab === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}
               `}
             >
                {feature.illustration}
             </div>
          ))}

        </div>

      </div>

      {/* Styles personnalisés pour l'animation de scan */}
      <style jsx global>{`
        @keyframes scan {
          0%, 100% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </section>
  )
}