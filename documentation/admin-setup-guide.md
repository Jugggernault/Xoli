# Admin Dashboard Setup Guide

This guide covers everything needed to deploy and access the Xoli platform admin dashboard at `admin.xoli.app`.

---

## Overview

The admin dashboard is built into the same Next.js project as the main app. It is isolated via:

- A **separate custom domain** (`admin.xoli.app`) on the same Vercel deployment
- **Next.js middleware** that blocks `/admin/*` on `xoli.app` and vice versa
- A **`platform_admins` Convex table** that gates every backend query and mutation independently of the regular org RBAC

---

## Prerequisites

- Vercel project already deployed for `xoli.app`
- Access to the name.com DNS manager for `xoli.app`
- GitHub repository with Actions enabled
- Access to the Convex production dashboard

---

## Step 1 — Deploy the updated code

Push the latest code to `main`. The GitHub Actions workflow at `.github/workflows/deploy.yml` will:

1. Run `npm ci` in the `xoli/` directory
2. Pull production environment variables from Vercel
3. Run `vercel build --prod`
4. Deploy with `vercel deploy --prebuilt --prod`

### Required GitHub secrets

Go to your GitHub repository → **Settings → Secrets and variables → Actions** and add:

| Secret name | Where to find it |
|---|---|
| `VERCEL_TOKEN` | Vercel Dashboard → Account Settings → Tokens → Create |
| `VERCEL_ORG_ID` | Run `vercel whoami` or find in `.vercel/project.json` after `vercel link` |
| `VERCEL_PROJECT_ID` | Same as above — `projectId` field in `.vercel/project.json` |

To get `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` locally:

```bash
cd xoli
npx vercel link   # follow prompts — links to your existing project
cat .vercel/project.json
```

---

## Step 2 — Add the admin subdomain on Vercel

