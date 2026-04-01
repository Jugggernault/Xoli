"use client"

import * as React from "react"
import {
    LayoutDashboard,
    MessageSquare,
    Zap,
    Building2,
    Bell,
    Plus,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    BarChart3,
    Send,
    Users2,
    FileText,
    MapPin,
    ClipboardList,
    MessageCircle,
    ChevronsUpDown,
    BadgeCheck,
    CreditCard,
    LogOut,
    Sparkles,
} from "lucide-react"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
} from "@/components/ui/sidebar"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"

// Tier 1 navigation icons
const railItems = [
    { id: "apercu", label: "Aperçu", icon: LayoutDashboard, href: "/dashboard/analytics" },
    { id: "communication", label: "Communication", icon: MessageSquare, href: "/dashboard/messages" },
    { id: "automatisation", label: "Automatisation", icon: Zap, href: "/dashboard/flows" },
    { id: "entreprise", label: "Entreprise", icon: Building2, href: "/dashboard/company" },
]

// Secondary navigation items based on active tier
const secondaryNav: Record<string, any[]> = {
    apercu: [
        { title: "Analytique", url: "/dashboard/analytics", icon: BarChart3 },
    ],
    communication: [
        { title: "Messages", url: "/dashboard/messages", icon: MessageCircle },
        { title: "Diffusion", url: "/dashboard/broadcast", icon: Send },
        { title: "Contacts", url: "/dashboard/contacts", icon: Users2 },
        { title: "Modèles de Messages", url: "/dashboard/templates", icon: FileText },
    ],
    automatisation: [
        { title: "Flux Chatbot", url: "/dashboard/flows", icon: ClipboardList },
        { title: "Agent IA", url: "/dashboard/agent", icon: Sparkles },
        { title: "Actions Utilisateur", url: "/dashboard/user-actions", icon: ClipboardList },
    ],
    entreprise: [
        { title: "Société", url: "/dashboard/company", icon: Building2 },
        { title: "Équipe", url: "/dashboard/team", icon: Users2 },
        { title: "Paiement", url: "/dashboard/payments", icon: CreditCard },
        { title: "Documents", url: "/dashboard/documents", icon: FileText },
    ],
}

