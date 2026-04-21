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

function SignupForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { data: session, isPending } = authClient.useSession()

    const invitedEmail = searchParams.get("email") ?? ""
    const invitedOrg = searchParams.get("org") ?? ""
    const isInvited = searchParams.get("invited") === "1"

    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [email, setEmail] = useState(invitedEmail)
    const [password, setPassword] = useState("")
    const [isOrg, setIsOrg] = useState(false)
    const [orgName, setOrgName] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!isPending && session) {
            router.replace("/dashboard")
        }
    }, [session, isPending, router])

    // Sync email if params load after initial render
    useEffect(() => {
        if (invitedEmail) setEmail(invitedEmail)
    }, [invitedEmail])

    if (isPending || session) return null

    const handleSignup = async () => {
        setLoading(true)
        try {
            const { data, error } = await authClient.signUp.email({
                email,
                password,
                name: `${firstName} ${lastName}`,
            })

            if (error) {
                // If user already has an account, redirect them to login
                // with the invitation params preserved.
                const msg = (error.message ?? "").toLowerCase()
                if (isInvited && (msg.includes("already") || msg.includes("exist") || msg.includes("duplicate"))) {
                    toast.info("Vous avez déjà un compte", {
                        description: "Connectez-vous pour accepter l'invitation."
                    })
                    const loginParams = new URLSearchParams({
                        email: email,
                        org: invitedOrg,
                        invited: "1",
                    })
                    router.push(`/login?${loginParams.toString()}`)
                    return
                }
                toast.error("Erreur lors de l'inscription", {
                    description: error.message || "Une erreur est survenue lors de l'inscription"
                })
                return
            }

            if (!isInvited && isOrg && orgName) {
                const orgResult = await authClient.organization.create({
                    name: orgName,
                    slug: orgName.toLowerCase().replace(/\s+/g, '-'),
                })
                if (orgResult.error) {
                    toast.error("Erreur lors de la création de l'organisation", {
                        description: orgResult.error.message || "Le compte a été créé mais l'organisation n'a pas pu être ajoutée"
                    })
                }
            }

            toast.success("Compte créé avec succès", {
                description: isInvited ? `Bienvenue dans l'équipe ${invitedOrg} !` : "Bienvenue sur Xoli !"
            })
            router.push("/auth/callback")
        } catch (err: any) {
            toast.error("Erreur lors de l'inscription", {
                description: err.message || "Une erreur inattendue est survenue"
            })
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSignup = async () => {
        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/auth/callback"
            })
            if (error) {
                toast.error("Erreur de connexion Google", {
                    description: error.message || "Impossible de s'inscrire avec Google"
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
                                Vous avez été invité(e) à rejoindre l&apos;équipe <strong>{invitedOrg}</strong> sur Xoli.
                                Créez votre compte pour accepter l&apos;invitation.
                            </CardDescription>
                        </>
                    ) : (
                        <>
                            <CardTitle className="text-2xl">Inscription</CardTitle>
                            <CardDescription>
                                Entrez vos informations pour créer un compte.
                            </CardDescription>
                        </>
                    )}
                </CardHeader>
                <CardContent className="grid gap-4">
                    {!isInvited && (
                        <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    id="individual"
                                    name="accountType"
                                    checked={!isOrg}
                                    onChange={() => setIsOrg(false)}
                                    className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                                />
                                <Label htmlFor="individual">Particulier</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    id="organization"
                                    name="accountType"
                                    checked={isOrg}
                                    onChange={() => setIsOrg(true)}
                                    className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                                />
                                <Label htmlFor="organization">Organisation</Label>
                            </div>
                        </div>
                    )}

                    <div className="grid gap-2">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="first-name">Prénom</Label>
                                <Input
                                    id="first-name"
                                    placeholder="Max"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="last-name">Nom</Label>
                                <Input
                                    id="last-name"
                                    placeholder="Robinson"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {!isInvited && isOrg && (
                        <div className="grid gap-2">
                            <Label htmlFor="org-name">Nom de l&apos;organisation</Label>
                            <Input
                                id="org-name"
                                placeholder="Acme Inc."
                                required
                                value={orgName}
                                onChange={(e) => setOrgName(e.target.value)}
                            />
                        </div>
                    )}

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

                    <Button className="w-full" onClick={handleSignup} disabled={loading}>
                        {loading
                            ? "Création en cours..."
                            : isInvited
                                ? "Accepter l'invitation"
                                : "Créer un compte"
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
                    <Button variant="outline" type="button" className="w-full" onClick={handleGoogleSignup}>
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                            <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                        </svg>
                        Google
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <div className="text-sm text-muted-foreground">
                        Vous avez déjà un compte?{" "}
                        <Link href="/login" className="underline text-primary hover:text-primary/90">
                            Se connecter
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}

export default function SignupPage() {
    return (
        <Suspense>
            <SignupForm />
        </Suspense>
    )
}

