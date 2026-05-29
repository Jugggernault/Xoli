// ─────────────────────────────────────────────────────────────────────────────
// convex/authz.ts
//
// Internal authorization queries for public *actions*.
// Actions cannot read `ctx.db`, so they cannot call requireOrgAccess/requireRole
// directly. The authenticated identity propagates from the action into
// `ctx.runQuery`, so these internal queries run with the real caller's identity
// and can enforce org-scoped access on their behalf.
// ─────────────────────────────────────────────────────────────────────────────

import { internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { requireOrgAccess, requireRole } from "./rbac";

const roleValidator = v.union(
  v.literal("owner"),
  v.literal("manager"),
  v.literal("agent"),
  v.literal("viewer")
);

/** Throws unless the caller has at least read access to the org. */
export const ensureOrgAccess = internalQuery({
  args: { orgId: v.id("org_profiles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOrgAccess(ctx, args.orgId);
    return null;
  },
});

/** Throws unless the caller holds one of the given roles in the org. */
export const ensureOrgRole = internalQuery({
  args: { orgId: v.id("org_profiles"), roles: v.array(roleValidator) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireRole(ctx, args.orgId, args.roles);
    return null;
  },
});
