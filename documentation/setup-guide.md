# Xoli — Complete Setup Guide

> Guide complet pour configurer et lancer tous les services du projet Xoli (WhatsApp automation platform).

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [1. Convex Backend](#1-convex-backend)
4. [2. Next.js Frontend](#2-nextjs-frontend)
5. [3. WABA Microservice (Python)](#3-waba-microservice-python)
6. [4. Meta WhatsApp Setup](#4-meta-whatsapp-setup)
7. [5. Google AI Setup](#5-google-ai-setup)
8. [6. Seed Data (First-Time Setup)](#6-seed-data-first-time-setup)
9. [7. First Test Walkthrough](#7-first-test-walkthrough)
10. [Environment Variables Reference](#environment-variables-reference)
11. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
┌──────────────┐    webhook    ┌──────────────┐   mutation   ┌──────────────┐
│   WhatsApp   │──────────────▶│   Next.js    │─────────────▶│    Convex    │
│   (Meta)     │◀──────────────│   (Vercel)   │◀─────────────│   (Backend)  │
└──────────────┘    via pywa   └──────────────┘   useQuery    └──────┬───────┘
                                                                     │
                                                        schedules    │
                                                        action       │
                                                                     ▼
                               ┌──────────────┐  POST /send  ┌──────────────┐
                               │  WABA Micro  │◀─────────────│  agent.ts    │
                               │   (Python)   │──────────────▶│  (Gemini AI) │
                               └──────────────┘  pywa→Meta   └──────────────┘
                                                                     │
                                                                     ▼
                                                              ┌──────────────┐
                                                              │  Google AI   │
                                                              │ File Search  │
                                                              │   (KB RAG)   │
                                                              └──────────────┘
```

**Flow for an inbound WhatsApp message:**

1. Customer sends a WhatsApp message
2. Meta sends a webhook POST to `https://your-app.vercel.app/api/webhook/whatsapp`
3. Next.js route validates HMAC signature → calls Convex `processInboundMessage` mutation
4. Convex upserts contact, conversation, inserts message → schedules `runAgentTurn` action
5. Agent loads conversation context + system prompt → calls Gemini AI
6. Gemini may call `file_search` (KB), `send_message`, `escalate_to_human`, etc.
7. `send_message` tool sends POST to the WABA microservice → pywa sends via Meta API
8. Agent records outbound message in Convex → dashboard updates in real-time

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | ≥ 20 | Next.js runtime |
| **Python** | ≥ 3.12 | WABA microservice |
| **uv** | Latest | Python package manager ([install](https://docs.astral.sh/uv/getting-started/installation/)) |
| **Convex CLI** | Latest | `npm i -g convex` or `npx convex` |
| **Git** | Latest | Version control |

**Accounts needed:**

- [Convex](https://dashboard.convex.dev) — Free tier is sufficient for testing
- [Google AI Studio](https://aistudio.google.com) — API key for Gemini
- [Google Cloud Console](https://console.cloud.google.com) — OAuth credentials (for Google sign-in)
- [Meta for Developers](https://developers.facebook.com) — WhatsApp Business API access
- [Vercel](https://vercel.com) (optional) — For production deployment

---

## 1. Convex Backend

### 1.1. Initialize Convex

```bash
cd xoli
npx convex dev
```

This will prompt you to log in and create a new Convex project (or link to an existing one).
It generates a `.env.local` file with `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL`.

> **Important:** Keep `npx convex dev` running during development. It syncs your schema and functions in real-time.

### 1.2. Set Convex Environment Variables

Go to **Convex Dashboard → Settings → Environment Variables** and add:

| Variable | Where to Get It |
|----------|----------------|
| `SITE_URL` | Your Next.js URL, e.g. `http://localhost:3000` (dev) or `https://your-app.vercel.app` |
| `GOOGLE_CLIENT_ID` | Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 |
| `GOOGLE_CLIENT_SECRET` | Same as above |
| `GOOGLE_GENERATIVE_AI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) → Create API Key |
| `WABA_MICROSERVICE_URL` | `http://localhost:8000` for local dev (or your deployed URL) |
| `WABA_INTERNAL_SECRET` | Generate: `openssl rand -hex 32` — must match microservice's `INTERNAL_SECRET` |

---

## 2. Next.js Frontend

### 2.1. Install Dependencies

```bash
cd xoli
npm install
```

### 2.2. Environment Variables

Create a `.env.local` file (or it was auto-created by `npx convex dev`):

```env
# Convex (auto-generated by `npx convex dev`)
CONVEX_DEPLOYMENT=dev:your-deployment-name
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# Convex HTTP Actions (for Better Auth)
NEXT_PUBLIC_CONVEX_SITE_URL=https://your-deployment.convex.site
CONVEX_SITE_URL=https://your-deployment.convex.site

# WhatsApp Webhook Security
WHATSAPP_VERIFY_TOKEN=your-chosen-verify-token
WHATSAPP_APP_SECRET=your-meta-app-secret
```

> **Where to find Convex URLs:**
> - `NEXT_PUBLIC_CONVEX_URL` → Convex Dashboard → Settings → "Deployment URL" (`.convex.cloud`)
> - `NEXT_PUBLIC_CONVEX_SITE_URL` → Same page, "HTTP Actions URL" (`.convex.site`)

### 2.3. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`. You should see the marketing landing page.

### 2.4. Create Your Account

1. Go to `http://localhost:3000/signup`
2. Sign up with email/password or Google OAuth
3. This automatically creates a Better Auth user + session

---

## 3. WABA Microservice (Python)

The microservice is a lightweight FastAPI server that wraps the `pywa` library to send WhatsApp messages. It holds no credentials — the caller (Convex) passes `phone_id` and `access_token` per-request.

### 3.1. Setup

```bash
cd xoli-waba-microservice

# Create .env from template
cp .env.example .env

# Generate a strong secret
openssl rand -hex 32
# Paste the output into .env as INTERNAL_SECRET
# ALSO paste the same value into Convex Dashboard as WABA_INTERNAL_SECRET
```

### 3.2. Install & Run (Locally with uv)

```bash
# Install dependencies
uv sync

# Start the server
uv run fastapi dev main.py
```

The server starts at `http://localhost:8000`. Test it:

```bash
curl http://localhost:8000
# Should return: {"status":"ok"}
```

### 3.3. Run with Docker (Alternative)

```bash
cd xoli-waba-microservice
docker compose up -d
```

### 3.4. Verify the Secret

```bash
# This should return 401 (no secret):
curl -X POST http://localhost:8000/send -H "Content-Type: application/json" -d '{}'

# This should return 422 (valid secret, invalid body):
curl -X POST http://localhost:8000/send \
  -H "Content-Type: application/json" \
  -H "X-Internal-Secret: YOUR_SECRET_HERE" \
  -d '{}'
```

---

## 4. Meta WhatsApp Setup

### 4.1. Create a Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/apps/)
2. **Create App** → Choose "Business" type
3. Add the **WhatsApp** product
4. Go to **WhatsApp → Getting Started** to find your test phone number

### 4.2. Collect Credentials

From the Meta dashboard, note down:

| Value | Where |
|-------|-------|
| **Phone Number ID** | WhatsApp → Getting Started → "Phone number ID" |
| **WhatsApp Business Account ID** | WhatsApp → Getting Started → "WhatsApp Business Account ID" |
| **System User Access Token** | Business Settings → System Users → Generate Token (with `whatsapp_business_messaging` permission) |
| **App Secret** | App Settings → Basic → "App Secret" |

### 4.3. Configure Webhook

1. Go to **WhatsApp → Configuration → Webhook**
2. **Webhook URL:** `https://your-app.vercel.app/api/webhook/whatsapp`
   - For local dev, use **ngrok**: `ngrok http 3000` then use the ngrok URL
3. **Verify Token:** The value you set as `WHATSAPP_VERIFY_TOKEN` in `.env.local`
4. **Subscribe to:** `messages` field

### 4.4. Add Test Phone Number

1. Go to **WhatsApp → Getting Started**
2. Under "To" phone number, add your personal WhatsApp number
3. Click **Send Message** to verify the connection

---

## 5. Google AI Setup

### 5.1. Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Click **Create API Key**
3. Copy and set as `GOOGLE_GENERATIVE_AI_API_KEY` in Convex Dashboard

> This single key powers both the AI agent (Gemini 2.5 Flash) AND the Knowledge Base File Search Store indexing. No GCP service account needed.

### 5.2. Google OAuth (for Sign-In)

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. **Create OAuth Client ID** (Web Application)
3. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (local dev)
   - `https://your-deployment.convex.site/api/auth/callback/google` (Convex)
   - `https://your-app.vercel.app/api/auth/callback/google` (production)
4. Copy **Client ID** and **Client Secret** → set in Convex Dashboard

---

## 6. Seed Data (First-Time Setup)

After creating your account through the signup flow, you need to create some records in Convex for the agent to work. Do this via the **Convex Dashboard → Data**.

### 6.1. Create `org_profiles` Record

If the signup flow doesn't automatically create one, insert manually:

```json
{
  "betterAuthOrgId": "your-org-id",
  "betterAuthUserId": "your-better-auth-user-id",
  "accountType": "individual",
  "name": "Your Company Name",
  "description": "Brief description of what your company does (this goes into the AI agent's system prompt)",
  "industry": "your-industry",
  "language": "fr",
  "createdAt": 1234567890000,
  "updatedAt": 1234567890000
}
```

> **How to find your Better Auth user ID:** In Convex Dashboard → Data → `user` table → copy the `_id` of your user record.

### 6.2. Create `whatsapp_configs` Record

```json
{
  "orgId": "<your org_profiles _id>",
  "phoneId": "<Meta Phone Number ID>",
  "phoneNumber": "+229XXXXXXXX",
  "wabaId": "<WhatsApp Business Account ID>",
  "accessToken": "<System User Access Token>",
  "verifyToken": "<same as WHATSAPP_VERIFY_TOKEN>",
  "status": "connected",
  "createdAt": 1234567890000,
  "updatedAt": 1234567890000
}
```

### 6.3. Create `agent_configs` Record

```json
{
  "orgId": "<your org_profiles _id>",
  "agentEnabled": true,
  "agentName": "Xoli",
  "agentPersona": "Tu es un assistant client chaleureux et professionnel. Tu réponds en français par défaut.",
  "escalationConfidenceThreshold": 0.3,
  "maxTurnsBeforeEscalation": 10,
  "defaultLanguage": "fr",
  "createdAt": 1234567890000,
  "updatedAt": 1234567890000
}
```

---

## 7. First Test Walkthrough

### 7.1. Test Basic Message Flow

1. Make sure all services are running:
   - `npx convex dev` (Convex backend)
   - `npm run dev` (Next.js at http://localhost:3000)
   - WABA Microservice (at http://localhost:8000)
   - ngrok (if testing locally: `ngrok http 3000`)

2. Send a text message from your WhatsApp to the test phone number

3. Watch the Convex Dashboard logs — you should see:
   - `processInboundMessage` mutation (contact + conversation + message created)
   - `runAgentTurn` action scheduled

4. The agent calls Gemini → calls `send_message` tool → WABA microservice sends reply

5. You should receive a reply in WhatsApp within a few seconds

6. Check the Xoli dashboard at `http://localhost:3000/dashboard/messages` to see the conversation

### 7.2. Test Knowledge Base

1. Go to `http://localhost:3000/dashboard/kb/resources`
2. Upload a PDF or text file with information about your company/product
3. Wait for the status to show "Indexé" (green badge)
4. Send a WhatsApp message asking a question about the content in your document
5. The agent should use `file_search` to find relevant information and answer

### 7.3. Test Agent Escalation

1. Send a message like "Je veux parler à un humain" (I want to talk to a human)
2. The agent should call `escalate_to_human` tool
3. Check `http://localhost:3000/dashboard/tickets` — a new ticket should appear
4. Check `http://localhost:3000/dashboard/user-actions` — you can respond and resolve

---

## Environment Variables Reference

### Convex Dashboard (Backend)

| Variable | Required | Purpose |
|----------|----------|---------|
| `SITE_URL` | ✅ | Next.js URL for Better Auth redirects |
| `GOOGLE_CLIENT_ID` | ✅ | Google OAuth sign-in |
| `GOOGLE_CLIENT_SECRET` | ✅ | Google OAuth sign-in |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ✅ | Gemini AI + KB File Search Stores |
| `WABA_MICROSERVICE_URL` | ✅ | URL where the WABA microservice is running |
| `WABA_INTERNAL_SECRET` | ✅ | Shared secret for Convex → microservice auth |

### Next.js (.env.local)

| Variable | Required | Purpose |
|----------|----------|---------|
| `CONVEX_DEPLOYMENT` | ✅ | Convex deployment name (auto-generated) |
| `NEXT_PUBLIC_CONVEX_URL` | ✅ | Convex cloud URL (auto-generated) |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | ✅ | Convex HTTP Actions URL |
| `CONVEX_SITE_URL` | ✅ | Same as above (server-side) |
| `WHATSAPP_VERIFY_TOKEN` | ✅ | Meta webhook verification |
| `WHATSAPP_APP_SECRET` | ✅ | HMAC signature verification |

### WABA Microservice (.env)

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `INTERNAL_SECRET` | ✅ | — | Must match Convex `WABA_INTERNAL_SECRET` |
| `HOST` | No | `0.0.0.0` | Bind address |
| `PORT` | No | `8000` | Listen port |

---

## Troubleshooting

### "CONVEX_SITE_URL is not set" build error

Set `CONVEX_SITE_URL` (without `NEXT_PUBLIC_` prefix) in your Vercel environment variables. It's the same value as `NEXT_PUBLIC_CONVEX_SITE_URL`.

### Webhook returns 401 Unauthorized

- Check that `WHATSAPP_APP_SECRET` in `.env.local` matches the App Secret in Meta → App Settings → Basic
- Ensure the raw body is being read correctly (the HMAC is computed on the raw bytes)

### Agent doesn't respond

Check in order:
1. **Convex logs** — Is `processInboundMessage` being called? If not, the webhook payload isn't reaching Convex
2. **`runAgentTurn` scheduled?** — Check if `agentConfig.agentEnabled === true` and `conversation.aiPaused === false`
3. **Missing env vars** — The action silently returns if `GOOGLE_GENERATIVE_AI_API_KEY`, `WABA_MICROSERVICE_URL`, or `WABA_INTERNAL_SECRET` is not set
4. **Microservice down** — Test with `curl http://localhost:8000`
5. **WhatsApp token expired** — Regenerate the System User Access Token in Meta Business Settings

### KB upload fails with "Org has no Google File Search Store"

This should auto-resolve: the first uploaded document automatically creates a File Search Store for the org. Check that `GOOGLE_GENERATIVE_AI_API_KEY` is set in Convex.

### Messages don't appear in dashboard

- Make sure you're signed in with the same account that owns the `org_profiles` record
- Check that `org_profiles.betterAuthUserId` matches your Better Auth user `_id`
- Convex queries use reactive subscriptions — changes should appear instantly

### Local development with ngrok

```bash
# Start ngrok tunnel for webhook
ngrok http 3000

# Use the ngrok URL as your webhook in Meta:
# https://xxxx.ngrok-free.app/api/webhook/whatsapp
```

Remember to update the webhook URL in Meta every time your ngrok URL changes (free tier generates new URLs).
