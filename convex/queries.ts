import { query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ─────────────────────────────────────────────────────────────────────────────
// getMyOrgProfile
// Returns the org_profile for the currently authenticated user.
// Checks by betterAuthUserId (individual accounts) first.
// Client dashboard pages call this once to get the orgId, then use it
// for all subsequent data queries.
// ─────────────────────────────────────────────────────────────────────────────
export const getMyOrgProfile = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser) return null;

    // Individual accounts have betterAuthUserId set directly
    const profile = await ctx.db
      .query("org_profiles")
      .withIndex("by_better_auth_user_id", (q) =>
        q.eq("betterAuthUserId", authUser._id)
      )
      .first();

    return profile ?? null;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// getAnalyticsStats
// Aggregated counts for the analytics dashboard.
// ─────────────────────────────────────────────────────────────────────────────
export const getAnalyticsStats = query({
  args: { orgId: v.id("org_profiles") },
  handler: async (ctx, args) => {
    const [
      openConversations,
      botConversations,
      humanConversations,
      resolvedConversations,
      totalContacts,
      openTickets,
      resolvedTickets,
    ] = await Promise.all([
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "open")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "bot")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "human")
        )
        .collect(),
      ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "resolved")
        )
        .collect(),
      ctx.db
        .query("contacts")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "open")
        )
        .collect(),
      ctx.db
        .query("tickets")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", "resolved")
        )
        .collect(),
    ]);

    const totalConversations =
      openConversations.length +
      botConversations.length +
      humanConversations.length +
      resolvedConversations.length;

    const escalationRate =
      totalConversations > 0
        ? Math.round((humanConversations.length / totalConversations) * 100)
        : 0;

    return {
      totalContacts: totalContacts.length,
      totalConversations,
      openConversations: openConversations.length,
      botConversations: botConversations.length,
      escalatedConversations: humanConversations.length,
      resolvedConversations: resolvedConversations.length,
      openTickets: openTickets.length,
      resolvedTickets: resolvedTickets.length,
      escalationRate,
    };
  },
});
