"use client";

import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app/AppSidebar"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { data: session, isPending } = authClient.useSession()
    const router = useRouter()

    useEffect(() => {
        if (isPending) return
        if (!session) {
            // Give the crossDomainClient one extra tick to hydrate from
            // localStorage in case we just mounted on this route.
            const timer = setTimeout(() => {
                router.replace("/login")
            }, 300)
            return () => clearTimeout(timer)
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
