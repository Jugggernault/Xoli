import type { Metadata } from "next";
import { Outfit, Gluten } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });
const gluten = Gluten({ subsets: ["latin"], variable: "--font-gluten" });

export const metadata: Metadata = {
  title: "Xoli - Automatisez votre support WhatsApp",
  description: "Boostez vos ventes et votre satisfaction client avec notre assistant IA WhatsApp.",
  icons: {
    icon: "/xoli_icon_64.png",
    apple: "/xoli_icon_512.png",
  },
};

import { TooltipProvider } from "@/components/ui/tooltip"
import { ConvexClientProvider } from "./ConvexClientProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${outfit.className} ${gluten.variable}`}>
      <body className="antialiased min-h-screen bg-background">
        <ConvexClientProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </ConvexClientProvider>
      </body>
    </html>
  )
}
