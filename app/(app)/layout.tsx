"use client";

import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app/AppSidebar"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"

export default function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { data: session, isPending } = authClient.useSession()
    const router = useRouter()
    // Track how many consecutive renders we've seen isPending=false with no session.
    // crossDomainClient reads localStorage async on mount, so the very first
    // settled render can still be a transient null before the token is loaded.
    const nullSettledCount = useRef(0)

    useEffect(() => {
        if (isPending) {
            nullSettledCount.current = 0
            return
        }
        if (!session) {
            nullSettledCount.current += 1
            // Only redirect after two consecutive settled-null renders to allow
            // the crossDomainClient one tick to hydrate from localStorage.
            if (nullSettledCount.current >= 2) {
                router.replace("/login")
            }
        } else {
            nullSettledCount.current = 0
        }
    }, [session, isPending, router])

    if (isPending) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-muted/30">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }
    if (!session) return null

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full bg-muted/30">
                <AppSidebar />
                <main className="flex-1 flex flex-col my-2 mr-2 bg-white rounded-2xl border shadow-sm overflow-hidden">
                    {children}
                </main>
            </div>
        </SidebarProvider>
    )
}
