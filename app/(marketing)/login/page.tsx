"use client";

import Link from "next/link"
import { useState, useEffect, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { authClient } from "@/lib/auth-client"
import { useRouter, useSearchParams } from "next/navigation"

import { toast } from "sonner"

function LoginForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { data: session, isPending } = authClient.useSession()

    const invitedEmail = searchParams.get("email") ?? ""
    const invitedOrg = searchParams.get("org") ?? ""
    const isInvited = searchParams.get("invited") === "1"

    const [email, setEmail] = useState(invitedEmail)
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (invitedEmail) setEmail(invitedEmail)
    }, [invitedEmail])

    useEffect(() => {
        if (!isPending && session) {
            router.replace("/dashboard")
        }
    }, [session, isPending, router])

    if (isPending || session) return null

    const handleLogin = async () => {
        setLoading(true)
        try {
            const { data, error } = await authClient.signIn.email({
                email,
                password,
            })
            if (error) {
                toast.error("Erreur de connexion", {
                    description: error.message || "Une erreur est survenue lors de la connexion"
                })
                return
            }
            toast.success("Connexion réussie", {
                description: isInvited
                    ? `Bienvenue ! Vous rejoignez l'équipe ${invitedOrg}.`
                    : "Vous êtes maintenant connecté"
            })
            // Navigate directly to dashboard — the useEffect above also handles this
            // as a fallback once useSession() reflects the new session.
            // Avoid /auth/callback for email login: its 5s timeout can race with
            // the crossDomainClient's async localStorage session write.
            router.replace("/dashboard")
        } catch (err: any) {
            toast.error("Erreur de connexion", {
                description: err.message || "Une erreur inattendue est survenue"
            })
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: `${window.location.origin}/auth/callback`,
            })
            if (error) {
                toast.error("Erreur de connexion Google", {
                    description: error.message || "Impossible de se connecter avec Google"
                })
            }
        } catch (err: any) {
            toast.error("Erreur de connexion Google", {
                description: err.message || "Une erreur inattendue est survenue"
            })
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-muted/50">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    {isInvited && invitedOrg ? (
                        <>
                            <CardTitle className="text-2xl">Rejoindre {invitedOrg}</CardTitle>
                            <CardDescription>
                                Connectez-vous pour accepter l&apos;invitation à rejoindre <strong>{invitedOrg}</strong>.
                            </CardDescription>
                        </>
                    ) : (
                        <>
                            <CardTitle className="text-2xl">Connexion</CardTitle>
                            <CardDescription>
                                Entrez votre email ci-dessous pour vous connecter.
                            </CardDescription>
                        </>
                    )}
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
                            required
                            value={email}
                            readOnly={isInvited && !!invitedEmail}
                            className={isInvited && invitedEmail ? "bg-muted text-muted-foreground" : ""}
                            onChange={(e) => {
                                if (!isInvited) setEmail(e.target.value)
                            }}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="password">Mot de passe</Label>
                        <Input
                            id="password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <Button className="w-full" onClick={handleLogin} disabled={loading}>
                        {loading
                            ? "Connexion en cours..."
                            : isInvited
                                ? "Se connecter et accepter"
                                : "Se connecter"
                        }
                    </Button>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Ou continuer avec
                            </span>
                        </div>
                    </div>
                    <Button variant="outline" type="button" className="w-full" onClick={handleGoogleLogin}>
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                            <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                        </svg>
                        Google
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <div className="text-sm text-muted-foreground">
                        {isInvited ? (
                            <>
                                Pas encore de compte?{" "}
                                <Link
                                    href={`/signup?email=${encodeURIComponent(invitedEmail)}&org=${encodeURIComponent(invitedOrg)}&invited=1`}
                                    className="underline text-primary hover:text-primary/90"
                                >
                                    S&apos;inscrire
                                </Link>
                            </>
                        ) : (
                            <>
                                Pas encore de compte?{" "}
                                <Link href="/signup" className="underline text-primary hover:text-primary/90">
                                    S&apos;inscrire
                                </Link>
                            </>
                        )}
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    )
}
