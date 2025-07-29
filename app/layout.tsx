import type { Metadata } from 'next'
import './globals.css'
import { Poppins } from 'next/font/google'
import React from "react";
import { AuthProvider } from '@/hooks/use-auth'

export const metadata: Metadata = {
  title: "Accueil - XOLI",
  description: "Automatisez vos conversations WhatsApp et boostez votre service client.",
  icons: {
    icon: "/favicon.svg",
  },
}
const montserrat = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={montserrat.className}>
      <body className="">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
