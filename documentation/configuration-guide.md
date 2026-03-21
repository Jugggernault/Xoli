# Xoli — Services Configuration Guide

This document covers every external service you need to configure to run a complete Xoli deployment. Complete each section before starting the stack.

---

## Table of Contents

1. [Meta (WhatsApp Business API)](#1-meta-whatsapp-business-api)
2. [Convex](#2-convex)
3. [Google Cloud / Vertex AI (KB File Search)](#3-google-cloud--vertex-ai-kb-file-search)
4. [WABA Microservice (`xoli-waba-microservice`)](#4-waba-microservice)
5. [Next.js Application](#5-nextjs-application)
6. [Full Environment Variable Reference](#6-full-environment-variable-reference)

---

## 1. Meta (WhatsApp Business API)

### 1.1 Create a Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/) → **My Apps** → **Create App**.
2. Choose **Business** as the app type.
3. Add the **WhatsApp** product to your app.

### 1.2 WhatsApp Business Account (WABA) Setup

1. Inside the WhatsApp product, follow the **Getting Started** wizard to:
   - Create or link a **WhatsApp Business Account (WABA)**.
   - Add a **phone number** and complete phone number verification.
2. Note down:
   | Value | Where to find it |
   |---|---|
   | **Phone Number ID** | WhatsApp → API Setup → Phone Number ID |
   | **WABA ID** | WhatsApp → API Setup → WhatsApp Business Account ID |
   | **Permanent Access Token** | WhatsApp → API Setup → Generate permanent token (requires System User) |

### 1.3 Configure the Webhook

1. In the Meta App Dashboard → **WhatsApp → Configuration → Webhooks**.
2. Set:
   - **Callback URL**: `https://<your-domain>/api/webhook/whatsapp`
   - **Verify Token**: a secret string you generate (e.g. `openssl rand -hex 32`) — save this as `WHATSAPP_VERIFY_TOKEN` in your Next.js env.
3. Subscribe to the **`messages`** field.
4. Click **Verify and Save** — Meta will call your GET endpoint to confirm.

### 1.4 App Secret (for HMAC Signature Verification)

1. Meta App Dashboard → **Settings → Basic**.
2. Copy the **App Secret** → save as `WHATSAPP_APP_SECRET` in Next.js env (never expose client-side).

### 1.5 Required Env Variables (Next.js)

```env
# Webhook signature verification — NEVER expose to client
WHATSAPP_APP_SECRET=<your-meta-app-secret>

# Webhook GET challenge verification token (must match what you set in Meta dashboard)
WHATSAPP_VERIFY_TOKEN=<your-chosen-verify-token>
```

---

## 2. Convex

### 2.1 Create a Project

```bash
npx convex dev   # Creates a new project if none exists, then starts the dev server
```

Or go to [dashboard.convex.dev](https://dashboard.convex.dev) and create a project manually.

### 2.2 Deploy Schema & Functions

```bash
cd xoli
npx convex deploy   # Production deployment
# OR
npx convex dev      # Dev server with hot reload
```

### 2.3 Environment Variables

Set in the Convex Dashboard (Project → Settings → Environment Variables):

| Variable | Description |
|---|---|
| `GOOGLE_FILE_SEARCH_PROJECT` | GCP project ID |
| `GOOGLE_FILE_SEARCH_LOCATION` | Vertex AI region (e.g. `us-central1`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Stringified service account JSON (see §3) |

> **Security**: Convex environment variables set in the dashboard are only accessible to Convex functions — they are never sent to browsers.

### 2.4 Required Env Variables (Next.js)

```env
# Convex deployment URL — safe to expose (prefixed NEXT_PUBLIC_)
NEXT_PUBLIC_CONVEX_URL=https://<your-project>.convex.cloud

# Convex site URL (for Better Auth)
NEXT_PUBLIC_CONVEX_SITE_URL=https://<your-project>.convex.site
```

---

## 3. Google Cloud / Vertex AI (KB File Search)

The knowledge base uses **Vertex AI RAG Engine** (Corpus / File Search). Each org has one RAG Corpus whose resource name is stored in `org_profiles.googleFileSearchStoreId`.

### 3.1 Enable APIs

In your GCP project, enable:
- **Vertex AI API** (`aiplatform.googleapis.com`)
- **Cloud Storage API** (needed by Vertex internally)

```bash
gcloud services enable aiplatform.googleapis.com storage.googleapis.com
```

### 3.2 Create a Service Account

```bash
gcloud iam service-accounts create xoli-vertex \
  --display-name="Xoli Vertex AI RAG"

gcloud projects add-iam-policy-binding <PROJECT_ID> \
  --member="serviceAccount:xoli-vertex@<PROJECT_ID>.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

gcloud iam service-accounts keys create sa-key.json \
  --iam-account=xoli-vertex@<PROJECT_ID>.iam.gserviceaccount.com
```

### 3.3 Stringify and Store the Key

```bash
# Minify the JSON to a single line for env storage
cat sa-key.json | python3 -c "import sys,json; print(json.dumps(json.load(sys.stdin)))"
```

Store the output as `GOOGLE_SERVICE_ACCOUNT_JSON` in the Convex dashboard and (if you run the microservice) in its `.env`.

### 3.4 Create a RAG Corpus per Org

For each org (after creating the `org_profiles` record), provision a corpus:

```bash
curl -X POST \
  -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  -H "Content-Type: application/json" \
  "https://us-central1-aiplatform.googleapis.com/v1/projects/<PROJECT_ID>/locations/us-central1/ragCorpora" \
  -d '{
    "display_name": "xoli-org-<ORG_ID>",
    "description": "KB for Xoli org <ORG_ID>",
    "rag_embedding_model_config": {
      "vertex_prediction_endpoint": {
        "endpoint": "publishers/google/models/text-embedding-005"
      }
    }
  }'
```

The response includes a `name` field like `projects/.../locations/.../ragCorpora/123456789`. Store this value in `org_profiles.googleFileSearchStoreId` for that org.

### 3.5 Required Convex Env Variables

```
GOOGLE_FILE_SEARCH_PROJECT=<your-gcp-project-id>
GOOGLE_FILE_SEARCH_LOCATION=us-central1
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
```

---

## 4. WABA Microservice

The Python microservice (`xoli-waba-microservice/`) handles outbound WhatsApp message sending via `pywa`.

### 4.1 Local Setup

```bash
cd xoli-waba-microservice
cp .env.example .env
# Edit .env with your values
uv sync
uv run python main.py
```

### 4.2 Docker Setup

```bash
docker compose up --build
```

### 4.3 Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# Secret shared between Next.js and this microservice
INTERNAL_SECRET=<strong-random-secret>

# The permanent WhatsApp access token from Meta
WHATSAPP_ACCESS_TOKEN=<permanent-access-token>

# Your WhatsApp Phone Number ID
WHATSAPP_PHONE_NUMBER_ID=<phone-number-id>

# Server binding
HOST=0.0.0.0
PORT=8000
```

### 4.4 Required Env Variables (Next.js)

```env
# URL of the running microservice (internal network URL in production)
WABA_MICROSERVICE_URL=http://localhost:8000

# Must match INTERNAL_SECRET in the microservice .env
WABA_INTERNAL_SECRET=<same-strong-random-secret>
```

---

## 5. Next.js Application

### 5.1 Installation

```bash
cd xoli
npm install
```

### 5.2 Local Development

```bash
# Start Convex dev server in one terminal
npx convex dev

# Start Next.js in another terminal
npm run dev
```

### 5.3 Full `.env.local` Template

Create `xoli/.env.local`:

```env
# ── Convex ────────────────────────────────────────────────────────────────────
NEXT_PUBLIC_CONVEX_URL=https://<your-project>.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://<your-project>.convex.site

# ── WhatsApp / Meta ───────────────────────────────────────────────────────────
# Server-side only — never prefix with NEXT_PUBLIC_
WHATSAPP_APP_SECRET=<meta-app-secret>
WHATSAPP_VERIFY_TOKEN=<your-webhook-verify-token>

# ── WABA Microservice ─────────────────────────────────────────────────────────
WABA_MICROSERVICE_URL=http://localhost:8000
WABA_INTERNAL_SECRET=<shared-internal-secret>
```

### 5.4 Production Deployment (Vercel)

```bash
vercel --prod
```

Set all env variables in the Vercel Dashboard → Project → Settings → Environment Variables. Mark `WHATSAPP_APP_SECRET`, `WABA_INTERNAL_SECRET`, and `WABA_MICROSERVICE_URL` as **server-only** (do not prefix with `NEXT_PUBLIC_`).

---

## 6. Full Environment Variable Reference

### Next.js (`xoli/.env.local`)

| Variable | Required | Public | Description |
|---|:---:|:---:|---|
| `NEXT_PUBLIC_CONVEX_URL` | ✅ | ✅ | Convex deployment cloud URL |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | ✅ | ✅ | Convex site URL (for Better Auth) |
| `WHATSAPP_APP_SECRET` | ✅ | ❌ | Meta app secret for X-Hub-Signature-256 verification |
| `WHATSAPP_VERIFY_TOKEN` | ✅ | ❌ | Webhook GET challenge token (must match Meta dashboard setting) |
| `WABA_MICROSERVICE_URL` | ✅ | ❌ | Base URL of the pywa send microservice |
| `WABA_INTERNAL_SECRET` | ✅ | ❌ | Shared secret sent as `X-Internal-Secret` to the microservice |

### Convex Dashboard (Project → Environment Variables)

| Variable | Required | Description |
|---|:---:|---|
| `GOOGLE_FILE_SEARCH_PROJECT` | ✅ | GCP project ID |
| `GOOGLE_FILE_SEARCH_LOCATION` | ✅ | Vertex AI region (e.g. `us-central1`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | ✅ | Stringified service account key JSON |

### WABA Microservice (`xoli-waba-microservice/.env`)

| Variable | Required | Description |
|---|:---:|---|
| `INTERNAL_SECRET` | ✅ | Must match `WABA_INTERNAL_SECRET` in Next.js |
| `WHATSAPP_ACCESS_TOKEN` | ✅ | Permanent Meta access token |
| `WHATSAPP_PHONE_NUMBER_ID` | ✅ | WhatsApp Phone Number ID |
| `HOST` | — | Bind host (default `0.0.0.0`) |
| `PORT` | — | Bind port (default `8000`) |

---

## Quick-Start Checklist

- [ ] Meta App created, WhatsApp product added
- [ ] Phone number verified and Phone Number ID noted
- [ ] Permanent access token generated
- [ ] Webhook URL configured → `https://<domain>/api/webhook/whatsapp`
- [ ] `messages` field subscribed in Meta Webhooks
- [ ] `WHATSAPP_VERIFY_TOKEN` set (same value in Meta dashboard and `.env.local`)
- [ ] `WHATSAPP_APP_SECRET` set in `.env.local`
- [ ] Convex project created, schema deployed (`npx convex deploy`)
- [ ] `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL` set
- [ ] GCP project created, Vertex AI API enabled
- [ ] Service account created with `roles/aiplatform.user`
- [ ] Service account JSON stringified and stored in Convex env vars
- [ ] RAG Corpus created for each org, resource name stored in `org_profiles.googleFileSearchStoreId`
- [ ] WABA microservice `.env` filled, service running
- [ ] `WABA_MICROSERVICE_URL` and `WABA_INTERNAL_SECRET` set in Next.js env