export function AppSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { data: session } = authClient.useSession()
    const orgProfile = useQuery(api.queries.getMyOrgProfile)
    const allOrgs = useQuery(api.queries.getMyAllOrgs)
    const bootstrapOrgProfile = useMutation(api.company.bootstrapOrgProfile)
    const autoAcceptInvitations = useMutation(api.enterprise.autoAcceptPendingInvitations)
    const setActiveOrg = useMutation(api.queries.setActiveOrg)

    // Create org_profile on first dashboard load if it doesn't exist yet
    React.useEffect(() => {
        if (session && orgProfile === null) {
            void bootstrapOrgProfile({})
        }
    }, [session, orgProfile, bootstrapOrgProfile])

    // Auto-accept any pending team invitations for this user's email
    React.useEffect(() => {
        if (session) {
            void autoAcceptInvitations({})
        }
    }, [session, autoAcceptInvitations])

    const teams = React.useMemo(() => {
        if (!allOrgs || allOrgs.length === 0) {
            return [{
                id: orgProfile?._id as Id<"org_profiles"> | undefined,
                name: orgProfile?.name ?? "Mon organisation",
                logo: Building2,
                plan: orgProfile?.accountType === "organization" ? "Organisation" : "Individuel",
                role: "owner" as string,
            }]
        }
        return allOrgs.map((org: { _id: string; name: string; accountType: string; role: string }) => ({
            id: org._id as Id<"org_profiles">,
            name: org.name,
            logo: Building2,
            plan: org.accountType === "organization" ? "Organisation" : "Individuel",
            role: org.role,
        }))
    }, [allOrgs, orgProfile])

    const [activeTab, setActiveTab] = React.useState("apercu")
    const [activeTeam, setActiveTeam] = React.useState(teams[0])

    const handleSwitchTeam = React.useCallback((team: typeof teams[number]) => {
        setActiveTeam(team)
        if (team.id) {
            void setActiveOrg({ orgId: team.id })
        }
    }, [setActiveOrg])
    const [userMenuOpen, setUserMenuOpen] = React.useState(false)
    const userMenuCloseTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

    const openUserMenu = () => {
        if (userMenuCloseTimer.current) clearTimeout(userMenuCloseTimer.current)
        setUserMenuOpen(true)
    }
    const closeUserMenu = () => {
        userMenuCloseTimer.current = setTimeout(() => setUserMenuOpen(false), 400)
    }

    const handleSignOut = async () => {
        await authClient.signOut()
        router.push("/login")
    }

    const userInitials = session?.user.name
        ? session.user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
        : "U"

    React.useEffect(() => {
        // Only reset the active team when the list changes and current selection is gone
        const stillValid = orgProfile && teams.some((t: { id: Id<"org_profiles"> | undefined }) => t.id === orgProfile._id)
        if (!stillValid) {
            setActiveTeam(teams[0])
        } else {
            // Keep the display in sync with the resolved orgProfile
            const current = teams.find((t: { id: Id<"org_profiles"> | undefined }) => t.id === orgProfile._id)
            if (current) setActiveTeam(current)
        }
    }, [teams, orgProfile])

    // Sync active tab with pathname
    React.useEffect(() => {
        for (const [key, items] of Object.entries(secondaryNav)) {
            if (items.some(item => pathname.startsWith(item.url))) {
                setActiveTab(key)
                return
            }
        }
        // Default to apercu if no match
        if (pathname.startsWith("/dashboard")) {
            // Find which rail item href matches best
            const railIdx = railItems.findIndex(item => pathname.startsWith(item.href))
            if (railIdx !== -1) setActiveTab(railItems[railIdx].id)
        }
    }, [pathname])

    return (
        <Sidebar 
            variant="inset" 
            collapsible="icon" 
            className="border-r-0"
        >
            <div className="flex h-full w-full group-data-[state=collapsed]:w-full group-data-[state=collapsed]:bg-muted/90">
                {/* Tier 1: Left Rail */}
                <div className="flex w-[--sidebar-width-icon] flex-col items-center bg-muted/90 p-1 gap-4">
                    <div className="mb-4">
                        <Link href="/">
                            <img src="/xoli_icon_64.png" alt="Xoli" className="size-8 object-contain" />
                        </Link>
                    </div>

                    <div className="flex flex-1 flex-col gap-4 bg-muted">
                        {railItems.map((item) => {
                            const Icon = item.icon
                            const isActive = activeTab === item.id
                            return (
                                <Tooltip key={item.id}>
                                    <TooltipTrigger
                                        className={cn(
                                            "size-10 rounded-lg flex items-center justify-center transition-colors border",
                                            isActive
                                                ? "bg-white text-primary shadow-sm border-border"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground border-transparent"
                                        )}
                                        onClick={() => setActiveTab(item.id)}
                                    >
                                        <Icon className="size-5" />
                                    </TooltipTrigger>
                                    <TooltipContent side="right">
                                        <p>{item.label}</p>
                                    </TooltipContent>
                                </Tooltip>
                            )
                        })}
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                        <div className="size-10 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted">
                            <SidebarTrigger className="size-5" />
                        </div>
                        <div
                            onMouseEnter={openUserMenu}
                            onMouseLeave={closeUserMenu}
                        >
                            <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
                                <DropdownMenuTrigger render={<button className="size-10 rounded-full border bg-muted flex items-center justify-center overflow-hidden focus:outline-none hover:ring-2 hover:ring-primary/30 transition-all" />}>
                                    {session?.user.image ? (
                                        <img
                                            src={session.user.image}
                                            alt={session.user.name ?? "User"}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xs font-semibold text-muted-foreground">{userInitials}</span>
                                    )}
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-56">
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel className="font-normal">
                                            <div className="flex flex-col space-y-1">
                                                <p className="text-sm font-medium leading-none">{session?.user.name ?? "Utilisateur"}</p>
                                                <p className="text-xs leading-none text-muted-foreground">{session?.user.email}</p>
                                            </div>
                                        </DropdownMenuLabel>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem render={<Link href="/dashboard/company" />} className="cursor-pointer">
                                        <BadgeCheck className="size-4" />
                                        Mon profil
                                    </DropdownMenuItem>
                                    <DropdownMenuItem render={<Link href="/dashboard/payments" />} className="cursor-pointer">
                                        <CreditCard className="size-4" />
                                        Facturation
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={handleSignOut}
                                        className="text-destructive focus:text-destructive cursor-pointer gap-2"
                                    >
                                        <LogOut className="size-4" />
                                        Déconnexion
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>

                {/* Tier 2: Secondary Sidebar */}
                <div className="flex-1 flex flex-col w-56 group-data-[state=collapsed]:hidden">
                    <SidebarHeader className="px-4 py-3 h-15 flex flex-row items-center justify-between">
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <SidebarMenuButton
                                                size="lg"
                                                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                            />
                                        }
                                    >
                                        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                            <activeTeam.logo className="size-4" />
                                        </div>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-semibold">
                                                {activeTeam.name}
                                            </span>
                                            <span className="truncate text-xs">
                                                {activeTeam.plan}
                                            </span>
                                        </div>
                                        <ChevronsUpDown className="ml-auto" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                        align="start"
                                        side="bottom"
                                        sideOffset={4}
                                    >
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel className="text-xs text-muted-foreground">
                                                Équipes
                                            </DropdownMenuLabel>
                                            {teams.map((team: typeof teams[number], index: number) => {
                                                const isActive = activeTeam.id === team.id
                                                return (
                                                <DropdownMenuItem
                                                    key={team.id ?? team.name}
                                                    onClick={() => handleSwitchTeam(team)}
                                                    className={cn("gap-2 p-2", isActive && "bg-accent")}
                                                >
                                                    <div className={cn("flex size-6 items-center justify-center rounded-sm border", isActive && "border-primary")}>
                                                        <team.logo className="size-4 shrink-0" />
                                                    </div>
                                                    <div className="flex flex-col flex-1 min-w-0">
                                                        <span className="truncate text-sm">{team.name}</span>
                                                        <span className="truncate text-xs text-muted-foreground capitalize">{team.role}</span>
                                                    </div>
                                                    <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                                                </DropdownMenuItem>
                                                )
                                            })}
                                        </DropdownMenuGroup>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="gap-2 p-2">
                                            <div className="flex size-6 items-center justify-center rounded-md border bg-background">
                                                <Plus className="size-4" />
                                            </div>
                                            <div className="font-medium text-muted-foreground">Ajouter une équipe</div>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarHeader>

                    <SidebarContent className="p-4">
                        <SidebarGroup>
                            <SidebarGroupContent>

                                <SidebarMenu>
                                    {secondaryNav[activeTab]?.map((item) => {
                                        const isActive = pathname === item.url
                                        const Icon = item.icon
                                        return (
                                            <SidebarMenuItem key={item.title}>
                                                <SidebarMenuButton
                                                    isActive={isActive}
                                                    className={cn(
                                                        "px-3 py-2 rounded-lg text-sm transition-colors",
                                                        isActive
                                                            ? "bg-primary/10 text-primary font-medium"
                                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    )}
                                                    render={(props) => (
                                                        <Link href={item.url} {...props} className={cn("flex items-center gap-3", props.className)}>
                                                            <Icon className="size-4" />
                                                            <span>{item.title}</span>
                                                        </Link>
                                                    )}
                                                />
                                            </SidebarMenuItem>
                                        )
                                    })}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    </SidebarContent>

                    <SidebarFooter className="p-4 border-t">
                        <Link
                            href="#"
                            className="flex items-center gap-2 text-sm text-primary hover:underline px-2"
                        >
                            <HelpCircle className="size-4" />
                            <span>Aide & Support</span>
                        </Link>
                    </SidebarFooter>
                </div>
            </div>
        </Sidebar>
    )
}
