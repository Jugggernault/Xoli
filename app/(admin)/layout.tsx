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

  // Consider settled once the session has loaded and the Convex admin check
  // has returned a definitive value. No ref needed — when the user arrives
  // after router.push("/admin") from the login page the session is already
  // present, so isAdmin resolves in one round-trip without passing through
  // undefined, and we can trust the result immediately.
  const settled = !sessionPending && session !== null && isAdmin !== undefined;

  useEffect(() => {
    if (sessionPending) return;
    if (!session) {
      router.replace("/admin/login");
      return;
    }
    if (settled && isAdmin === false) {
      router.replace("/admin/unauthorized");
    }
  }, [session, sessionPending, isAdmin, settled, router]);

  if (sessionPending) return null;
  if (!session) return null;
  if (!settled || isAdmin === false) return null;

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
