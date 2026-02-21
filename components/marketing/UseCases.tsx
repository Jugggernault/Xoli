"use client"

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Play, Pause } from "lucide-react"
import { cn } from "@/lib/utils"

const slides = [
  {
    id: 1,
    title: "Restaurants",
    description: "Automatisez vos réservations, menus et commandes pour offrir une expérience client fluide et augmenter votre chiffre d'affaires.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
    color: "bg-chart-1",
  },
  {
    id: 2,
    title: "E-commerce",
    description: "Gérez efficacement le suivi des commandes et les retours clients tout en garantissant la disponibilité de vos produits.",
    image: "https://images.unsplash.com/photo-1661956602116-aa6865609028?q=80&w=2064&auto=format&fit=crop",
    color: "bg-chart-2",
  },
  {
    id: 3,
    title: "Écoles",
    description: "Simplifiez les inscriptions, la gestion des frais et la communication des plannings aux étudiants et parents.",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022&auto=format&fit=crop",
    color: "bg-chart-3",
  },
  {
    id: 4,
    title: "Services",
    description: "Facilitez la prise de rendez-vous et l'émission de devis pour optimiser votre temps et satisfaire vos clients.",
    image: "https://images.unsplash.com/photo-1581578731117-104f2a412729?q=80&w=2070&auto=format&fit=crop",
    color: "bg-chart-4",
  },
  {
    id: 5,
    title: "Cliniques",
    description: "Centralisez la gestion des rendez-vous et des dossiers patients pour un service médical plus efficace et humain.",
    image: "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=2070&auto=format&fit=crop",
    color: "bg-chart-5",
  },
]

export default function UseCases() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const [isPlaying, setIsPlaying] = React.useState(true)
  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  )

  React.useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })

    const autoplay = api.plugins().autoplay
    if (!autoplay) return

    setIsPlaying(autoplay.isPlaying())

    const onPlay = () => setIsPlaying(true)
    const onStop = () => setIsPlaying(false)

    api.on("autoplay:play", onPlay)
    api.on("autoplay:stop", onStop)

    return () => {
        api.off("autoplay:play", onPlay)
        api.off("autoplay:stop", onStop)
    }
  }, [api])

  const togglePlay = () => {
    if (!api) return
    const autoplay = api.plugins().autoplay
    if (!autoplay) return

    if (autoplay.isPlaying()) {
      autoplay.stop()
      setIsPlaying(false)
    } else {
      autoplay.play()
      setIsPlaying(true)
    }
  }

  const scrollTo = (index: number) => {
    if (!api) return 
    api.scrollTo(index)
  }

  return (
    <section className="py-24 bg-background overflow-hidden">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-start text-left space-y-4 mb-12 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
            Conçu pour les entreprises locales
          </h2>
          <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Xoli s’adapte à votre activité avec des solutions sur mesure.
          </p>
        </div>

        <div className="relative group">
          <Carousel
            setApi={setApi}
            plugins={[plugin.current]}
            className="w-full"
            opts={{
              loop: true,
              align: "start",
            }}
          >
            <CarouselContent className="-ml-4">
              {slides.map((slide, index) => (
                <CarouselItem key={index} className="pl-4 basis-[85%] md:basis-2/3 lg:basis-3/4 xl:basis-4/5 pt-4">
                  <div 
                    className={cn(
                      "relative overflow-hidden rounded-[2.5rem] h-150 md:h-187.5 transition-all duration-500 ease-in-out group-hover:brightness-90 hover:brightness-100!",
                        slide.color
                    )}
                  >
                    {/* Background Image */}
                    <div 
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
                      style={{ backgroundImage: `url(${slide.image})` }}
                    />
                    
                    {/* Overlay Gradient with primary colors */}
                    <div className={cn("absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent")} />

                    <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end h-full text-foreground">
                      <div className="max-w-xl space-y-4 transition-all duration-500 transform translate-y-0 opacity-100">
                        <div className="inline-flex items-center rounded-full border border-border bg-background/50 backdrop-blur-md px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {slide.title}
                        </div>
                        <p className="text-lg md:text-2xl lg:text-3xl font-medium leading-tight text-white drop-shadow-md">
                            {slide.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            
            {/* Custom Controls - Bottom Left below Carousel */}
            <div className="flex items-center justify-start gap-4 mt-8 pl-4">
                 <div className="flex items-center gap-2 bg-muted/50 backdrop-blur-md rounded-full px-4 py-2 border border-border">
                      {/* Dots */}
                      <div className="flex gap-1.5 items-center">
                          {slides.map((_, idx) => (
                              <button
                              key={idx}
                              onClick={(e) => { e.stopPropagation(); scrollTo(idx); }}
                              className={cn(
                                  "h-1.5 rounded-full transition-all duration-300",
                                  current === idx 
                                  ? "w-6 bg-primary" 
                                  : "w-1.5 bg-primary/20 hover:bg-primary/40"
                              )}
                              aria-label={`Go to slide ${idx + 1}`}
                              />
                          ))}
                      </div>
                      
                      {/* Divider */}
                      <div className="w-px h-3 bg-border mx-2" />

                      {/* Play Key */}
                      <button
                          onClick={(e) => {
                              e.stopPropagation();
                              togglePlay();
                          }}
                          className="flex items-center justify-center transition-colors group/play"
                      >
                          {isPlaying ? (
                              <Pause className="size-3.5 fill-primary text-primary opacity-70 group-hover/play:opacity-100" />
                          ) : (
                              <Play className="size-3.5 fill-primary text-primary opacity-70 group-hover/play:opacity-100 ml-0.5" />
                          )}
                      </button>
                 </div>
            </div>
          </Carousel>
        </div>
      </div>
    </section>
  )
}
