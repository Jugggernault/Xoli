"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function AuthCallbackContent() {
    const { data: session, isPending } = authClient.useSession();
    const router = useRouter();
    const searchParams = useSearchParams();

    // Capture at initial render time whether an OTT was present in the URL.
    // ConvexBetterAuthProvider removes it with history.replaceState after processing,
    // so we must read it synchronously during the first render.
    const [hadOtt] = useState(() => searchParams.has("ott"));

    // Safety net: if the OTT exchange takes too long, redirect to login.
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        if (!hadOtt) return;
        timeoutRef.current = setTimeout(() => {
            router.replace("/login?error=auth_timeout");
        }, 10_000);
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [hadOtt, router]);

    useEffect(() => {
        if (isPending) return;

        if (session) {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            router.replace("/dashboard");
            return;
        }

        // No OTT → no pending exchange → nothing to wait for, send to login.
        if (!hadOtt) {
            router.replace("/login");
        }
        // If hadOtt but no session yet: ConvexBetterAuthProvider is still exchanging
        // the token. useSession() will re-render once updateSession() is called.
    }, [session, isPending, hadOtt, router]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/50">
            <div className="flex flex-col items-center gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Connexion en cours…</p>
            </div>
        </div>
    );
}

export default function AuthCallback() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-muted/50">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
            }
        >
            <AuthCallbackContent />
        </Suspense>
    );
}
