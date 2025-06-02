import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "Accueil - XOLI",
  description: "Automatisez vos conversations WhatsApp et boostez votre service client.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
