import Hero from "@/components/marketing/Hero"
import Features from "@/components/marketing/Features"
import Pricing from "@/components/marketing/Pricing"
import Testimonials from "@/components/marketing/Testimonials"
import SocialProof from "@/components/marketing/SocialProof"
import HowItWorks from "@/components/marketing/HowItWorks"
import UseCases from "@/components/marketing/UseCases"

export default function MarketingPage() {
    return (
        <>
            <Hero />
            <Features />
            <UseCases />
            <HowItWorks />
            <Pricing />
        </>
    )
}