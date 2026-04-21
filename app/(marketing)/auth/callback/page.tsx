"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function AuthCallbackContent() {
    const { data: session, isPending } = authClient.useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const ottVerifiedRef = useRef(false);
    const [ottError, setOttError] = useState<string | null>(null);

    // Step 1: If the URL contains ?ott=, verify the one-time token.
    // The crossDomain server plugin appends ?ott=TOKEN after Google OAuth so
    // the session can be stored in localStorage (crossDomainClient flow).
    useEffect(() => {
        const ott = searchParams.get("ott");
        if (!ott || ottVerifiedRef.current) return;
        ottVerifiedRef.current = true;

        // @ts-ignore – better-auth generates this from /cross-domain/one-time-token/verify
        authClient.crossDomain.oneTimeToken.verify({ token: ott }).then(
            ({ error }: { error: any }) => {
                if (error) {
                    setOttError(error.message || "auth_error");
                }
                // On success, crossDomainClient stores the session in localStorage
                // and fires $sessionSignal → useSession() will update.
            }
        );
    }, [searchParams]);

    // Step 2: Safety net — if session never materialises within 8 s, bail to login.
    useEffect(() => {
        timeoutRef.current = setTimeout(() => {
            router.replace("/login?error=auth_timeout");
        }, 8_000);
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [router]);

    // Step 3: Once session is available, navigate to dashboard.
    useEffect(() => {
        if (isPending || !session) return;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        router.replace("/dashboard");
    }, [session, isPending, router]);

    if (ottError) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-muted/50">
                <div className="flex flex-col items-center gap-4">
                    <p className="text-sm text-destructive">Erreur d&apos;authentification. <a href="/login" className="underline">Réessayer</a></p>
                </div>
            </div>
        );
    }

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
