"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { CheckCircle2, Loader2 } from "lucide-react"

// ─────────────────────────────────────────────────────────────────────────────
// Types for Facebook SDK and Embedded Signup events
// ─────────────────────────────────────────────────────────────────────────────

interface FBLoginResponse {
  authResponse?: {
    code: string
    [key: string]: unknown
  }
  status?: string
}

interface EmbeddedSignupSessionData {
  phone_number_id?: string
  waba_id?: string
  business_id?: string
}

declare global {
  interface Window {
    fbAsyncInit?: () => void
    FB?: {
      init: (opts: {
        appId: string
        autoLogAppEvents: boolean
        xfbml: boolean
        version: string
      }) => void
      login: (
        callback: (response: FBLoginResponse) => void,
        opts: {
          config_id: string
          response_type: string
          override_default_response_type: boolean
          extras: { setup: Record<string, unknown> }
        }
      ) => void
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export function WhatsAppEmbeddedSignup({
  orgId,
  onSuccess,
}: {
  orgId: Id<"org_profiles">
  onSuccess?: () => void
}) {
  const [sdkReady, setSdkReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const sessionDataRef = useRef<EmbeddedSignupSessionData>({})
  const completeSetup = useAction(api.company.completeWhatsAppSetup)

  const appId = process.env.NEXT_PUBLIC_META_APP_ID ?? ""
  const configId = process.env.NEXT_PUBLIC_META_ES_CONFIG_ID ?? ""

  // ── Load Facebook SDK ──────────────────────────────────────────────────
  useEffect(() => {
    if (window.FB) {
      setSdkReady(true)
      return
    }

    window.fbAsyncInit = () => {
      window.FB!.init({
        appId,
        autoLogAppEvents: true,
        xfbml: true,
        version: "v22.0",
      })
      setSdkReady(true)
    }

    // Only add the script if it's not already present
    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script")
      script.id = "facebook-jssdk"
      script.src = "https://connect.facebook.net/en_US/sdk.js"
      script.async = true
      script.defer = true
      script.crossOrigin = "anonymous"
      document.body.appendChild(script)
    }
  }, [appId])

  // ── Listen for session data from Embedded Signup popup ─────────────────
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (
        typeof event.origin !== "string" ||
        !event.origin.endsWith("facebook.com")
      )
        return
      try {
        const data = JSON.parse(event.data as string) as {
          type?: string
          event?: string
          data?: EmbeddedSignupSessionData
        }
        if (data.type === "WA_EMBEDDED_SIGNUP" && data.data) {
          sessionDataRef.current = data.data
        }
      } catch {
        // Not JSON or not relevant — ignore
      }
    }
    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [])

  // ── Launch Embedded Signup ─────────────────────────────────────────────
  const handleLaunch = useCallback(() => {
    if (!window.FB) {
      toast.error("Facebook SDK non charge. Veuillez rafraichir la page.")
      return
    }
    if (!configId) {
      toast.error("Configuration Embedded Signup manquante.")
      return
    }

    // Reset session data before each launch
    sessionDataRef.current = {}

    window.FB.login(
      (response: FBLoginResponse) => {
        if (!response.authResponse?.code) {
          toast.error("Inscription annulee ou echouee.")
          return
        }

        void handleCodeReceived(response.authResponse.code)
      },
      {
        config_id: configId,
        response_type: "code",
        override_default_response_type: true,
        extras: { setup: {} },
      }
    )
  }, [configId])

  // ── Handle the code exchange + onboarding ──────────────────────────────
  async function handleCodeReceived(code: string) {
    setLoading(true)

    try {
      // Step 1: Exchange code for business token via Next.js API (30s TTL!)
      const tokenRes = await fetch("/api/embedded-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const tokenData = (await tokenRes.json()) as
        | { access_token: string }
        | { error: string }

      if (!tokenRes.ok || "error" in tokenData) {
        const msg = "error" in tokenData ? tokenData.error : "Echange du token echoue"
        toast.error(msg)
        setLoading(false)
        return
      }

      const businessToken = tokenData.access_token
      const sessionData = sessionDataRef.current

      // Validate that the Embedded Signup popup posted the WABA/phone IDs
      if (!sessionData.phone_number_id || !sessionData.waba_id) {
        toast.error(
          "Impossible de recuperer les identifiants WhatsApp. Veuillez reessayer et completer toutes les etapes du formulaire Meta."
        )
        setLoading(false)
        return
      }

      // Step 2: Complete onboarding via Convex action (webhook sub + phone registration)
      const result = await completeSetup({
        orgId,
        businessToken,
        phoneNumberId: sessionData.phone_number_id ?? "",
        wabaId: sessionData.waba_id ?? "",
        businessId: sessionData.business_id,
      })

      if (!result.success) {
        toast.error(result.error ?? "Erreur lors de la configuration WhatsApp")
        setLoading(false)
        return
      }

      setDone(true)
      toast.success(
        `WhatsApp connecte ! Numero: ${result.phoneNumber || "configure"}`
      )
      onSuccess?.()
    } catch (e) {
      console.error("[embedded-signup] Error:", e)
      toast.error("Une erreur inattendue s'est produite")
    } finally {
      setLoading(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 py-6">
        <CheckCircle2 className="h-12 w-12 text-green-500" />
        <p className="text-sm font-medium text-green-700">
          WhatsApp Business connecte avec succes !
        </p>
        <p className="text-xs text-muted-foreground">
          Votre numero est pret a recevoir et envoyer des messages.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
            1
          </span>
          Connexion Meta
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
            2
          </span>
          Selection du numero
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
            3
          </span>
          Configuration auto
        </span>
      </div>

      <Button
        onClick={handleLaunch}
        disabled={!sdkReady || loading}
        className="gap-2"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Configuration en cours...
          </>
        ) : (
          <>
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Connecter WhatsApp Business
          </>
        )}
      </Button>

      {!sdkReady && (
        <p className="text-xs text-muted-foreground animate-pulse">
          Chargement du SDK Facebook...
        </p>
      )}

      <p className="text-xs text-muted-foreground text-center max-w-md">
        Vous serez redirige vers Meta pour authentifier votre compte Business,
        selectionner un numero WhatsApp et autoriser Xoli a envoyer des messages
        en votre nom.
      </p>
    </div>
  )
}
