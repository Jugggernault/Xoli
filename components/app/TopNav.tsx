"use client"

import { SearchIcon } from "@/components/ui/search"
import { BellIcon } from "@/components/ui/bell"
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
                        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher..."
                            className="pl-9 w-64"
                        />
                    </div>

                    {/* Notifications */}
                    <Button variant="ghost" size="icon">
                        <BellIcon size={20} />
                    </Button>

                    {/* User dropdown would go here */}
                </div>
            </div>
        </header>
    )
}
