import Hero from "@/components/Hero";
import { TextReveal } from "@/components/ui/text-reveal";
import Features from "@/components/Features";
import BenefitsSection from "@/components/BenefitsSection";
import Audience from "@/components/Audience";
import HowItWorks from "@/components/HowItWorks";
import Testimonials from "@/components/testimonials";
import CTA from "@/components/CTA";
import { Pricing4 as Pricing } from "@/components/Pricing";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="flex flex-col">
      <Hero />
      <Features />
      <HowItWorks />
      <Audience />
      <BenefitsSection />
      <Testimonials />
      <Pricing />
      <CTA />
      <ContactSection />
      <Footer />
    </main>
  );
}
