# Environment Variables Setup

## Vercel (Next.js)

| Variable | Value | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | `https://<deployment>.convex.cloud` | Convex backend URL for queries/mutations (`ConvexReactClient`) |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | `https://<deployment>.convex.site` | Convex HTTP Actions URL (client-side, passed to `convexBetterAuthNextJs`) |
| `CONVEX_SITE_URL` | `https://<deployment>.convex.site` | Same as above but read server-side by `@convex-dev/better-auth` during SSR/build |

> **Note:** `NEXT_PUBLIC_CONVEX_URL` uses the `.convex.cloud` domain.  
> `NEXT_PUBLIC_CONVEX_SITE_URL` and `CONVEX_SITE_URL` share the same `.convex.site` domain — one is exposed to the client, the other is read server-side.

---

## Convex Dashboard (Settings → Environment Variables)

| Variable | Value | Purpose |
|---|---|---|
| `SITE_URL` | `https://your-app.vercel.app` | Your Next.js production URL — used as `baseURL` for Better Auth |
| `GOOGLE_CLIENT_ID` | From Google Cloud Console | OAuth provider for sign-in |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console | OAuth provider for sign-in |
| `GOOGLE_GENERATIVE_AI_API_KEY` | From Google AI Studio | Gemini model key — used by `convex/agent.ts` for AI inference (`@ai-sdk/google`) and by `convex/kb.ts` for Gemini File Search Store indexing |
| `WABA_MICROSERVICE_URL` | `http://localhost:8000` (dev) or your deployed URL | Base URL of the WABA microservice — called by `convex/agent.ts` (agent replies) and `convex/tickets.ts` (human replies) |
| `WABA_INTERNAL_SECRET` | Same value as `INTERNAL_SECRET` in the microservice | Authenticates Convex → microservice calls via `X-Internal-Secret` header |
| `INTERNAL_SECRET` | Random 32-byte hex string | Authenticates inbound webhook calls from the microservice → Convex HTTP action (`convex/http.ts`) via `X-Internal-Secret` header |
| `RESEND_API_KEY` | From Resend dashboard | Email sending via Resend REST API (`convex/emails.ts`) |
| `RESEND_FROM_EMAIL` | e.g. `Xoli <noreply@xoli.co>` | Sender address for all outgoing emails (optional — defaults to `Xoli <noreply@xoli.co>`) |

> **Critical for agent to work:** `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET`, and `INTERNAL_SECRET` must all be set in Convex's environment variables because `convex/agent.ts` and `convex/http.ts` run on the Convex backend.

---

## Where each variable is used

- [`lib/auth-server.ts`](../lib/auth-server.ts) — reads `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL`
- [`app/ConvexClientProvider.tsx`](../app/ConvexClientProvider.tsx) — reads `NEXT_PUBLIC_CONVEX_URL`
- [`convex/auth.ts`](../convex/auth.ts) — reads `SITE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- [`convex/http.ts`](../convex/http.ts) — reads `INTERNAL_SECRET` (verifies inbound webhook requests from the microservice)
- [`convex/agent.ts`](../convex/agent.ts) — reads `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET`
- [`convex/kb.ts`](../convex/kb.ts) — reads `GOOGLE_GENERATIVE_AI_API_KEY` (Gemini File Search Store indexing)
- [`convex/tickets.ts`](../convex/tickets.ts) — reads `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET` (for `sendHumanReply`)
- [`convex/emails.ts`](../convex/emails.ts) — reads `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SITE_URL`

> **Note:** `app/api/webhook/whatsapp/route.ts` now returns HTTP 410 Gone. WhatsApp webhook handling has fully moved to the Python microservice.

---

## Root cause of the build error

`@convex-dev/better-auth` checks for `CONVEX_SITE_URL` (without the `NEXT_PUBLIC_` prefix) during Next.js server-side initialization of the `/api/auth/[...all]` route. If missing, the build fails with:

```
Error: CONVEX_SITE_URL is not set.
```

Setting `CONVEX_SITE_URL` alongside `NEXT_PUBLIC_CONVEX_SITE_URL` on Vercel resolves this.

---

## WABA Microservice (`xoli-waba-microservice/`)

| Variable | Value | Purpose |
|---|---|---|
| `INTERNAL_SECRET` | Random 32-byte hex string | Authorizes outbound `POST /send` calls (Convex → microservice) and is forwarded as `X-Internal-Secret` to Convex on inbound webhook events |
| `WHATSAPP_APP_SECRET` | From Meta App Dashboard | Used for HMAC-SHA256 signature verification of inbound Meta webhook payloads |
| `WHATSAPP_VERIFY_TOKEN` | Your chosen verify token | Sent by Meta during webhook setup GET challenge |
| `CONVEX_SITE_URL` | `https://<deployment>.convex.site` | Convex HTTP Actions base URL — microservice forwards verified webhook payloads here |
| `HOST` | `0.0.0.0` | Bind address (default is fine for Docker) |
| `PORT` | `8000` | Listen port |

