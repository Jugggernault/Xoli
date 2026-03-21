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
| `GOOGLE_GENERATIVE_AI_API_KEY` | From Google AI Studio | Gemini model key — used by `convex/agent.ts` for AI, and `convex/kb.ts` for File Search Store indexing |
| `WABA_MICROSERVICE_URL` | `http://localhost:8000` (dev) or your deployed URL | Base URL of the pywa sender microservice, called by the AI agent and human-reply actions |
| `WABA_INTERNAL_SECRET` | Same value as `INTERNAL_SECRET` in the microservice | Authenticates Convex → microservice calls via `X-Internal-Secret` header |

> **Critical for agent to work:** `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, and `WABA_INTERNAL_SECRET` must all be set in Convex's environment variables (not Next.js) because `convex/agent.ts` is a Convex action that runs on the Convex backend.

---

## Where each variable is used

- [`lib/auth-server.ts`](../lib/auth-server.ts) — reads `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL`
- [`app/ConvexClientProvider.tsx`](../app/ConvexClientProvider.tsx) — reads `NEXT_PUBLIC_CONVEX_URL`
- [`convex/auth.ts`](../convex/auth.ts) — reads `SITE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (Convex backend env)
- [`convex/agent.ts`](../convex/agent.ts) — reads `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET`
- [`convex/kb.ts`](../convex/kb.ts) — reads `GOOGLE_GENERATIVE_AI_API_KEY` (for Gemini File Search Store indexing)
- [`convex/tickets.ts`](../convex/tickets.ts) — reads `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET` (for `sendHumanReply`)
- [`app/api/webhook/whatsapp/route.ts`](../app/api/webhook/whatsapp/route.ts) — reads `WHATSAPP_VERIFY_TOKEN` and `WHATSAPP_APP_SECRET`

---

## WhatsApp Webhook (Next.js env)

| Variable | Value | Purpose |
|---|---|---|
| `WHATSAPP_VERIFY_TOKEN` | Your chosen verify token | Sent by Meta during webhook setup GET challenge |
| `WHATSAPP_APP_SECRET` | From Meta App Dashboard | Used for HMAC-SHA256 signature verification of inbound webhooks |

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
| `INTERNAL_SECRET` | Random 32-byte hex string | Shared secret verified via `X-Internal-Secret` header on every `POST /send` request — blocks unauthorized callers |
| `HOST` | `0.0.0.0` | Bind address (default is fine for Docker) |
| `PORT` | `8000` | Listen port |

Copy `.env.example` to `.env` and fill in the values:

```bash
cd xoli-waba-microservice
cp .env.example .env
# Edit INTERNAL_SECRET — generate with: openssl rand -hex 32
```

The same `INTERNAL_SECRET` value must also be set in Convex as `WABA_INTERNAL_SECRET`.

> **Security note:** The microservice does not hold WhatsApp credentials.  
> `phone_id` and `access_token` are passed per-request by Convex actions (retrieved  
> from Convex `whatsapp_configs`) and are only used in-memory for that request.

---

## Quick checklist for first test

1. **Convex Dashboard** → Set: `SITE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, `WABA_INTERNAL_SECRET`
2. **Vercel** → Set: `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CONVEX_SITE_URL`, `CONVEX_SITE_URL`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`
3. **Microservice `.env`** → Set: `INTERNAL_SECRET` (same value as `WABA_INTERNAL_SECRET` above)
4. **Meta WhatsApp Dashboard** → Configure webhook URL pointing to `https://your-app.vercel.app/api/webhook/whatsapp` with your `WHATSAPP_VERIFY_TOKEN`
5. **Convex** → Create an `org_profiles` record (via signup flow) and a `whatsapp_configs` record with your WABA phone ID + access token
6. **Convex** → Create an `agent_configs` record for your org with `agentEnabled: true`


