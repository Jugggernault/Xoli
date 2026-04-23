---
name: rbac-audit
description: "Audit Convex mutations and actions for missing RBAC guards (requireRole / requireOrgAccess). Use when adding authorization, reviewing security, fixing permission gaps, or implementing role-based access control in Convex backend files. Triggers: rbac, authorization, permissions, role guard, security audit, access control."
argument-hint: "Optional: path or module to audit (e.g. convex/enterprise.ts). Defaults to all convex files."
---
# RBAC Audit Skill

Scans Convex backend files for public `mutation` and `action` handlers that accept an `orgId` argument but do NOT call `requireRole` or `requireOrgAccess` from `convex/rbac.ts`.

## When to Use

- Before shipping any new Convex mutation that modifies data
- When asked to "add authorization", "fix permissions", or "implement RBAC"
- As a security review step for the Convex backend

## RBAC Reference

```ts
// convex/rbac.ts exports:
requireRole(ctx, orgId, allowedRoles)     // MutationCtx — throws if caller lacks role
requireOrgAccess(ctx, orgId)              // QueryCtx/MutationCtx — throws if not a member
```

**Role hierarchy**: `owner > manager > agent > viewer`

Typical guard patterns:
- Write operations (create/update/delete): `["owner", "manager"]`
- Agent-level operations (send message, update ticket): `["owner", "manager", "agent"]`
- Read-only sensitive data: `requireOrgAccess`

## Procedure

### Step 1 — Identify unguarded mutations

Search for `mutation({` and `action({` in `convex/` files that:
1. Have `orgId: v.id("org_profiles")` in their `args`
2. Do NOT contain `requireRole` or `requireOrgAccess` in the handler body

Use grep_search with pattern: `export const \w+ = mutation\(` across `convex/**`

### Step 2 — Triage findings

For each unguarded function, determine:
- **Write operation** (insert/patch/delete) → needs `requireRole`
- **Read operation** → needs `requireOrgAccess` at minimum
- **Internal function** (`internalMutation`) → skip, not callable from client

### Step 3 — Generate fixes

For each gap, add the guard as the **first line** of the handler:

```ts
// Before any DB access:
await requireRole(ctx, args.orgId, ["owner", "manager"]);
```

Add the import if missing:
```ts
import { requireRole, requireOrgAccess } from "./rbac";
```

### Step 4 — Report

Produce a table:

| File | Function | Type | Fix Applied |
|---|---|---|---|
| convex/enterprise.ts | updateTeamMemberRole | mutation | requireRole(["owner"]) |
| convex/contacts.ts | deleteContact | mutation | requireRole(["owner", "manager"]) |

## Known Gaps (as of 2026-04)

The following mutations were identified as lacking guards — prioritize these:

| File | Function | Risk |
|---|---|---|
| `convex/enterprise.ts` | `updateTeamMemberRole` | Any member can escalate own role |
| `convex/enterprise.ts` | `removeTeamMember` | Any member can remove anyone |
| `convex/enterprise.ts` | `inviteTeamMember` | Any member can invite |

## Do NOT Guard

- `internalMutation` / `internalAction` — server-only, not callable from client
- Functions that call `requireRole` via a helper they invoke
- Auth-related mutations (login, signup) — handled by Better Auth component
