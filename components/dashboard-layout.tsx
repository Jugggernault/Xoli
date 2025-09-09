"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  MessageCircle,
  LayoutDashboard,
  Users,
  Bot,
  BarChart3,
  Settings,
  CreditCard,
  MapPin,
  FileText,
  User,
  LogOut,
  Bell,
  MessageSquare,
  ListChecks,
  History,
} from "lucide-react"
import Image from "next/image"
import { motion } from "framer-motion"
import { useAuth } from "@/hooks/use-auth"

const navigation = [
  {
    title: "Aperçu",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Analytiques", href: "/dashboard/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Communication",
    items: [
      { title: "Contacts", href: "/dashboard/contacts", icon: Users },
      { title: "Diffusion", href: "/dashboard/broadcast", icon: MessageCircle, hidden: true },
      { title: "Modèles de Messages", href: "/dashboard/message-templates", icon: MessageSquare },
    ],
  },
  {
    title: "Automatisation",
    items: [
      { title: "Flux de Chatbot", href: "/dashboard/chatbot-flows", icon: Bot },
      { title: "Actions Utilisateurs", href: "/dashboard/user-actions", icon: ListChecks },
    ],
  },
  {
    title: "Entreprise",
    items: [
      { title: "Données de l'Entreprise", href: "/dashboard/company", icon: Settings },
      { title: "Emplacements", href: "/dashboard/locations", icon: MapPin, hidden: true },
      { title: "Facturation", href: "/dashboard/billing", icon: CreditCard },
    ],
  },
]
interface DashboardLayoutProps {
  children: React.ReactNode
}

const getInitials = (name: string | undefined) => {
  if (!name) return "U"
  const words = name.split(' ').filter(Boolean)
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  if (words.length === 1 && words[0].length > 1) {
    return words[0].substring(0, 2).toUpperCase()
  }
  return name.toUpperCase()
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [isHovered, setIsHovered] = React.useState(false)

  return (
    <div className="flex min-h-screen w-full">
      {/* Custom Sidebar - FIXE et qui pousse le contenu */}
      <div 
        className={`bg-slate-50 transition-all duration-300 ease-in-out fixed left-0 top-0 h-screen z-40 flex flex-col ${
          isHovered ? 'w-64' : 'w-20'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Header avec logo */}
        <div className="h-16 flex items-center justify-start pl-6">
          <Image
            src="/horizontal.svg"
            alt="Xoli Logo"
            width={120}
            height={40}
            className="object-contain"
          />
        </div>

        {/* Navigation avec scroll - scrollbar quasi invisible */}
        <div className="pt-8 overflow-y-auto overflow-x-hidden flex-1 sidebar-scroll">
          {navigation.map((section) => (
            <div key={section.title} className="mb-6">
              {/* Label de section */}
              <div className={`text-xs font-medium text-gray-500 px-6 py-2 transition-opacity duration-200 ${
                !isHovered ? 'opacity-0' : 'opacity-100'
              }`}>
                {section.title}
              </div>
              
              {/* Items de navigation */}
              <div>
                {section.items.filter(item => !item.hidden).map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className={`relative flex items-center w-full p-3 transition-colors duration-200
                        ${isActive ? 'text-[#2a5c8c] bg-sky-100 font-medium' : 'text-gray-600 hover:bg-gray-100'}
                      `}
                    >
                      {/* Barre active */}
                      {isActive && isHovered && (
                        <span
                          className="absolute inset-y-0 left-0 w-1 bg-[#2a5c8c] rounded-r-lg"
                          aria-hidden="true"
                        />
                      )}
                      
                      {/* Icône - TOUJOURS au même endroit */}
                      <div className="w-5 h-5 ml-3 flex items-center justify-center">
                        <Icon className="w-5 h-5 shrink-0" />
                      </div>
                      
                      {/* Texte avec animation */}
                      <motion.span
                        variants={{
                          hidden: { opacity: 0, width: 0 },
                          visible: { opacity: 1, width: 'auto' },
                        }}
                        initial="hidden"
                        animate={isHovered ? 'visible' : 'hidden'}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="text-sm whitespace-nowrap overflow-hidden ml-3"
                      >
                        {item.title}
                      </motion.span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer avec menu utilisateur */}
        <div className="border-t p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={`w-full flex items-center p-2 text-left transition-colors hover:bg-gray-100 rounded-md`}>
                <div className="w-5 h-5 ml-3 flex items-center justify-center">
                  <User className="w-5 h-5 shrink-0" />
                </div>
                <motion.span
                  variants={{
                    hidden: { opacity: 0, width: 0 },
                    visible: { opacity: 1, width: 'auto' },
                  }}
                  initial="hidden"
                  animate={isHovered ? 'visible' : 'hidden'}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="text-sm whitespace-nowrap overflow-hidden ml-3"
                >
                  {user?.companyName || 'Entreprise'}
                </motion.span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" className="w-56">
              <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="w-4 h-4 mr-2" />
                Profil
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main content - S'adapte à la largeur de la sidebar */}
      <div 
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          isHovered ? 'ml-64' : 'ml-20'
        }`}
      >
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white">
          <div className="ml-auto flex items-center space-x-4">
            <Button variant="ghost" size="sm">
              <Bell className="w-4 h-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center"
                >
                  <span className="text-sm font-medium text-slate-600">
                    {getInitials(user?.companyName)}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.companyName || 'Entreprise'}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email || 'email@company.com'}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="w-4 h-4 mr-2" />
                  Profil
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="w-4 h-4 mr-2" />
                  Paramètres
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4">
          {children}
        </main>
      </div>
    </div>
  )
}
