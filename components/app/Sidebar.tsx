"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    Home,
    FileText,
    MessageSquare,
    Calendar,
    Users,
    BookOpen,
    FolderOpen,
    ChevronLeft,
    ChevronRight,
    Plus
} from "lucide-react"
import { Button } from "@/components/ui/button"

const navSections = [
    {
        label: "Main",
        items: [
            { name: "Overview", href: "/dashboard", icon: Home },
            { name: "Documents", href: "/dashboard/documents", icon: FileText },
            { name: "Messages", href: "/dashboard/messages", icon: MessageSquare },
        ]
    },
    {
        label: "Library",
        items: [
            { name: "Guides", href: "/dashboard/kb/guides", icon: BookOpen },
            { name: "Resources", href: "/dashboard/kb/resources", icon: FolderOpen },
        ]
    }
]

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false)
    const pathname = usePathname()

    return (
        <aside className={cn(
            "flex flex-col border-r bg-muted/20 transition-all duration-300",
            collapsed ? "w-16" : "w-64"
        )}>
            {/* Logo & Tenant Selector */}
            <div className="border-b p-4">
                {!collapsed ? (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <div className="font-bold text-lg flex items-center gap-2">
                                <div className="size-6 bg-primary rounded-lg"></div>
                                <span>Acme Inc.</span>
                            </div>
                            <button
                                onClick={() => setCollapsed(true)}
                                className="p-1 hover:bg-muted rounded"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setCollapsed(false)}
                        className="p-1 hover:bg-muted rounded mx-auto block"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* New Button */}
            {!collapsed && (
                <div className="p-4">
                    <Button className="w-full" size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        New
                    </Button>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
                {navSections.map((section) => (
                    <div key={section.label}>
                        {!collapsed && (
                            <div className="text-xs font-semibold text-muted-foreground mb-2 px-2">
                                {section.label}
                            </div>
                        )}
                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const isActive = pathname === item.href
                                const Icon = item.icon
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "hover:bg-muted text-muted-foreground hover:text-foreground",
                                            collapsed && "justify-center"
                                        )}
                                    >
                                        <Icon className="w-4 h-4 shrink-0" />
                                        {!collapsed && <span>{item.name}</span>}
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User & Help */}
            <div className="border-t p-4 space-y-2">
                {!collapsed ? (
                    <>
                        <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted cursor-pointer">
                            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                                JD
                            </div>
                            <div className="flex-1 text-sm">
                                <div className="font-medium">John Doe</div>
                                <div className="text-xs text-muted-foreground">Admin</div>
                            </div>
                        </div>
                        <Link
                            href="#"
                            className="flex items-center gap-2 px-3 py-2 text-sm text-primary hover:underline"
                        >
                            <Calendar className="w-4 h-4" />
                            Help & Support
                        </Link>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-2">
                        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                            JD
                        </div>
                    </div>
                )}
            </div>
        </aside>
    )
}
