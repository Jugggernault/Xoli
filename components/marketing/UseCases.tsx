"use client"

import * as React from "react"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"
import { UtensilsCrossed, ShoppingBag, Stethoscope, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

gsap.registerPlugin(Flip, useGSAP)

const cases = [
  {
    id: "restaurants",
    title: "Restaurants",
    icon: UtensilsCrossed,
    description: "Réservations, menus et commandes automatisés pour une expérience fluide.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    icon: ShoppingBag,
    description: "Suivi des commandes et retours clients gérés sans friction.",
    image: "https://images.unsplash.com/photo-1661956602116-aa6865609028?q=80&w=2064&auto=format&fit=crop",
  },
  {
    id: "services",
    title: "Services",
    icon: Wrench,
    description: "Prise de rendez-vous et émission de devis simplifiés à la demande.",
    image: "https://images.unsplash.com/photo-1581578731117-104f2a412729?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "cliniques",
    title: "Cliniques",
    icon: Stethoscope,
    description: "Rendez-vous et dossiers patients centralisés pour un soin humain.",
    image: "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?q=80&w=2070&auto=format&fit=crop",
  },
]

// Two blob paths with identical command structure (M, 4×C, Z) for free GSAP interpolation.
// Both: M x y C x1 y1 x2 y2 x y  × 4  Z
const BLOB_REST = "M 12 2 C 17.5 2 22 6.5 22 12 C 22 17.5 17.5 22 12 22 C 6.5 22 2 17.5 2 12 C 2 6.5 6.5 2 12 2 Z"
const BLOB_HOVER = "M 13 1 C 20 1.5 23.5 6.5 22.5 13 C 21.5 19.5 17 24 11 22.5 C 5 21 0 16 1.5 10 C 3 4 6 0.5 13 1 Z"

// Per-card organic rotation (deg) — set via GSAP so hover transforms compose cleanly
const cardRotations = [-2, 1.5, -0.8, 1.8]

type UseCase = typeof cases[0]

// ── Desktop card with GSAP-powered expand + SVG blob morph ──────────────────
function DesktopCard({
  useCase,
  active,
  onActivate,
  align = "left",
  rotation = 0,
}: {
  useCase: UseCase
  active: boolean
  onActivate: () => void
  align?: "left" | "right"
  rotation?: number
}) {
  const Icon = useCase.icon
  const cardRef = React.useRef<HTMLDivElement>(null)
  const descRef = React.useRef<HTMLParagraphElement>(null)
  const blobRef = React.useRef<SVGPathElement>(null)
  const expandedRef = React.useRef(false)

  const { contextSafe } = useGSAP({ scope: cardRef })

  // Initialise: description starts collapsed (height 0), card set at its organic rotation
  useGSAP(() => {
    if (descRef.current) {
      gsap.set(descRef.current, { height: 0, opacity: 0, overflow: "hidden" })
    }
    gsap.set(cardRef.current, { rotation })
  }, { scope: cardRef })

  const expand = contextSafe(() => {
    if (expandedRef.current) return
    expandedRef.current = true
    onActivate()

    // Lift and breathe — rotation is preserved by GSAP's internal transform compositing
    gsap.to(cardRef.current, { y: -6, scale: 1.03, duration: 0.3, ease: "power2.out", overwrite: "auto" })

    // Morph blob to organic shape
    gsap.to(blobRef.current, {
      attr: { d: BLOB_HOVER },
      duration: 0.5,
      ease: "power2.out",
      overwrite: true,
    })

    // Expand description to natural height
    gsap.to(descRef.current, {
      height: "auto",
      opacity: 1,
      duration: 0.38,
      ease: "power2.out",
      overwrite: true,
    })
  })

  const collapse = contextSafe(() => {
    if (!expandedRef.current) return
    expandedRef.current = false

    // Settle back to resting rotation
    gsap.to(cardRef.current, { y: 0, scale: 1, duration: 0.28, ease: "power2.inOut", overwrite: "auto" })

    // Morph blob back to circle
    gsap.to(blobRef.current, {
      attr: { d: BLOB_REST },
      duration: 0.45,
      ease: "power2.inOut",
      overwrite: true,
    })

    // Collapse description
    gsap.to(descRef.current, {
      height: 0,
      opacity: 0,
      duration: 0.28,
      ease: "power2.inOut",
      overwrite: true,
    })
  })

  return (
    <div
      ref={cardRef}
      onMouseEnter={expand}
      onMouseLeave={collapse}
      className={cn(
        "w-fit flex flex-col rounded-2xl px-4 py-3.5 border transition-colors duration-300 cursor-pointer select-none",
        active
          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
          : "bg-card border-border hover:border-primary/40 hover:shadow-md",
      )}
    >
      {/* Icon + title */}
      <div className={cn("flex items-center gap-3", align === "right" && "flex-row-reverse")}>
        {/* SVG blob container */}
        <div className="shrink-0 relative size-9">
          <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full">
            <path
              ref={blobRef}
              d={BLOB_REST}
              className={cn(
                "transition-none",
                active ? "fill-white/20" : "fill-muted",
              )}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon
              className={cn("size-4", active ? "text-primary-foreground" : "text-primary")}
            />
          </div>
        </div>

        <span
          className={cn(
            "font-semibold text-sm leading-tight",
            align === "right" && "flex-1 text-right",
          )}
        >
          {useCase.title}
        </span>
      </div>

      {/* Description — GSAP controls height from 0 → auto */}
      <p
        ref={descRef}
        className={cn(
          "text-xs leading-relaxed pt-2 max-w-45",
          active ? "text-primary-foreground/75" : "text-muted-foreground",
          align === "right" && "text-right",
        )}
      >
        {useCase.description}
      </p>
    </div>
  )
}

// ── Main section ──────────────────────────────────────────────────────────────
export default function UseCases() {
  const [active, setActive] = React.useState(cases[0].id)

  return (
    <section className="py-24 bg-background overflow-hidden">
      <div className="container px-4 md:px-6 mx-auto">
        {/* Header */}
        <div className="flex flex-col items-start text-left space-y-4 mb-16 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
            Conçu pour les entreprises locales
          </h2>
          <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Xoli s'adapte à votre activité avec des solutions sur mesure.
          </p>
        </div>

        {/* ── Desktop layout (lg+) ── */}
        <div className="hidden lg:grid grid-cols-[auto_1fr_auto] items-start gap-8 xl:gap-10">
          {/* Left column — anchored near the top of the image */}
          <div className="flex flex-col gap-6 pt-10">
            {cases.slice(0, 2).map((c, i) => (
              <DesktopCard
                key={c.id}
                useCase={c}
                active={active === c.id}
                onActivate={() => setActive(c.id)}
                align="left"
                rotation={cardRotations[i]}
              />
            ))}
          </div>

          {/* Center image — organic shape, slight tilt */}
          <div
            className="w-full aspect-3/4 max-h-145 overflow-hidden relative shadow-2xl"
            style={{ borderRadius: "2rem 3.5rem 2.5rem 3rem", transform: "rotate(1.5deg)" }}
          >
            {cases.map((c) => (
              <div
                key={c.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700",
                  active === c.id ? "opacity-100" : "opacity-0",
                )}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${c.image})` }}
                />
              </div>
            ))}
          </div>

          {/* Right column — starts lower, creating natural stagger */}
          <div className="flex flex-col gap-6 pt-28">
            {cases.slice(2, 4).map((c, i) => (
              <DesktopCard
                key={c.id}
                useCase={c}
                active={active === c.id}
                onActivate={() => setActive(c.id)}
                align="right"
                rotation={cardRotations[i + 2]}
              />
            ))}
          </div>
        </div>

        {/* ── Mobile layout (<lg) ── */}
        <div className="lg:hidden space-y-4">
          {/* Image */}
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-xl ring-1 ring-border">
            {cases.map((c) => (
              <div
                key={c.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700",
                  active === c.id ? "opacity-100" : "opacity-0",
                )}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${c.image})` }}
                />
              </div>
            ))}
          </div>

          {/* Cards: active takes full row, others share next row */}
          <div className="flex flex-wrap gap-2.5">
            {cases.map((c) => {
              const Icon = c.icon
              const isActive = active === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  style={{ order: isActive ? -1 : 0 }}
                  className={cn(
                    "flex gap-2.5 rounded-xl border transition-all duration-300 px-4 py-3 text-left",
                    isActive
                      ? "w-full flex-col bg-primary text-primary-foreground border-primary shadow-md"
                      : "flex-1 items-center bg-card border-border",
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-primary-foreground" : "text-primary",
                      )}
                    />
                    <span className={cn("font-medium text-sm", !isActive && "truncate")}>
                      {c.title}
                    </span>
                  </div>
                  {isActive && (
                    <p className="text-primary-foreground/75 text-xs leading-relaxed">
                      {c.description}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
