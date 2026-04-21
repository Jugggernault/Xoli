"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function AuthCallbackContent() {
    const { data: session, isPending } = authClient.useSession();
    const router = useRouter();
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Safety net: if session never materialises within 5 s, bail to login.
    useEffect(() => {
        timeoutRef.current = setTimeout(() => {
            router.replace("/login?error=auth_timeout");
        }, 5_000);
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [router]);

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
