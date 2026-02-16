import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app/AppSidebar"

export default function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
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
