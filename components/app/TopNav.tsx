"use client"

import { Bell, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface TopNavProps {
    title: string
    subtitle?: string
}

export function TopNav({ title, subtitle }: TopNavProps) {
    return (
        <header className="border-b bg-background">
            <div className="flex items-center justify-between px-6 py-4">
                <div>
                    <h1 className="text-2xl font-bold">{title}</h1>
                    {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
                </div>

                <div className="flex items-center gap-4">
                    {/* Search */}
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher..."
                            className="pl-9 w-64"
                        />
                    </div>

                    {/* Notifications */}
                    <Button variant="ghost" size="icon">
                        <Bell className="w-5 h-5" />
                    </Button>

                    {/* User dropdown would go here */}
                </div>
            </div>
        </header>
    )
}
