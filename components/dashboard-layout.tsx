"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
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
      { title: "Flux de Chatbot", href: "/dashboard/chatbot-flows", icon: Bot, hidden: true },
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

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar className="border-r bg-white">
          <SidebarHeader className="border-b p-4 bg-white">
            <div className="flex items-center space-x-2">
              <div>
                <span className="text-lg font-bold text-gray-900">XOLI</span>
                <p className="text-xs text-gray-500">Tableau de bord</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="bg-white">
            {navigation.map((section) => (
              <SidebarGroup key={section.title}>
                <SidebarGroupLabel className="text-xs font-medium text-gray-500 px-4 py-2">{section.title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {section.items.filter(item => !item.hidden).map((item) => {
                      const Icon = item.icon
                      const isActive = pathname === item.href

                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton asChild isActive={isActive} className="mx-2">
                            <Link 
                              href={item.href} 
                              className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-all duration-200 w-fit ${
                                isActive 
                                  ? 'bg-[#2a5c8c] text-white shadow-md hover:bg-[#1e4a7a]' 
                                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                            >
                              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                              <span className="text-sm font-medium">{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="border-t p-4 bg-white">
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton className="w-full mx-2">
                      <User className="w-4 h-4" />
                      <span className="text-sm">{user?.companyName || 'Entreprise'}</span>
                    </SidebarMenuButton>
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
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white">
            <SidebarTrigger className="-ml-1" />
            <div className="ml-auto flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <div className="w-8 h-8 bg-[#2a5c8c] rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-white">JD</span>
                    </div>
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
          <main className="flex-1 p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