Copy `.env.example` to `.env` and fill in the values:

```bash
cd xoli-waba-microservice
cp .env.example .env
# Edit INTERNAL_SECRET — generate with: openssl rand -hex 32
```

The same `INTERNAL_SECRET` value must also be set in Convex as both `WABA_INTERNAL_SECRET` (outbound auth) and `INTERNAL_SECRET` (inbound webhook auth).

> **Security note:** The microservice does not hold WhatsApp credentials.  
> `phone_id` and `access_token` are passed per-request by Convex actions (retrieved  
> from Convex `whatsapp_configs`) and are only used in-memory for that request.

---

## WhatsApp Embedded Signup

These variables enable the Embedded Signup flow, which allows enterprises to connect their WhatsApp Business Account with a guided Meta popup instead of manually pasting credentials.

### Vercel (Next.js)

| Variable | Value | Purpose |
|---|---|---|
| `NEXT_PUBLIC_META_APP_ID` | From Meta App Dashboard (top of page) | Facebook JS SDK initialization + code→token exchange |
| `META_APP_SECRET` | From Meta App Dashboard → App Settings → Basic | Server-side only — used to exchange the short-lived code for a business token |
| `NEXT_PUBLIC_META_ES_CONFIG_ID` | From Meta App Dashboard → Facebook Login for Business → Configurations | The configuration ID that defines which permissions to request during Embedded Signup |

### Meta App Dashboard Setup (one-time)

1. Navigate to **App Dashboard → Facebook Login for Business → Settings**
2. Enable: Client OAuth login, Web OAuth login, Enforce HTTPS, Embedded Browser OAuth Login, Strict Mode, Login with JavaScript SDK
3. Add your domains (production + dev) to **Allowed domains** and **Valid OAuth redirect URIs**
4. Navigate to **Facebook Login for Business → Configurations**
5. Create a configuration from the **"WhatsApp Embedded Signup Configuration With 60 Expiration Token"** template
6. Select permissions: `whatsapp_business_management`, `whatsapp_business_messaging`
7. Copy the **Configuration ID** → set as `NEXT_PUBLIC_META_ES_CONFIG_ID`
8. Subscribe to the `account_update` webhook in the App Dashboard

### Where each variable is used

- [`app/api/embedded-signup/route.ts`](../app/api/embedded-signup/route.ts) — reads `NEXT_PUBLIC_META_APP_ID` and `META_APP_SECRET` for code→token exchange
- [`components/app/WhatsAppEmbeddedSignup.tsx`](../components/app/WhatsAppEmbeddedSignup.tsx) — reads `NEXT_PUBLIC_META_APP_ID` (SDK init) and `NEXT_PUBLIC_META_ES_CONFIG_ID` (FB.login config)
- [`convex/company.ts`](../convex/company.ts) — `_completeEmbeddedSignup` internalAction calls Meta Graph API for webhook subscription + phone registration

> **Token expiration:** Business tokens from the 60-day template expire after 60 days. The `tokenExpiresAt` field in `whatsapp_configs` tracks this. Enterprises will need to re-authenticate via Embedded Signup when the token expires.

---

## Quick checklist for first test

1. **Convex Dashboard** → Set: `SITE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET`, `INTERNAL_SECRET`, `RESEND_API_KEY`
2. **Vercel** → Set: `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CONVEX_SITE_URL`, `CONVEX_SITE_URL`, `NEXT_PUBLIC_META_APP_ID`, `META_APP_SECRET`, `NEXT_PUBLIC_META_ES_CONFIG_ID`
3. **Microservice `.env`** → Set: `INTERNAL_SECRET`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `CONVEX_SITE_URL`
4. **Meta WhatsApp Dashboard** → Configure webhook URL pointing to `https://your-microservice/webhook/whatsapp` with your `WHATSAPP_VERIFY_TOKEN`
5. **Convex** → Create an `org_profiles` record (via signup flow) and a `whatsapp_configs` record with your WABA phone ID + access token
6. **Convex** → Create an `agent_configs` record for your org with `agentEnabled: true`


