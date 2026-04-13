"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isAdmin = useQuery(api.admin.checkIsAdmin);
  const router = useRouter();

  useEffect(() => {
    if (sessionPending) return;
    if (!session) {
      router.replace("/admin/login");
      return;
    }
    // isAdmin === false (not undefined/loading) → redirect
    if (isAdmin === false) {
      router.replace("/admin/unauthorized");
    }
  }, [session, sessionPending, isAdmin, router]);

  // Loading state — show nothing while verifying
  if (sessionPending || isAdmin === undefined) return null;
  if (!session || isAdmin === false) return null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <AdminSidebar />
        <main className="flex-1 flex flex-col my-2 mr-2 bg-white rounded-2xl border shadow-sm overflow-hidden">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
