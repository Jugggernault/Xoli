"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function AuthCallbackContent() {
    const { data: session, isPending } = authClient.useSession();
    const router = useRouter();
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ConvexBetterAuthProvider (in layout) automatically verifies any ?ott=TOKEN
    // from the URL and fires $sessionSignal so useSession() updates.
    // We just wait for the session to appear, with a safety-net timeout.

    // Safety net — if session never materialises within 10 s, bail to login.
    useEffect(() => {
        timeoutRef.current = setTimeout(() => {
            router.replace("/login?error=auth_timeout");
        }, 10_000);
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [router]);

    // Once session is available, navigate to dashboard.
    useEffect(() => {
        if (isPending || !session) return;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        router.replace("/dashboard");
    }, [session, isPending, router]);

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
    return <AuthCallbackContent />;
}
