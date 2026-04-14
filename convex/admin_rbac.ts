// ─────────────────────────────────────────────────────────────────────────────
// convex/admin_rbac.ts
//
// Platform-level RBAC helper. Completely independent from org-scoped rbac.ts.
// Import requirePlatformAdmin into any query/mutation that concerns the Xoli
// super-admin interface at admin.xoli.app.
// ─────────────────────────────────────────────────────────────────────────────

import { authComponent } from "./auth";
import type { QueryCtx, MutationCtx } from "./_generated/server";

type AdminCtx = QueryCtx | MutationCtx;

/**
 * Assert the authenticated user is a platform admin.
 * Throws before any data is returned if the check fails.
 *
 * @returns The caller's platform_admins record on success.
 */
export async function requirePlatformAdmin(ctx: AdminCtx) {
  let authUser: Awaited<ReturnType<typeof authComponent.getAuthUser>>;
  try {
    authUser = await authComponent.getAuthUser(ctx as QueryCtx);
  } catch {
    throw new Error("Non authentifié");
  }
  if (!authUser) throw new Error("Non authentifié");

  let admin = await (ctx as QueryCtx).db
    .query("platform_admins")
    .withIndex("by_user_id", (q) => q.eq("betterAuthUserId", authUser!._id))
    .first();

  // Fallback: match by email in case betterAuthUserId was recorded before
  // the user signed in for the first time (ID not yet known at record creation).
  if (!admin) {
    const email = ((authUser as any).email as string | undefined)?.toLowerCase();
    if (email) {
      admin = await (ctx as QueryCtx).db
        .query("platform_admins")
        .withIndex("by_email", (q) => q.eq("email", email))
        .first();
    }
  }

  if (!admin) {
    throw new Error("Accès refusé : admin plateforme requis");
  }

  return admin;
}
