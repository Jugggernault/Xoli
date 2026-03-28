// ─────────────────────────────────────────────────────────────────────────────
// convex/rbac.ts
//
// Shared role-based access control helpers for Convex mutations.
// Import requireRole into any mutation that needs permission enforcement.
// ─────────────────────────────────────────────────────────────────────────────

import { authComponent } from "./auth";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";

export type Role = "owner" | "manager" | "agent" | "viewer";

// Maximum number of team members (active + pending) allowed per org
export const MAX_TEAM_MEMBERS = 4;

/**
 * Assert the authenticated user holds one of the allowed roles for the given
 * org. Throws an error that surfaces in the UI and stops the mutation.
 *
 * @returns The caller's team_member record on success (useful for auditing).
 */
export async function requireRole(
  ctx: MutationCtx,
  orgId: Id<"org_profiles">,
  allowedRoles: Role[]
) {
  const authUser = await authComponent.getAuthUser(ctx);
  if (!authUser) throw new Error("Non authentifié");

  const email = ((authUser as any).email as string | undefined)?.toLowerCase();
  if (!email) throw new Error("Impossible de vérifier l'identité");

  const member = await ctx.db
    .query("team_members")
    .withIndex("by_org_email", (q) => q.eq("orgId", orgId).eq("email", email))
    .first();

  if (!member || member.status !== "active") {
    throw new Error(
      "Accès refusé : vous n'êtes pas membre actif de cette organisation"
    );
  }

  if (!(allowedRoles as string[]).includes(member.role)) {
    throw new Error(
      `Permission insuffisante. Rôle requis : ${allowedRoles.join(" ou ")}. Votre rôle : ${member.role}`
    );
  }

  return member;
}