1. Go to [vercel.com](https://vercel.com) → your Xoli project
2. **Settings → Domains → Add**
3. Enter `admin.xoli.app` and confirm
4. Vercel will show you a CNAME value to add — it will look like `cname.vercel-dns.com`

---

## Step 3 — Configure DNS on name.com

1. Log in to [name.com](https://name.com) → **My Domains → xoli.app → Manage DNS**
2. Add a new record:

   | Field | Value |
   |---|---|
   | Type | `CNAME` |
   | Host | `admin` |
   | Answer | `cname.vercel-dns.com` |
   | TTL | `300` |

3. Save. DNS propagation typically takes 1–10 minutes but can take up to 48 hours. You can verify with:

```bash
dig admin.xoli.app CNAME
# or
nslookup admin.xoli.app
```

4. Once the CNAME resolves, go back to Vercel → Domains and confirm the domain is verified (green checkmark).

---

## Step 4 — Seed the first platform admin

The admin dashboard has no public bootstrap endpoint — the first admin **must be seeded directly in the Convex dashboard**.

1. Go to [dashboard.convex.dev](https://dashboard.convex.dev) → your production deployment
2. Navigate to **Data → `platform_admins` table**
3. Click **Add document** and insert:

```json
{
  "betterAuthUserId": "<your-better-auth-user-id>",
  "email": "your@email.com",
  "createdAt": <current-unix-timestamp-ms>
}
```

**Finding your Better Auth user ID:**

- Log in to `xoli.app` with your account
- In the Convex dashboard → **Data → `betterAuth_users`** table
- Find your user by email — copy the `_id` value

**Getting the current Unix timestamp in ms** (run in any terminal):

```bash
node -e "console.log(Date.now())"
```

After inserting, your account is a platform admin. All subsequent admins can be added via the admin UI at `/admin/admins`.

---

## Step 5 — Access the admin dashboard

Navigate to `https://admin.xoli.app`. You will be redirected to `/admin/login`.

Log in with the email/password of the account you seeded in Step 4.

> **Note**: The admin login uses the same Better Auth credentials as the main app. It is the same user account — what grants admin access is the `platform_admins` entry, not a separate password.

If you log in with a non-admin account, you will be redirected to `/admin/unauthorized`.

---

## What you can do in the admin dashboard

### Overview (`/admin`)
Live platform health metrics updated in real time via Convex:
- Total organisations, paid plans count, active trials
- Active conversations across all tenants (bot + open + human)
- Escalations to human agents this week
- Failed messages in the last 24 hours
- KB documents stuck in processing/failed state
- WABA integrations in pending/disconnected state

Alert banners surface critical issues at the top of the page.

### Enterprises (`/admin/enterprises`)
Searchable table of all tenant organisations. Click any row to see:
- Full org profile (name, industry, country, language)
- WhatsApp integration status — access tokens are masked (last 6 chars only)
- Team members list with roles
- Agent config (persona, enabled state)

**Plan override**: Select a plan and optional expiry date and click Apply. This bypasses the normal payment flow — useful for demo accounts, manual trials, or support adjustments.

### Flow Catalog (`/admin/flows`)
The platform-level catalog of WhatsApp Business Flows available to all organisations.

**Toggles** (inline, no save needed):
- **Publié** — whether the flow appears in org catalogs
- **Agent IA** — whether the AI agent can trigger this flow

**Flow editor** (`/admin/flows/new` or `/admin/flows/[id]`):
- Left panel: name, description, categories, "when to use" hint (injected into agent system prompt), trigger conditions JSON
- Right panel: [Monaco Editor](https://microsoft.github.io/monaco-editor/) with full JSON syntax highlighting and validation for the `flowJson` field (pywa `FlowJSON` format)
- **Save brouillon** saves without publishing; **Sauver & Publier** saves and flips `isPublished` to true
- The backend validates the JSON before writing — invalid JSON is rejected with an error message

> **WABA Flow ID**: The `wabaFlowId` field (the actual WhatsApp-side ID) is set externally when you register the flow with the Meta API. It cannot be edited from this UI.

### Agent Settings (`/admin/agent-settings`)
Global AI agent parameters that apply to **all organisations**:

| Setting | Description | Default |
|---|---|---|
| `maxTurnsBeforeEscalation` | Number of conversation turns before the agent stops attempting to resolve and escalates to a human | `8` |
| `escalationConfidenceThreshold` | Confidence score (0–1) below which the agent decides to escalate. Lower = agent tries harder before escalating. | `0.75` |

If no record exists in the `platform_agent_settings` table, the code defaults above are used.

### Admins (`/admin/admins`)
Manage who has platform admin access:
- View all current admins with their Better Auth user IDs and when they were added
- Add a new admin by providing their email and Better Auth user ID
- Remove any admin except yourself (self-removal is blocked server-side)

---

## Security model

| Layer | What it does |
|---|---|
| **Next.js middleware** (edge) | Blocks `/admin/*` on `xoli.app`; redirects all non-admin paths on `admin.xoli.app` to `/admin` |
| **Admin layout** (client) | Checks `checkIsAdmin` via Convex `useQuery` — redirects to login or unauthorized if false |
| **Convex `requirePlatformAdmin()`** | Called at the start of **every** admin query and mutation server-side — UI bypass is impossible |
| **Token masking** | WABA `accessToken` is never returned in full — only the last 6 characters are shown |
| **Self-removal guard** | `removePlatformAdmin` throws if the caller is trying to remove themselves |
| **JSON validation** | `upsertFlow` parses `flowJson` and `triggerConditions` server-side and rejects invalid JSON before writing |

---

## Local development

The middleware allows `/admin/*` on `localhost` for both hosts, so you can develop the admin UI locally without setting up a subdomain.

```bash
cd xoli
npm run dev
# Then open http://localhost:3000/admin
```

You will need a `platform_admins` entry in your **development** Convex deployment as well. Use the Convex dev dashboard (running `npx convex dev` shows the URL) to insert a row the same way as Step 4.

---

## Troubleshooting

**"Accès refusé : admin plateforme requis"**
Your account exists in Better Auth but not in the `platform_admins` table. Verify the `betterAuthUserId` in your Convex entry matches the `_id` in `betterAuth_users`.

**Redirected to `/admin/login` in a loop**
Your session has expired or a cookie was cleared. Log out and log back in.

**`admin.xoli.app` shows a 404 or Vercel "not found" page**
The custom domain hasn't been verified on Vercel yet. Check Vercel → Settings → Domains and confirm the green checkmark. Also verify the CNAME resolves correctly with `dig admin.xoli.app CNAME`.

**GitHub Actions deploy fails with "project not found"**
Double-check that `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` match the values in `.vercel/project.json` for this project.

**Monaco Editor shows "Loading editor..." indefinitely**
Monaco is loaded dynamically (SSR disabled). This is expected behaviour on the first load — the JS bundle is large (~2 MB). Ensure your Vercel deployment is not restricting chunk sizes. If the problem persists in production, check the browser console for CSP or network errors.
