'use client'
import { PricingSection } from "@/components/pricing-section"
import { Header } from "@/components/header"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useRef, useState, useEffect } from "react"
import { Footer } from "@/components/footer"


export default function TarifsPage() {
    const containerRef = useRef<HTMLDivElement>(null)
    const sectionsRef = useRef<HTMLDivElement[]>([])
    const [isMobile, setIsMobile] = useState(false)

    // Détection mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768)
        }

        // Vérification initiale
        checkMobile()

        // Écouter les redimensionnements
        window.addEventListener('resize', checkMobile)

        // Nettoyage
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger)

        // Configuration GSAP pour éviter les conflits
        gsap.set("*", { clearProps: "all" })

        // Rafraîchir ScrollTrigger sur redimensionnement (important pour mobile)
        ScrollTrigger.addEventListener("refreshInit", () => {
            console.log("ScrollTrigger refreshing")
        })

        // Initialisation du header
        gsap.set("header", { opacity: 0, y: -50 })
        gsap.to("header", {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out"
        })

        // Animations pour chaque section
        sectionsRef.current.forEach((section, index) => {
            if (!section) return

            const delay = index * 0.1
            const isCta2 = section.classList.contains('cta2-section')
            const isContact = section.classList.contains('contact-section')
            const isPricing = section.classList.contains('pricing-section')

            // Paramètres optimisés pour mobile
            const mobileStartPosition = isMobile ? "top 95%" : "top 80%"

            // Configuration spéciale pour sections problématiques
            const startPosition = (isCta2 || isContact || isPricing) && isMobile
                ? "top 98%"
                : mobileStartPosition

            // Sélection des éléments à animer
            const titles = section.querySelectorAll("h1, h2, h3, h4, h5, h6")
            const contents = section.querySelectorAll("p, .animate-content")
            const specials = section.querySelectorAll(".animate-special, button")

            // Animation des titres
            if (titles.length > 0) {
                gsap.set(titles, { opacity: 0, y: 30 })
                gsap.to(titles, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay,
                    ease: "power2.out",
                    stagger: 0.1,
                    scrollTrigger: {
                        trigger: section,
                        start: startPosition,
                        toggleActions: "play none none none",
                        once: isMobile  // Sur mobile, jouer une seule fois l'animation
                    }
                })
            }

            // Animation du contenu
            if (contents.length > 0) {
                gsap.set(contents, { opacity: 0, y: 20 })
                gsap.to(contents, {
                    opacity: 1,
                    y: 0,
                    stagger: 0.1,
                    duration: 0.7,
                    delay: delay + 0.1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: section,
                        start: startPosition,
                        toggleActions: "play none none none",
                        once: isMobile  // Sur mobile, jouer une seule fois l'animation
                    }
                })
            }

            // Animation des éléments spéciaux
            if (specials.length > 0) {
                gsap.set(specials, { opacity: 0, scale: 0.9 })
                gsap.to(specials, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.6,
                    stagger: 0.1,
                    delay: delay + 0.2,
                    ease: "back.out(1.7)",
                    scrollTrigger: {
                        trigger: section,
                        start: startPosition,
                        toggleActions: "play none none none",
                        once: isMobile  // Sur mobile, jouer une seule fois l'animation
                    }
                })
            }
        })

        // Animation spécifique pour la section Features
        const phoneElements = document.querySelectorAll(".phone-animation")
        if (phoneElements.length > 0) {
            gsap.set(phoneElements, { opacity: 0, x: isMobile ? 50 : 100 })
            phoneElements.forEach(phone => {
                gsap.to(phone, {
                    opacity: 1,
                    x: 0,
                    duration: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: phone,
                        start: isMobile ? "top 90%" : "top 85%",
                        toggleActions: "play none none none",
                        once: isMobile  // Sur mobile, jouer une seule fois l'animation
                    }
                })
            })
        }

        // Animation pour les cartes de prix
        const pricingCards = document.querySelectorAll(".pricing-card")
        if (pricingCards.length > 0) {
            gsap.set(pricingCards, { opacity: 0, y: 50 })
            gsap.to(pricingCards, {
                opacity: 1,
                y: 0,
                stagger: 0.2,
                duration: 0.7,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: ".pricing-section",
                    start: isMobile ? "top 90%" : "top 80%",
                    toggleActions: "play none none none",
                    once: isMobile  // Sur mobile, jouer une seule fois l'animation
                }
            })
        }

        // Animation pour la carte de contact
        const contactCard = document.querySelector(".contact-card")
        if (contactCard) {
            gsap.set(contactCard, { opacity: 0, y: 30 })
            gsap.to(contactCard, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: contactCard,
                    start: isMobile ? "top 90%" : "top 85%",
                    toggleActions: "play none none none",
                    once: isMobile  // Sur mobile, jouer une seule fois l'animation
                }
            })
        }

        // Forcer le rafraîchissement des déclencheurs après un court délai
        const refreshTimeout = setTimeout(() => {
            ScrollTrigger.refresh(true)
        }, 500)

        return () => {
            ScrollTrigger.getAll().forEach(trigger => trigger.kill())
            clearTimeout(refreshTimeout)
        }
    }, [isMobile]) // Réexécuter lorsque isMobile change

    return (
        <>
            <Header />
            <div className={"pt-10 md:pt-0"}>
                <PricingSection />
            </div>
            <Footer />
        </>
    )
}