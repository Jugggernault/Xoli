import { Navbar } from "@/components/marketing/Navbar"
import HeroFeatures from "@/components/marketing/HeroFeatures"
import Pricing from "@/components/marketing/Pricing"
import Testimonials from "@/components/marketing/Testimonials"
import Footer from "@/components/marketing/Footer"
import SocialProof from "@/components/marketing/SocialProof"
import HowItWorks from "@/components/marketing/HowItWorks"

export default function MarketingPage() {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
                <HeroFeatures />
                <SocialProof />
                <HowItWorks />
                <Testimonials />
                <Pricing />
            </main>
            <Footer />
        </div>
    )
}