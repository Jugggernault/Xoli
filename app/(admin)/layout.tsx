"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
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

  // Track whether isAdmin went through `undefined` (re-loading) after the
  // session was established. This prevents a race where Convex fires the
  // query *before* the auth token is propagated and briefly returns false.
  const seenUndefinedAfterSession = useRef(false);
  if (!sessionPending && session && isAdmin === undefined) {
    seenUndefinedAfterSession.current = true;
  }
  // Reset when session is lost so the guard re-arms next login.
  if (!session) {
    seenUndefinedAfterSession.current = false;
  }

  // Consider the admin check settled: session loaded + isAdmin resolved +
  // it went through the proper auth-token loading cycle.
  const settled =
    !sessionPending &&
    session !== null &&
    isAdmin !== undefined &&
    seenUndefinedAfterSession.current;

  useEffect(() => {
    if (sessionPending) return;
    if (!session) {
      router.replace("/admin/login");
      return;
    }
    // Only redirect once the check has fully settled post-auth.
    if (settled && isAdmin === false) {
      router.replace("/admin/unauthorized");
    }
  }, [session, sessionPending, isAdmin, settled, router]);

  // Show nothing while loading or during the race-condition window.
  if (sessionPending || !settled) return null;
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
